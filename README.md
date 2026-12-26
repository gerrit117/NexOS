# NexOS

Selbst gehostete All-in-One-Serverplattform auf Linux-Basis.

**Status:** Siehe [Entwicklungsstand](docs/DEVELOPMENT-STATUS.md) für getestete und installierte Versionen. Arbeitsname, Markenprüfung offen.

## Dokumente

| Datei | Inhalt |
|---|---|
| `MASTERPLAN.md` | Produktvision und technische Anforderungen |
| `docs/ROADMAP.md` | **Maßgebliche Reihenfolge** für alle Agenten |
| `AGENTS.md` | Verbindliche Regeln für alle Agenten |
| `docs/infra/INFRA.md` | Testumgebung, Unraid-Host, VM, Stolpersteine |
| `docs/SICHERHEIT.md` | Rechte- und Sicherheitsmodell |
| `docs/ENTWICKLUNG.md` | Bauen, Testen, Paket erstellen |
| `docs/API.md` | Schnittstellen des Plugin-Kerns und der Navigation |
| `docs/adr/` | Feste Architekturentscheidungen |
| `docs/nexos-abgleich.md` | Abgleich der beiden Ursprungspläne |
| `docs/design-reference/` | Interaktive Designreferenz (HTML) |

## Umgebung

```bash
ssh unraid      # Unraid-Host  root@192.168.1.3
ssh nexos-dev   # Test-VM      nexos@192.168.1.210
```

Weboberfläche auf der Test-VM: `https://192.168.1.210:8443`

## Nächster Schritt

Phase 1 abschließen: privilegierter Helfer (`nexos-broker`), Hintergrundaufträge, Ereignisse.
Danach Phase 2b: FRITZ!Box über TR-064.
