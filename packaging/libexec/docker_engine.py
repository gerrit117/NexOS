"""One-way migration of the standard Docker CE/containerd layout on Debian."""
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tempfile
import time

ROOTS = ("containerd", "docker")
UNITS = Path("/etc/systemd/system")
ENV = {"PATH": "/usr/sbin:/usr/bin:/sbin:/bin", "LC_ALL": "C", "DOCKER_CONFIG": "/nonexistent"}


class Blocked(Exception):
    pass


def require(ok, message):
    if not ok:
        raise Blocked(message)


def run(*args, timeout=30):
    result = subprocess.run(args, env=ENV, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE,
                            stderr=subprocess.DEVNULL, timeout=timeout, check=True, text=True)
    return result.stdout.strip()


def root(kind):
    return Path("/var/lib") / kind


def datasets(pool):
    return {k: pool + "/nexos-engine-" + k for k in ROOTS}


def pool_check(pool, guid):
    require(re.fullmatch(r"[a-zA-Z][a-zA-Z0-9_.-]{0,127}", pool) and
            re.fullmatch(r"[1-9][0-9]{0,19}", guid), "Ungültiger Pool.")
    facts = run("zpool", "list", "-Hp", "-o", "guid,health,readonly", pool).split()
    require(facts == [guid, "ONLINE", "off"], "Poolkennung, Zustand oder Schreibschutz geändert.")


def inventory():
    info = run("docker", "info", "--format",
               "{{.DockerRootDir}} {{.Driver}} {{.LiveRestoreEnabled}} {{.Swarm.LocalNodeState}} {{json .DriverStatus}}")
    require(info.startswith("/var/lib/docker overlayfs false inactive ") and
            "io.containerd.snapshotter.v1" in info,
            "Erfordert Docker mit containerd-OverlayFS ohne Live-Restore oder Swarm.")
    ids = sorted(run("docker", "ps", "-aq", "--no-trunc").split())
    active = []
    for cid in ids:
        status, auto, restart = run("docker", "inspect", "-f",
            "{{.State.Status}} {{.HostConfig.AutoRemove}} {{.HostConfig.RestartPolicy.Name}}", cid).split()
        require(status in ("running", "exited", "created") and auto == "false" and
                (status == "running" or restart != "always"),
                "Containerstatus, Autostart oder automatische Entfernung prüfen.")
        if status == "running":
            active.append(cid)
    return dict(ids=ids, active=active,
                images=sorted(run("docker", "image", "ls", "-aq", "--no-trunc").split()),
                volumes=sorted(run("docker", "volume", "ls", "-q").split()),
                networks=sorted(run("docker", "network", "ls", "--format", "{{.Name}}").split()))


def check_services(inv):
    require(run("systemctl", "is-active", "docker", "docker.socket", "containerd").split() ==
            ["active"] * 3, "Docker, Socket und containerd müssen laufen.")
    require(not Path("/etc/docker/daemon.json").exists() or
            not set(json.loads(Path("/etc/docker/daemon.json").read_text())).intersection(
                {"data-root","containerd","containerd-namespace","containerd-plugins-namespace"}),
            "Abweichende Docker-Speicherkonfiguration.")
    for kind, cmd in (("containerd", "/usr/bin/containerd"),
                      ("docker", "/usr/bin/dockerd -H fd:// --containerd=/run/containerd/containerd.sock")):
        args = run("systemctl", "show", "-p", "ExecStart", "--value", kind)
        require("argv[]=" + cmd + " ;" in args and
                not run("systemctl", "show", "-p", "DropInPaths", "--value", kind),
                "Abweichende Dienstkonfiguration oder Speicher bereits umgezogen.")
        require(not os.path.lexists(UNITS / f"var-lib-{kind}.mount"), "Mount-Unit bereits vorhanden.")
        p = root(kind)
        require(not any(l.split()[4] == str(p) for l in Path("/proc/self/mountinfo").read_text().splitlines()) and p.resolve() == p and p.is_dir() and p.stat().st_uid == 0 and
                not p.stat().st_mode & 0o022 and not p.is_mount(),
                "Systemordner ist kein lokaler Standardpfad.")
    config = run("containerd", "config", "dump")
    require(re.search(r"""^root = ['"]/var/lib/containerd['"]$""", config, re.M),
            "Abweichendes containerd-Verzeichnis.")
    require(set(run("ctr", "namespaces", "list", "-q").split()) <= {"moby", "moby_history"},
            "Weitere Dienste nutzen containerd.")
    require(not run("ctr", "-n", "moby_history", "tasks", "list", "-q") and
            sorted(run("ctr", "-n", "moby", "tasks", "list", "-q").split()) == inv["active"],
            "Unbekannte containerd-Aufträge aktiv.")
    require(not set(run("systemctl", "list-dependencies", "--reverse", "--plain", "--no-legend", "containerd.service").split()).difference(
        {"docker.service", "containerd.service", "multi-user.target", "graphical.target"}),
        "Andere Dienste sind von containerd abhängig.")
    require(not run("docker", "plugin", "ls", "-q"), "Docker-Plugins zuerst prüfen.")


