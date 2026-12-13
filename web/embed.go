// Package web bettet die gebaute Weboberfläche (web/dist) in das Programm ein.
package web

import "embed"

//go:embed all:dist
var Dist embed.FS
