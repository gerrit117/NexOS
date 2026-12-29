// Package rbac definiert die Einzelrechte. Standard: nichts erlaubt.
package rbac

import (
	"fmt"
	"sort"
	"strings"
	"sync"
)

// Perm ist ein einzelnes, vom Admin vergebbares Recht.
type Perm struct {
	ID          string `json:"id"`
	Label       string `json:"label"`
	Description string `json:"description"`
}

const (
	StorageRead          = "storage.read"
	SystemStatusRead     = "system.status.read"
	AuditRead            = "audit.read"
	SystemServicesManage = "system.services.manage"
	FritzboxRead         = "fritzbox.read"
	JobsRead             = "jobs.read"
	JobsManage           = "jobs.manage"
	NotificationsRead    = "notifications.read"
	NotificationsManage  = "notifications.manage"
	PluginsRead          = "plugins.read"
	PluginsManage        = "plugins.manage"
)

// All listet alle Rechte des Kerns. Plugins ergänzen eigene Rechte zur Laufzeit
// (SetPlugin); die Liste der Kernrechte selbst ändert sich dadurch nie.
var All = []Perm{
	{StorageRead, "Speicher ansehen", "Laufwerke, Seriennummern, Partitionen, Einhängepunkte und Poolstatus lesen."},
	{SystemStatusRead, "Systemstatus ansehen", "CPU, Arbeitsspeicher, Speicherplatz und Laufzeit des Servers sehen."},
	{AuditRead, "Protokoll ansehen", "Sehen, wer sich wann angemeldet und was geändert hat."},
	{SystemServicesManage, "NexOS-Dienste neu starten", "Die NexOS-eigenen Dienste neu starten. Die Weboberfläche ist dabei kurz nicht erreichbar."},
	{FritzboxRead, "FRITZ!Box ansehen", "Online-Status, externe IP und verbundene Geräte der FRITZ!Box sehen."},
	{JobsRead, "Aufträge ansehen", "Laufende und abgeschlossene Hintergrundaufträge mit Fortschritt sehen."},
	{JobsManage, "Aufträge abbrechen", "Wartende oder laufende Hintergrundaufträge abbrechen."},
	{NotificationsRead, "Meldungen ansehen", "Meldungen der Benachrichtigungszentrale mit Diagnose und Handlungsempfehlung sehen."},
	{NotificationsManage, "Meldungen bestätigen", "Meldungen der Benachrichtigungszentrale als gesehen bestätigen."},
	{PluginsRead, "Erweiterungen ansehen", "Katalog, Versionen, Status und Berechtigungen ansehen."},
	{PluginsManage, "Erweiterungen verwalten", "Erweiterungen aktivieren, deaktivieren und neu einlesen. Für die Übersicht auch „Erweiterungen ansehen“ vergeben."},
}

// Rechte der Plugins, nach Plugin-Name. Nur aktive Plugins sind eingetragen.
var (
	dynMu   sync.RWMutex
	dynamic = map[string][]Perm{}
)

func coreKnown(id string) bool {
	for _, p := range All {
		if p.ID == id {
			return true
		}
	}
	return false
}

// CoreNamespace sagt, ob ein Name als erster Teil eines Kernrechts schon belegt ist
// (z. B. "jobs" oder "plugins"). Ein Plugin darf so nicht heißen.
func CoreNamespace(name string) bool {
	for _, p := range All {
		if ns, _, _ := strings.Cut(p.ID, "."); ns == name {
			return true
		}
	}
	return false
}

// SetPlugin trägt die Rechte eines Plugins ein und ersetzt frühere Einträge. Jedes Recht
// muss mit "<name>." beginnen. Kernrechte und Namensräume des Kerns bleiben unantastbar.
func SetPlugin(name string, perms []Perm) error {
	if name == "" || CoreNamespace(name) {
		return fmt.Errorf("der namensraum %q gehört dem kern", name)
	}
	prefix := name + "."
	seen := map[string]bool{}
	for _, p := range perms {
		if !strings.HasPrefix(p.ID, prefix) || len(p.ID) == len(prefix) {
			return fmt.Errorf("das recht %q liegt nicht im namensraum %q", p.ID, prefix+"*")
		}
		if coreKnown(p.ID) || seen[p.ID] {
			return fmt.Errorf("das recht %q ist doppelt oder gehört dem kern", p.ID)
		}
		seen[p.ID] = true
	}
	dynMu.Lock()
	dynamic[name] = append([]Perm(nil), perms...)
	dynMu.Unlock()
	return nil
}

// RemovePlugin nimmt die Rechte eines Plugins wieder heraus (deaktiviert oder entfernt).
func RemovePlugin(name string) {
	dynMu.Lock()
	delete(dynamic, name)
	dynMu.Unlock()
}

// List liefert die Kernrechte, danach die Rechte der aktiven Plugins nach Namen sortiert.
func List() []Perm {
	out := append([]Perm(nil), All...)
	dynMu.RLock()
	defer dynMu.RUnlock()
	names := make([]string, 0, len(dynamic))
	for n := range dynamic {
		names = append(names, n)
	}
	sort.Strings(names)
	for _, n := range names {
		out = append(out, dynamic[n]...)
	}
	return out
}

// Known sagt, ob ein Recht existiert. Unbekannte Rechte werden abgelehnt.
func Known(id string) bool {
	if coreKnown(id) {
		return true
	}
	ns, _, _ := strings.Cut(id, ".")
	dynMu.RLock()
	defer dynMu.RUnlock()
	for _, p := range dynamic[ns] {
		if p.ID == id {
			return true
		}
	}
	return false
}

// Subject ist der angemeldete Benutzer mit seinen Rechten.
type Subject struct {
	UserID   int64
	Username string
	IsAdmin  bool
	Perms    map[string]bool
}

// Can prüft ein Recht. Admins dürfen alles, alle anderen nur Freigegebenes.
func (s *Subject) Can(perm string) bool {
	if s == nil {
		return false
	}
	if s.IsAdmin {
		return true
	}
	return s.Perms[perm]
}
