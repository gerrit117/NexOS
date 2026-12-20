package api

import (
	"github.com/gerrit117/nexos/internal/rbac"
	"net/http"
)

type catalogApp struct {
	Title       string   `json:"title"`
	Description string   `json:"description"`
	Icon        string   `json:"icon"`
	Repo        string   `json:"repo"`
	Tag         string   `json:"tag"`
	Host        int      `json:"host"`
	Container   int      `json:"container"`
	Target      string   `json:"target"`
	Keys        []string `json:"keys"`
}

var catalog = []catalogApp{
	{"NGINX", "Webserver für statische Seiten und Reverse Proxies.", "web", "library/nginx", "alpine", 8080, 80, "/usr/share/nginx/html", []string{}},
	{"Apache HTTP Server", "Webserver für eigene HTML-Seiten.", "web", "library/httpd", "2.4", 8081, 80, "/usr/local/apache2/htdocs", []string{}},
	{"Redis", "Speicher für schnelle Datenzugriffe. Ohne Passwort nur lokal betreiben.", "db", "library/redis", "7-alpine", 6379, 6379, "/data", []string{}},
	{"PostgreSQL", "Relationale Datenbank. Passwort für die erste Einrichtung erforderlich.", "db", "library/postgres", "17-alpine", 5432, 5432, "/var/lib/postgresql/data", []string{"POSTGRES_PASSWORD"}},
}

func (s *Server) handleDockerCatalog(w http.ResponseWriter, r *http.Request, sub *rbac.Subject) {
	if !s.dockerReady(sub) {
		writeError(w, 403, "Docker-Verwaltung nicht verfügbar.")
		return
	}
	writeJSON(w, 200, catalog)
}
