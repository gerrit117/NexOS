VERSION ?= 0.2.3~db2
# Persönliche Container-Ansicht und verwaltete Bridge-Netzwerke.
DOCKER_MIN_WEB := 0.2.2~organize5.3a
DOCKER_MIN_BROKER := 0.2.2~organize5.3a
ARCH    ?= amd64
BUILD   := build
MAINT   := NexOS <gerrit@nexos.local>
# Ab dieser Version liegt der Broker in einem eigenen Paket (vorher in nexos-web).
SPLIT   := 0.2.0
WEB     := $(BUILD)/nexos-web_$(VERSION)_$(ARCH)
BROKER  := $(BUILD)/nexos-broker_$(VERSION)_$(ARCH)
META    := $(BUILD)/nexos_$(VERSION)_all
DOCKER  := $(BUILD)/nexos-plugin-docker_$(VERSION)_$(ARCH)

# Repository (ADR 0005). Der Suite-Name ist dort noch offen, "trixie" ist vorläufig.
SUITE   ?= trixie
REPO    := $(BUILD)/repo

# npm ci ersetzt node_modules. go test ./... darf dabei nicht parallel laufen.
.NOTPARALLEL: deb

.PHONY: all ui test bin deb repo repo-from-debs clean

all: deb

ui:
	cd web && npm ci --no-fund --no-audit && npm run check && npm run build && npm run build:docker

test:
	python3 -B -m unittest discover -s packaging/libexec
	go vet ./...
	go test -count=1 ./...

bin: ui
	mkdir -p $(BUILD)
	CGO_ENABLED=0 GOOS=linux GOARCH=$(ARCH) go build -trimpath -o $(BUILD)/nexos-smart ./cmd/nexos-smart
	CGO_ENABLED=0 GOOS=linux GOARCH=$(ARCH) go build -trimpath \
		-ldflags "-s -w -X main.version=$(VERSION)" \
		-o $(BUILD)/nexos-web ./cmd/nexos-web
	CGO_ENABLED=0 GOOS=linux GOARCH=$(ARCH) go build -trimpath \
		-ldflags "-s -w -X main.version=$(VERSION)" \
		-o $(BUILD)/nexos-broker ./cmd/nexos-broker
	CGO_ENABLED=0 GOOS=linux GOARCH=$(ARCH) go build -trimpath \
		-ldflags "-s -w -X main.version=$(VERSION)" \
		-o $(BUILD)/nexos-plugin-docker ./cmd/nexos-plugin-docker

