VERSION ?= 0.2.0
ARCH    ?= amd64
BUILD   := build
MAINT   := NexOS <gerrit@nexos.local>
# Ab dieser Version liegt der Broker in einem eigenen Paket (vorher in nexos-web).
SPLIT   := 0.2.0
WEB     := $(BUILD)/nexos-web_$(VERSION)_$(ARCH)
BROKER  := $(BUILD)/nexos-broker_$(VERSION)_$(ARCH)
META    := $(BUILD)/nexos_$(VERSION)_all

.PHONY: all ui test bin deb clean

all: deb

ui:
	cd web && npm ci --no-fund --no-audit && npm run check && npm run build

test:
	go vet ./...
	go test -count=1 ./...

bin: ui
	mkdir -p $(BUILD)
	CGO_ENABLED=0 GOOS=linux GOARCH=$(ARCH) go build -trimpath \
		-ldflags "-s -w -X main.version=$(VERSION)" \
		-o $(BUILD)/nexos-web ./cmd/nexos-web
	CGO_ENABLED=0 GOOS=linux GOARCH=$(ARCH) go build -trimpath \
		-ldflags "-s -w -X main.version=$(VERSION)" \
		-o $(BUILD)/nexos-broker ./cmd/nexos-broker

deb: test bin
	rm -rf $(WEB) $(BROKER) $(META)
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
		"Depends: adduser, systemd" \
		"Section: admin" \
		"Priority: optional" \
		"Description: NexOS Weboberfläche und API" \
		" Anmeldung, Rechteverwaltung, Protokoll und Systemstatus." \
		> $(WEB)/DEBIAN/control
	dpkg-deb --root-owner-group --build $(WEB) $(WEB).deb
	# --- nexos-broker ---
	install -D -m 0755 $(BUILD)/nexos-broker $(BROKER)/usr/bin/nexos-broker
	install -D -m 0644 packaging/systemd/nexos-broker.socket $(BROKER)/usr/lib/systemd/system/nexos-broker.socket
	install -D -m 0644 packaging/systemd/nexos-broker.service $(BROKER)/usr/lib/systemd/system/nexos-broker.service
	install -d $(BROKER)/DEBIAN
	install -m 0755 packaging/deb/nexos-broker/postinst packaging/deb/nexos-broker/prerm packaging/deb/nexos-broker/postrm $(BROKER)/DEBIAN/
	printf '%s\n' \
		"Package: nexos-broker" \
		"Version: $(VERSION)" \
		"Architecture: $(ARCH)" \
		"Maintainer: $(MAINT)" \
		"Depends: nexos-web (>= $(VERSION)), systemd" \
		"Replaces: nexos-web (<< $(SPLIT))" \
		"Breaks: nexos-web (<< $(SPLIT))" \
		"Section: admin" \
		"Priority: optional" \
		"Description: NexOS privilegierter Helfer" \
		" Führt eine feste Liste von Systemaktionen für nexos-web aus." \
		> $(BROKER)/DEBIAN/control
	dpkg-deb --root-owner-group --build $(BROKER) $(BROKER).deb
	# --- nexos (Metapaket, nur der Kern) ---
	install -d $(META)/DEBIAN
	printf '%s\n' \
		"Package: nexos" \
		"Version: $(VERSION)" \
		"Architecture: all" \
		"Maintainer: $(MAINT)" \
		"Depends: nexos-web (>= $(VERSION)), nexos-broker (>= $(VERSION))" \
		"Section: admin" \
		"Priority: optional" \
		"Description: NexOS (Metapaket)" \
		" Zieht den NexOS-Kern nach: Weboberfläche und privilegierten Helfer." \
		> $(META)/DEBIAN/control
	dpkg-deb --root-owner-group --build $(META) $(META).deb
	cd $(BUILD) && for f in nexos-web_$(VERSION)_$(ARCH).deb nexos-broker_$(VERSION)_$(ARCH).deb nexos_$(VERSION)_all.deb; do sha256sum $$f > $$f.sha256; done

clean:
	rm -rf $(BUILD) web/dist/assets web/dist/index.html