def sizes():
    return {k: int(run("du", "-sx", "--block-size=1", "--apparent-size", root(k), timeout=180).split()[0])
            for k in ROOTS}


def capacity(pool, amounts):
    free = int(run("zfs", "get", "-Hp", "-o", "value", "available", pool))
    total = sum(amounts.values())
    require(free >= total + max(256 << 20, total // 10), "Pool hat zu wenig freien Speicher.")
    return free


def preview(pool, guid):
    pool_check(pool, guid)
    require(shutil.which("rsync", path=ENV["PATH"]), "rsync fehlt.")
    require(not set(datasets(pool).values()).intersection(run("zfs", "list", "-Hr", "-o", "name", pool).split()),
            "Ziel-Dataset existiert bereits.")
    inv = inventory()
    check_services(inv)
    amounts = sizes()
    token = hashlib.sha256(json.dumps([pool, guid, inv], sort_keys=True).encode()).hexdigest()
    return dict(pool=pool, guid=guid, sizes=amounts, free=capacity(pool, amounts),
                running=len(inv["active"]), containers=len(inv["ids"]), confirm=token), inv


def units(kind, ds, guid, dataset_id):
    unit = f"var-lib-{kind}.mount"
    return {
        UNITS / unit: f"""[Unit]
Description=NexOS {kind} storage
DefaultDependencies=no
After=nexos-restore.service zfs.target local-fs.target
Before=umount.target
Conflicts=umount.target
[Mount]
What={ds}
Where={root(kind)}
Type=zfs
Options=rw
""",
        UNITS / (kind + ".service.d") / "50-nexos-engine.conf": f"""[Unit]
Requires={unit}
After={unit}
[Service]
ExecStartPre=/usr/bin/python3 -I {Path(__file__).resolve()} guard {kind} {ds} {guid} {dataset_id}
"""
    }


def guard(kind, ds, guid, dataset_id):
    require(kind in ROOTS, "Unbekannter Dienst.")
    pool = ds.split("/")[0]
    pool_check(pool, guid)
    require(ds == datasets(pool)[kind] and
            run("zfs", "get", "-Hp", "-o", "value", "guid", ds) == dataset_id and
            run("findmnt", "-rn", "-M", root(kind), "-o", "SOURCE,FSTYPE") == ds + " zfs",
            "Speicherkennung oder Mount stimmt nicht.")


def stop():
    run("systemctl", "stop", "docker.socket", "docker.service", timeout=150)
    run("systemctl", "stop", "containerd.service", timeout=120)
    require(run("systemctl", "show", "--value", "-p", "ActiveState",
                "docker.service", "docker.socket", "containerd.service").split() == ["inactive"] * 3,
            "Dienste sind noch aktiv.")
    paths = [line.split()[4] for line in Path("/proc/self/mountinfo").read_text().splitlines()]
    require(not any(p.startswith(str(root(k)) + "/") for k in ROOTS for p in paths),
            "Unterverzeichnisse sind noch eingehängt.")


def start(inv):
    run("systemctl", "start", "containerd.service", "docker.socket", "docker.service", timeout=150)
    now = inventory()
    for cid in inv["active"]:
        if cid not in now["active"]:
            run("docker", "start", cid, timeout=90)
    time.sleep(2)
    require(inventory() == inv, "Container, Images, Volumes oder Netzwerke stimmen nicht überein.")


def copy_tree(kind, ds):
    tmp = tempfile.mkdtemp(dir="/run", prefix="nexos-engine-")
    try:
        run("mount", "-t", "zfs", ds, tmp)
        try:
            require(run("findmnt", "-rn", "-M", tmp, "-o", "SOURCE") == ds, "Ziel nicht eingehängt.")
            args = ["rsync", "-aHAXSx", "--numeric-ids", "--super"]
            paths = [str(root(kind)) + "/", tmp + "/"]
            run(*args, *paths, timeout=2700)
            require(not run(*args, "--dry-run", "--checksum", "--itemize-changes",
                            "--delete", *paths, timeout=2700), "Kopie stimmt nicht überein.")
            run("sync", "-f", tmp, timeout=120)
        finally:
            run("umount", tmp)
    finally:
        os.rmdir(tmp)  # Never recurse into a mount if unmounting failed.


def install(files, installed):
    for path, content in files.items():
        path.parent.mkdir(exist_ok=True, mode=0o755)
        with path.open("x") as f:
            installed.append(path)
            f.write(content)
            f.flush()
            os.fsync(f.fileno())


def rollback(installed, inv):
    if installed:
        stop()
    for kind in reversed(ROOTS):
        unit = UNITS / f"var-lib-{kind}.mount"
        if unit in installed and root(kind).is_mount():
            run("systemctl", "stop", unit.name, timeout=120)
        require(not root(kind).is_mount(), "Rückkehr blockiert.")
    for path in reversed(installed):
        path.unlink()
    run("systemctl", "daemon-reload")
    start(inv)


def progress(percent):
    print(percent, file=sys.stderr, flush=True)


def migrate(pool, guid, confirm):
    plan, inv = preview(pool, guid)
    require(plan["confirm"] == confirm, "Docker-Bestand geändert. Erneut prüfen.")
    installed = []
    step = "Dienste anhalten"
    try:
        progress(8)
        stop()
        pool_check(pool, guid)
        capacity(pool, sizes())
        files = {}
        for kind, ds in datasets(pool).items():
            progress(15 if kind == "containerd" else 60)
            step = kind + " kopieren und prüfen"
            run("zfs", "create", "-o", "mountpoint=legacy", "-o", "acltype=posixacl",
                "-o", "xattr=sa", "-o", "exec=on", "-o", "setuid=on", "-o", "devices=on", ds)
            copy_tree(kind, ds)
            files.update(units(kind, ds, guid, run("zfs", "get", "-Hp", "-o", "value", "guid", ds)))
        progress(85)
        step = "Ziel einbinden"
        pool_check(pool,guid)
        install(files, installed)
        run("systemctl", "daemon-reload")
        progress(90)
        step = "Dienste und Bestand am Ziel prüfen"
        start(inv)
        for k, ds in datasets(pool).items():
            require(run("findmnt", "-rn", "-M", root(k), "-o", "SOURCE") == ds, "Mount fehlt.")
    except Exception as exc:
        try:
            progress(95)
            rollback(installed, inv)
        except Exception as recovery:
            raise Blocked(step + " fehlgeschlagen. Rückkehr unvollständig. Dienste und Mounts prüfen.") from recovery
        raise Blocked(step + " fehlgeschlagen. Bisherige Speicherorte wieder aktiv.") from exc


if __name__ == "__main__":
    try:
        os.umask(0o077)
        op, *args = sys.argv[1:]
        if op == "guard":
            guard(*args)
        elif op == "preview":
            print(json.dumps(preview(*args)[0]))
        elif op == "move":
            migrate(*args)
            print("true")
        else:
            sys.exit(2)
    except Blocked as error:
        print(str(error))
        sys.exit(1)
    except Exception:
        print("Dienste, Speicherorte und Zielpool prüfen.")
        sys.exit(1)