deb: test bin
	rm -rf $(WEB) $(BROKER) $(META) $(DOCKER)
	# --- nexos-web ---
	install -D -m 0755 $(BUILD)/nexos-web $(WEB)/usr/bin/nexos-web
	install -D -m 0644 packaging/systemd/nexos-web.service $(WEB)/usr/lib/systemd/system/nexos-web.service
	install -d $(WEB)/DEBIAN
	install -m 0755 packaging/deb/nexos-web/postinst packaging/deb/nexos-web/prerm packaging/deb/nexos-web/postrm $(WEB)/DEBIAN/
	printf '%s\n' \
		"Package: nexos-web" \
		"Version: $(VERSION)" \
		"Architecture: $(ARCH)" \
		"Maintainer: $(MAINT)" \
		"Depends: adduser, systemd, util-linux" \
		"Recommends: restic" \
		"Section: admin" \
		"Priority: optional" \
		"Description: NexOS Weboberfläche und API" \
		" Anmeldung, Rechteverwaltung, Protokoll und Systemstatus." \
		> $(WEB)/DEBIAN/control
	dpkg-deb --root-owner-group --build $(WEB) $(WEB).deb
	# --- nexos-broker ---
	install -D -m 0755 $(BUILD)/nexos-smart $(BROKER)/usr/bin/nexos-smart
	install -D -m 0644 packaging/systemd/nexos-smart.service $(BROKER)/usr/lib/systemd/system/nexos-smart.service
	install -D -m 0644 packaging/systemd/nexos-smart.timer $(BROKER)/usr/lib/systemd/system/nexos-smart.timer
	install -D -m 0644 packaging/libexec/docker_engine.py $(BROKER)/usr/lib/nexos/docker_engine.py
	install -D -m 0755 $(BUILD)/nexos-broker $(BROKER)/usr/bin/nexos-broker
	install -D -m 0644 packaging/systemd/nexos-restore.service $(BROKER)/usr/lib/systemd/system/nexos-restore.service
	install -D -m 0644 packaging/systemd/nexos-maintain.service $(BROKER)/usr/lib/systemd/system/nexos-maintain.service
	install -D -m 0644 packaging/systemd/nexos-maintain.timer $(BROKER)/usr/lib/systemd/system/nexos-maintain.timer
	install -D -m 0644 packaging/systemd/nexos-resume.service $(BROKER)/usr/lib/systemd/system/nexos-resume.service
	install -D -m 0644 packaging/systemd/nexos-resume.timer $(BROKER)/usr/lib/systemd/system/nexos-resume.timer
	install -D -m 0644 packaging/systemd/nexos-nfs.service $(BROKER)/usr/lib/systemd/system/nexos-nfs.service
	install -D -m 0644 packaging/systemd/nexos-smb.service $(BROKER)/usr/lib/systemd/system/nexos-smb.service
	install -D -m 0644 packaging/systemd/nexos-manage.socket $(BROKER)/usr/lib/systemd/system/nexos-manage.socket
	install -D -m 0644 packaging/systemd/nexos-databases.socket $(BROKER)/usr/lib/systemd/system/nexos-databases.socket
	install -D -m 0644 packaging/systemd/nexos-manage.service $(BROKER)/usr/lib/systemd/system/nexos-manage.service
	install -D -m 0644 packaging/systemd/nexos-databases.service $(BROKER)/usr/lib/systemd/system/nexos-databases.service
	install -D -m 0644 packaging/systemd/nexos-storage.socket $(BROKER)/usr/lib/systemd/system/nexos-storage.socket
	install -D -m 0644 packaging/systemd/nexos-storage.service $(BROKER)/usr/lib/systemd/system/nexos-storage.service
	install -D -m 0644 packaging/systemd/nexos-broker.socket $(BROKER)/usr/lib/systemd/system/nexos-broker.socket
	install -D -m 0644 packaging/systemd/nexos-broker.service $(BROKER)/usr/lib/systemd/system/nexos-broker.service
	install -d $(BROKER)/DEBIAN
	install -m 0755 packaging/deb/nexos-broker/postinst packaging/deb/nexos-broker/prerm packaging/deb/nexos-broker/postrm $(BROKER)/DEBIAN/
	printf '%s\n' \
		"Package: nexos-broker" \
		"Version: $(VERSION)" \
		"Architecture: $(ARCH)" \
		"Maintainer: $(MAINT)" \
		"Depends: nexos-web (>= $(SPLIT)), systemd, smartmontools (>= 7.3), cryptsetup-bin, dmsetup, python3, rsync" \
		"Suggests: samba, samba-common-bin, nfs-ganesha-vfs" \
		"Replaces: nexos-web (<< $(SPLIT))" \
		"Breaks: nexos-web (<< $(SPLIT))" \
		"Section: admin" \
		"Priority: optional" \
		"Description: NexOS privilegierter Helfer" \
		" Führt eine feste Liste von Systemaktionen für nexos-web aus." \
		> $(BROKER)/DEBIAN/control
	dpkg-deb --root-owner-group --build $(BROKER) $(BROKER).deb
	# --- nexos-plugin-docker (festes Plugin, ADR 0009, Nachtrag 15. Dezember 2026, A) ---
	install -D -m 0755 $(BUILD)/nexos-plugin-docker $(DOCKER)/usr/bin/nexos-plugin-docker
	install -D -m 0644 packaging/plugins/docker/nexos-plugin-docker.service $(DOCKER)/usr/lib/systemd/system/nexos-plugin-docker.service
	install -D -m 0644 packaging/plugins/docker/manifest.json $(DOCKER)/usr/share/nexos/plugins/docker/manifest.json
	install -D -m 0644 packaging/plugins/docker/ui/index.js $(DOCKER)/usr/share/nexos/plugins/docker/ui/index.js
	install -d $(DOCKER)/DEBIAN
	install -m 0755 packaging/deb/nexos-plugin-docker/postinst packaging/deb/nexos-plugin-docker/prerm packaging/deb/nexos-plugin-docker/postrm $(DOCKER)/DEBIAN/
	printf '%s\n' \
		"Package: nexos-plugin-docker" \
		"Version: $(VERSION)" \
		"Architecture: $(ARCH)" \
		"Maintainer: $(MAINT)" \
		"Depends: adduser, systemd, nexos-web (>= $(DOCKER_MIN_WEB)), nexos-broker (>= $(DOCKER_MIN_BROKER))" \
		"Recommends: docker.io | docker-ce, docker-cli | docker-ce-cli" \
		"Section: admin" \
		"Priority: optional" \
		"Description: NexOS Docker-Plugin (nur lesend)" \
		" Zeigt Container, Images, Netzwerke, Volumes und Protokolle in der NexOS-Oberfläche." \
		> $(DOCKER)/DEBIAN/control
	dpkg-deb --root-owner-group --build $(DOCKER) $(DOCKER).deb
	# --- nexos (Metapaket, Kern mit optionalem Docker-Plugin) ---
	install -d $(META)/DEBIAN
	printf '%s\n' \
		"Package: nexos" \
		"Version: $(VERSION)" \
		"Architecture: all" \
		"Maintainer: $(MAINT)" \
		"Depends: nexos-web (>= $(VERSION)), nexos-broker (>= $(VERSION))" \
		"Recommends: nexos-plugin-docker" \
		"Section: admin" \
		"Priority: optional" \
		"Description: NexOS (Metapaket)" \
		" Zieht den NexOS-Kern nach: Weboberfläche und privilegierten Helfer." \
		> $(META)/DEBIAN/control
	dpkg-deb --root-owner-group --build $(META) $(META).deb
	cd $(BUILD) && for f in nexos-web_$(VERSION)_$(ARCH).deb nexos-broker_$(VERSION)_$(ARCH).deb nexos_$(VERSION)_all.deb nexos-plugin-docker_$(VERSION)_$(ARCH).deb; do sha256sum $$f > $$f.sha256; done

