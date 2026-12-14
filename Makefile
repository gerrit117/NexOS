VERSION ?= 0.1.0
ARCH    ?= amd64
BUILD   := build
PKG     := $(BUILD)/nexos-web_$(VERSION)_$(ARCH)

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
	rm -rf $(PKG)
	install -D -m 0755 $(BUILD)/nexos-web $(PKG)/usr/bin/nexos-web
	install -D -m 0644 packaging/systemd/nexos-web.service $(PKG)/usr/lib/systemd/system/nexos-web.service
	install -D -m 0755 $(BUILD)/nexos-broker $(PKG)/usr/bin/nexos-broker
	install -D -m 0644 packaging/systemd/nexos-broker.socket $(PKG)/usr/lib/systemd/system/nexos-broker.socket
	install -D -m 0644 packaging/systemd/nexos-broker.service $(PKG)/usr/lib/systemd/system/nexos-broker.service
	install -d $(PKG)/DEBIAN
	install -m 0755 packaging/deb/postinst packaging/deb/prerm packaging/deb/postrm $(PKG)/DEBIAN/
	printf '%s\n' \
		"Package: nexos-web" \
		"Version: $(VERSION)" \
		"Architecture: $(ARCH)" \
		"Maintainer: NexOS <gerrit@nexos.local>" \
		"Depends: adduser, systemd" \
		"Section: admin" \
		"Priority: optional" \
		"Description: NexOS Weboberfläche und API" \
		" Anmeldung, Rechteverwaltung, Protokoll und Systemstatus." \
		> $(PKG)/DEBIAN/control
	dpkg-deb --root-owner-group --build $(PKG) $(PKG).deb
	cd $(BUILD) && sha256sum nexos-web_$(VERSION)_$(ARCH).deb > nexos-web_$(VERSION)_$(ARCH).deb.sha256

clean:
	rm -rf $(BUILD) web/dist/assets web/dist/index.html
