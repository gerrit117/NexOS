// Package rbac definiert die Einzelrechte. Standard: nichts erlaubt.
package rbac

// Perm ist ein einzelnes, vom Admin vergebbares Recht.
type Perm struct {
	ID          string `json:"id"`
	Label       string `json:"label"`
	Description string `json:"description"`
}

const (
	SystemStatusRead     = "system.status.read"
	AuditRead            = "audit.read"
	SystemServicesManage = "system.services.manage"
	FritzboxRead         = "fritzbox.read"
	JobsRead             = "jobs.read"
	JobsManage           = "jobs.manage"
	NotificationsRead    = "notifications.read"
	NotificationsManage  = "notifications.manage"
)

// All listet alle bekannten Rechte. Unbekannte Rechte werden abgelehnt.
var All = []Perm{
	{SystemStatusRead, "Systemstatus ansehen", "CPU, Arbeitsspeicher, Speicherplatz und Laufzeit des Servers sehen."},
	{AuditRead, "Protokoll ansehen", "Sehen, wer sich wann angemeldet und was geändert hat."},
	{SystemServicesManage, "NexOS-Dienste neu starten", "Die NexOS-eigenen Dienste neu starten. Die Weboberfläche ist dabei kurz nicht erreichbar."},
	{FritzboxRead, "FRITZ!Box ansehen", "Online-Status, externe IP und verbundene Geräte der FRITZ!Box sehen."},
	{JobsRead, "Aufträge ansehen", "Laufende und abgeschlossene Hintergrundaufträge mit Fortschritt sehen."},
	{JobsManage, "Aufträge abbrechen", "Wartende oder laufende Hintergrundaufträge abbrechen."},
	{NotificationsRead, "Meldungen ansehen", "Meldungen der Benachrichtigungszentrale mit Diagnose und Handlungsempfehlung sehen."},
	{NotificationsManage, "Meldungen bestätigen", "Meldungen der Benachrichtigungszentrale als gesehen bestätigen."},
}

func Known(id string) bool {
	for _, p := range All {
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