# Baut ein signiertes APT-Repository aus den Paketen. Der Schlüssel kommt von außen:
#   make repo SIGN_KEY=<Fingerabdruck>   (GNUPGHOME zeigt auf den Schlüsselbund)
repo: deb
	$(MAKE) repo-from-debs

# Die CI signiert genau die bereits geprüften Pakete ohne erneuten Build.
repo-from-debs:
	@test -n "$(SIGN_KEY)" || { echo "SIGN_KEY fehlt (Fingerabdruck des Signierschlüssels)" >&2; exit 1; }
	@test "$(ARCH)" = amd64
	cd $(BUILD) && sha256sum -c $(notdir $(META)).deb.sha256 $(notdir $(WEB)).deb.sha256 $(notdir $(BROKER)).deb.sha256 $(notdir $(DOCKER)).deb.sha256
	@test ! -e $(REPO) || { echo "Neues Ausgabeverzeichnis mit REPO= angeben" >&2; exit 1; }
	mkdir -p $(REPO)/conf
	sed -e 's/@SUITE@/$(SUITE)/' -e 's/@SIGN_KEY@/$(SIGN_KEY)/' packaging/repo/distributions.in > $(REPO)/conf/distributions
	reprepro -b $(REPO) includedeb $(SUITE) $(META).deb $(WEB).deb $(BROKER).deb $(DOCKER).deb
	reprepro -b $(REPO) list $(SUITE)

clean:
	rm -rf $(BUILD) web/dist/assets web/dist/index.html
