package api

import "testing"

func TestExtensionPolicy(t *testing.T) {
	list := parsePolicy(`nexos-plugin-docker:
  Installed: 0.2.2~organize5.4d
  Candidate: 0.2.2~extensions1
  Version table:
 *** 0.2.2~organize5.4d 100
nexos-plugin-example:
  Installed: (none)
  Candidate: 2.0
nexos-web:
  Installed: 1
nexos-plugin-../bad:
  Candidate: 4`)
	if len(list) != 2 || list[0].Name != "docker" || list[0].Installed != "0.2.2~organize5.4d" || list[0].Candidate != "0.2.2~extensions1" || list[1].Installed != "" || list[1].Candidate != "2.0" {
		t.Fatal(list)
	}
}
