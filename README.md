# NexOS

Selbst gehostete All-in-One-Serverplattform auf Linux-Basis.

**Status:** Phase 0 abgeschlossen – Testumgebung steht. Arbeitsname, Markenprüfung offen.

## Dokumente

| Datei | Inhalt |
|---|---|
| `MASTERPLAN.md` | Produktvision und technische Anforderungen |
| `docs/ROADMAP.md` | **Maßgebliche Reihenfolge** für alle Agenten |
| `AGENTS.md` | Verbindliche Regeln für alle Agenten |
| `docs/infra/INFRA.md` | Testumgebung, Unraid-Host, VM, Stolpersteine |
| `docs/nexos-abgleich.md` | Abgleich der beiden Ursprungspläne |
| `docs/design-reference/` | Interaktive Designreferenz (HTML) |

## Umgebung

```bash
ssh unraid      # Unraid-Host  root@192.168.1.3
ssh nexos-dev   # Test-VM      nexos@192.168.1.210
```

## Nächster Schritt

Phase 1 – `nexos-core`: API, Auth/RBAC, Audit, Jobs, Events.
Vorher zu entscheiden: Backend-Stack und Datenbank (`MASTERPLAN.md` §16).
