"""Retain immutable browser chunks from both releases before switching HA traffic."""
from contextlib import contextmanager
import fcntl
import gzip
import hashlib
import os
from pathlib import Path
import re
import shutil
import subprocess
import sys
import tarfile
import tempfile
import time

# Keep this allowlist aligned with @asset in ha/edge-lb/routing/ingress.caddy.
# Every content-hashed file a browser of either release can request: shared and
# dynamic chunks, App Router segment chunks (chunks/app/[locale]/(auth)/...),
# per-build locale chunks, CSS and fonts/images under media/. Only the build
# manifests (<buildId>/_buildManifest.js, unhashed) stay origin-only.
ASSET = re.compile(
    r"(?:(?:chunks|css)/(?:[a-zA-Z0-9_.~()\[\]@-]+/)*[a-zA-Z0-9_.~-]*[0-9a-f]{8,}"
    r"[a-zA-Z0-9_.~-]*\.(?:js|css)|chunks/locales/[a-zA-Z0-9_-]{8,}/[0-9]+\.js"
    r"|media/[a-zA-Z0-9_.~-]*[0-9a-f]{8,}[a-zA-Z0-9_.~-]*"
    r"\.(?:woff2?|ttf|otf|eot|png|jpe?g|gif|svg|webp|avif|ico))"
)
# Keep this public-only asset path aligned with @cached_public_image in ingress.caddy.
# Excludes robots.txt so edge canaries still probe the live application.
PUBLIC_IMAGE = re.compile(
    r"(?:images/(?:(?:badges|business|providers|skill-preview)/)?[a-z0-9](?:[a-z0-9-]*|\.[a-z0-9-]+)*\.(?:png|svg|jpe?g|webp)|favicon\.(?:ico|svg)|logo\.png|og-image\.jpg)"
)
ROOT_PUBLIC_ASSETS = ("favicon.ico", "favicon.svg", "logo.png", "og-image.jpg")
RETENTION_SECONDS = 7 * 24 * 60 * 60
RELEASE_KEEP = 10
REVISION = re.compile(r"[a-f0-9]{40}")


def is_asset(name):
    """Allowlisted release file; segment names may hold dots ([...path]) but
    never a "." or ".." segment that could leave the cache directory."""
    return bool(ASSET.fullmatch(name)) and not {".", ".."} & set(name.split("/"))
# Keep in sync with runtimeEnvPlaceholder() in
# src/vibe/platforms/cli/runtime/runtime-env-placeholders.ts.
RUNTIME_ENV_SENTINEL = re.compile(rb"__VIBE_RUNTIME_ENV_[A-Z0-9_]+__")


# The edge serves cached assets with `file_server { precompressed zstd gzip }`
# (ingress.caddy @cached_asset): a static file response always carries its
# Content-Length, so a transfer cut short fails in the browser instead of
# landing in its HTTP cache for a year as a complete-looking 512-byte chunk
# (prod 2026-12-17/18: zX-2e, oX_G, GH_Lz, ydNc rows, encoded 4096 / decoded
# 512 bytes from on-the-fly `encode zstd gzip`, which streams chunked).
COMPRESSIBLE = (".js", ".css", ".svg", ".ttf", ".otf", ".eot", ".ico")
SIDECARS = (".gz", ".zst")
ZSTD_LEVEL = "15"
ZSTD_BATCH = 400


def sidecar_paths(dest):
    return [dest.with_name(dest.name + suffix) for suffix in SIDECARS]


def drop_sidecars(dest):
    for sidecar in sidecar_paths(dest):
        sidecar.unlink(missing_ok=True)


def needs_sidecars(dest):
    return dest.name.endswith(COMPRESSIBLE) and not all(p.is_file() for p in sidecar_paths(dest))


def write_sidecars(files):
    """Write <file>.gz and <file>.zst atomically next to each file.

    gzip comes from the standard library; zstd from the zstd CLI in batches
    into a scratch directory on the same filesystem, then renamed into place,
    so Caddy never sees a partial sidecar. Without the CLI only .gz exists and
    Caddy serves gzip (or the plain file), still with a Content-Length.
    """
    for file in files:
        write_atomic(file.with_name(file.name + ".gz"), gzip.compress(file.read_bytes(), 9, mtime=0))
    zstd = shutil.which("zstd")
    if not zstd:
        return
    by_root = {}
    for file in files:
        by_root.setdefault(file.parent, []).append(file.name)
    for directory, names in by_root.items():
        for start in range(0, len(names), ZSTD_BATCH):
            batch = names[start:start + ZSTD_BATCH]
            with tempfile.TemporaryDirectory(dir=directory, prefix=".incoming-zst-") as scratch:
                subprocess.run(
                    [zstd, "-q", "-f", f"-{ZSTD_LEVEL}", "--output-dir-flat", scratch, "--", *batch],
                    cwd=directory, check=True, timeout=600,
                )
                for name in batch:
                    out = Path(scratch) / (name + ".zst")
                    os.chmod(out, 0o644)
                    os.replace(out, directory / (name + ".zst"))


def write_atomic(dest, data):
    dest.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(dir=dest.parent, prefix=".incoming-", delete=False) as pending:
        try:
            pending.write(data)
            pending.flush()
            os.fchmod(pending.fileno(), 0o644)
            os.replace(pending.name, dest)
        finally:
            Path(pending.name).unlink(missing_ok=True)


def link_atomic(src, dest):
    dest.parent.mkdir(parents=True, exist_ok=True)
    tmp = dest.parent / f".incoming-link-{os.getpid()}-{os.urandom(6).hex()}"
    try:
        os.link(src, tmp)
        os.replace(tmp, dest)
    finally:
        tmp.unlink(missing_ok=True)


def find_identical_peer(name, data, dest, dedup_roots):
    size = len(data)
    for peer_root in dedup_roots:
        candidate = peer_root / name
        if candidate == dest or candidate.is_symlink() or not candidate.is_file():
            continue
        try:
            if candidate.stat().st_size == size and candidate.read_bytes() == data:
                return candidate
        except OSError:
            continue
    return None


def stage(source, root, patched=True, authoritative=frozenset(), shared_media=None, dedup_roots=()):
    """Copy release assets into the edge cache; returns the staged names.

    The filename hash is computed BEFORE the container patches its runtime env
    sentinels into the bundle, so the same name holds different bytes in the
    image and in the running app. patched=True (a running container): its copy
    is what browsers must get, so it replaces a differing cached copy.
    patched=False (the raw image): a file with a sentinel is never staged (it
    would crash every page for a year of immutable browser caching, prod
    2026-11-25 23:02 .. 11-26 07:45 UTC). An already patched copy stays
    available to open tabs even when staging a rollback candidate. Remove
    stale raw copies unless this run's running container supplied the file
    (`authoritative`).
    """
    staged = set()
    recognized = 0
    compress = []
    with tarfile.open(fileobj=source, mode="r|") as archive:
        for member in archive:
            name = member.name.removeprefix("./")
            if not member.isfile() or not is_asset(name):
                continue
            recognized += 1
            dest = root / name
            with archive.extractfile(member) as stream:
                data = stream.read()
            if not patched and RUNTIME_ENV_SENTINEL.search(data):
                if name not in authoritative:
                    if dest.is_file() and not RUNTIME_ENV_SENTINEL.search(dest.read_bytes()):
                        os.utime(dest, None)
                    else:
                        drop_sidecars(dest)
                        dest.unlink(missing_ok=True)
                continue
            if dest.is_file() and (not patched or dest.read_bytes() == data):
                # Same release content: only refresh the retention clock.
                os.utime(dest, None)
            else:
                # Old sidecars would serve the previous bytes: drop them
                # first, so the gap serves the plain file, never stale data.
                drop_sidecars(dest)
                peer = find_identical_peer(name, data, dest, dedup_roots) if dedup_roots else None
                linked = False
                if peer is not None:
                    try:
                        link_atomic(peer, dest)
                        linked = True
                        for suffix in SIDECARS:
                            peer_sidecar = peer.with_name(peer.name + suffix)
                            if not peer_sidecar.is_symlink() and peer_sidecar.is_file():
                                try:
                                    link_atomic(peer_sidecar, dest.with_name(dest.name + suffix))
                                except OSError:
                                    pass
                    except OSError:
                        linked = False
                if not linked:
                    write_atomic(dest, data)
            if needs_sidecars(dest):
                compress.append(dest)
            # CSS-relative font and image URLs need their content-hashed
            # files at the legacy path as well; the browser drops the query.
            if shared_media is not None and name.startswith("media/"):
                shared = shared_media / name
                if not shared.is_file():
                    write_atomic(shared, data)
                elif shared.read_bytes() != data:
                    raise ValueError(f"colliding immutable media asset: {name}")
                else:
                    os.utime(shared, None)
                if needs_sidecars(shared):
                    compress.append(shared)
            staged.add(name)
    if not recognized:
        raise ValueError("release has no recognized immutable browser assets")
    write_sidecars(compress)
    return staged


@contextmanager
def read_archive(command):
    with subprocess.Popen(["timeout", "180", *command], stdout=subprocess.PIPE) as proc:
        try:
            yield proc.stdout
        finally:
            proc.stdout.close()
        if proc.wait() != 0:
            raise RuntimeError("could not read release static directory")


def stage_release(command, root, patched=True, authoritative=frozenset(), shared_media=None, dedup_roots=()):
    with read_archive(command) as archive:
        return stage(archive, root, patched, authoritative, shared_media, dedup_roots)


def stage_public_images(source, public):
    count = 0
    images = public / "images"
    if images.is_symlink():
        raise ValueError("public image cache must use regular directories")
    with tarfile.open(fileobj=source, mode="r|") as archive:
        for member in archive:
            name = member.name.removeprefix("./")
            if not member.isfile() or not PUBLIC_IMAGE.fullmatch(name):
                continue
            dest = public / name
            if dest.parent.is_symlink():
                raise ValueError("public image cache must use regular directories")
            with archive.extractfile(member) as stream:
                data = stream.read()
            if dest.is_symlink() or not dest.is_file() or dest.read_bytes() != data:
                write_atomic(dest, data)
            else:
                os.utime(dest, None)
            count += 1
    if images.is_dir():
        cutoff = time.time() - RETENTION_SECONDS
        for file in images.rglob("*"):
            if (
                not file.is_symlink()
                and file.is_file()
                and PUBLIC_IMAGE.fullmatch(file.relative_to(public).as_posix())
                and file.stat().st_mtime < cutoff
            ):
                file.unlink()
    return count


def stage_running_public_images(app, public):
    # A self-hosted build can omit images or root brand assets. Stream only what exists.
    roots = " ".join(ROOT_PUBLIC_ASSETS)
    cmd = (
        f"cd /app/public && items=''; "
        f"if test -d images; then items='images'; fi; "
        f"for f in {roots}; do if test -f \"$f\"; then items=\"$items $f\"; fi; done; "
        f"if test -n \"$items\"; then tar -cf - $items; else tar -cf - -T /dev/null; fi"
    )
    with read_archive(["docker", "exec", app, "sh", "-c", cmd]) as archive:
        return stage_public_images(archive, public)


# Images built before 2026-12-18 set NEXT_DEPLOYMENT_ID, so their pages request
# assets as ?dpl=<revision> and the edge serves them from releases/<revision>.
# Newer images have no deployment ID: their asset URLs stay stable across
# deploys and both edges serve the union of every staged build from _next/static.
READ_DEPLOYMENT_ID = "if test -f /app/.vibe-next-deployment-id; then cat /app/.vibe-next-deployment-id; fi"


def read_deployment(command):
    result = subprocess.run(command, text=True, capture_output=True, check=True)
    revision = result.stdout.strip()
    if revision and not REVISION.fullmatch(revision):
        raise ValueError("invalid Next deployment ID")
    return revision


def running_deployment(app):
    return read_deployment(["timeout", "10", "docker", "exec", app, "sh", "-c", READ_DEPLOYMENT_ID])


def image_deployment(image):
    return read_deployment([
        "timeout", "60", "docker", "run", "--rm", "--network", "none", "--read-only",
        "--pull", "never", "--entrypoint", "sh", image, "-c", READ_DEPLOYMENT_ID,
    ])


def expire_assets(cache, cutoff):
    for file in list(cache.rglob("*")):
        name = file.relative_to(cache).as_posix()
        if is_asset(name) and file.is_file():
            if file.stat().st_mtime < cutoff:
                drop_sidecars(file)
                file.unlink()
        elif file.suffix in SIDECARS and is_asset(name[: -len(file.suffix)]):
            # A sidecar whose asset is gone would answer for a missing file.
            if not file.with_name(file.name[: -len(file.suffix)]).is_file():
                file.unlink(missing_ok=True)


def expire_releases(releases, now, protected):
    """Keep exact-release chunks for the same window as the shared assets."""
    staged = []
    for release in releases.iterdir():
        if not REVISION.fullmatch(release.name) or release.is_symlink() or not release.is_dir():
            continue
        static = release / "_next" / "static"
        if static.parent.is_symlink() or static.is_symlink() or not static.is_dir():
            continue
        staged.append((release.stat().st_mtime, release))
    staged.sort(reverse=True)
    for mtime, release in staged[RELEASE_KEEP:]:
        if release.name not in protected and mtime < now - RETENTION_SECONDS:
            shutil.rmtree(release)


def release_cache(releases, revision):
    release = releases / revision
    static = release / "_next" / "static"
    if any(path.is_symlink() for path in (release, static.parent, static)):
        raise ValueError("release cache must use regular directories")
    return static


def recent_release_roots(releases, exclude=frozenset(), limit=3):
    if not releases.is_dir():
        return []
    staged = []
    for release in releases.iterdir():
        if (
            release.name in exclude
            or not REVISION.fullmatch(release.name)
            or release.is_symlink()
            or not release.is_dir()
        ):
            continue
        static = release / "_next" / "static"
        if static.parent.is_symlink() or static.is_symlink() or not static.is_dir():
            continue
        staged.append((release.stat().st_mtime, static))
    staged.sort(reverse=True)
    return [static for _, static in staged[:limit]]


def main(app, image, edge_dir):
    public = Path(edge_dir) / "ha-public"
    cache = public / "_next" / "static"
    public.mkdir(parents=True, exist_ok=True)
    with (public / ".next-assets.lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        args = ["-C", "/app/.next-prod/static", "-cf", "-", "."]
        revision = running_deployment(app)
        releases = public / "releases"
        if releases.is_symlink():
            raise ValueError("release cache must be a directory")
        releases.mkdir(exist_ok=True)
        running_cache = release_cache(releases, revision) if revision else cache
        running_dedup = recent_release_roots(releases, exclude={revision}) if revision else []
        outgoing = stage_release(
            ["docker", "exec", app, "tar", *args], running_cache,
            shared_media=cache if revision else None,
            dedup_roots=running_dedup,
        )
        images = stage_running_public_images(app, public)
        if image == "--running":
            # The replacement app has patched its runtime environment and
            # passed its health check. Publish those bytes before rejoining.
            if revision:
                os.utime(releases / revision, None)
            try:
                expire_releases(releases, time.time(), {revision})
            except OSError as error:
                print(f"Release asset retention failed: {error.strerror}", file=sys.stderr)
            print(f"Staged {len(outgoing)} running immutable assets and {images} public images")
            return
        candidate = subprocess.check_output(
            ["timeout", "10", "docker", "image", "inspect", "-f",
             '{{index .Config.Labels "org.opencontainers.image.revision"}}', image],
            text=True,
        ).strip()
        if not REVISION.fullmatch(candidate):
            raise ValueError("candidate image is missing its OCI revision")
        deployment = image_deployment(image)
        if deployment and deployment != candidate:
            raise ValueError("candidate deployment ID differs from its OCI revision")
        # Prestage immutable image bytes on both edges. Files patched inside
        # the container are published by --running, after health succeeds.
        # Stable URLs share one cache: an equal name is an equal pre-patch
        # file, so the running container's patched copy stays authoritative.
        incoming_dedup = recent_release_roots(releases, exclude={candidate}) if deployment else []
        incoming = stage_release(
            ["docker", "run", "--rm", "--network", "none", "--read-only",
             "--pull", "never", "--entrypoint", "tar", image, *args],
            release_cache(releases, candidate) if deployment else cache,
            patched=False,
            authoritative=frozenset(outgoing) if revision == deployment else frozenset(),
            shared_media=cache if deployment else None,
            dedup_roots=incoming_dedup,
        )
        if revision:
            os.utime(releases / revision, None)
        if deployment:
            os.utime(releases / candidate, None)
        expire_assets(cache, time.time() - RETENTION_SECONDS)
        print(f"Staged {len(outgoing)} outgoing and {len(incoming)} incoming immutable assets, and {images} public images")


def backfill_sidecars(edge_dir, releases_kept=3):
    """Write missing sidecars for the shared cache and the newest releases.

    Run once before an edge switches to `precompressed`, so assets staged by
    an older stager are served compressed instead of plain. Older releases
    (few open tabs) stay plain, still with a Content-Length."""
    public = Path(edge_dir) / "ha-public"
    roots = [public / "_next" / "static"]
    releases = public / "releases"
    if releases.is_dir():
        roots += sorted(
            (r / "_next" / "static" for r in releases.iterdir() if REVISION.fullmatch(r.name)),
            key=lambda root: root.parent.parent.stat().st_mtime, reverse=True,
        )[:releases_kept]
    with (public / ".next-assets.lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        total = 0
        for root in roots:
            if root.is_symlink() or not root.is_dir():
                continue
            files = [f for f in root.rglob("*") if not f.is_symlink() and f.is_file()
                     and is_asset(f.relative_to(root).as_posix()) and needs_sidecars(f)]
            write_sidecars(files)
            total += len(files)
            print(f"Sidecars for {len(files)} assets in {root.relative_to(public)}", flush=True)
        print(f"Wrote sidecars for {total} assets")


def dedup_releases(edge_dir):
    """Hardlink byte-identical assets and sidecars across staged release dirs.

    Cuts disk usage across seven days of ?dpl= releases without removing any
    release URL or mutating existing inodes (every write uses atomic rename).
    """
    public = Path(edge_dir) / "ha-public"
    releases = public / "releases"
    if releases.is_symlink() or not releases.is_dir():
        print("No release cache to deduplicate")
        return 0, 0
    with (public / ".next-assets.lock").open("a") as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        roots = sorted(
            (
                r / "_next" / "static"
                for r in releases.iterdir()
                if REVISION.fullmatch(r.name)
                and not r.is_symlink()
                and r.is_dir()
                and not (r / "_next").is_symlink()
                and not (r / "_next" / "static").is_symlink()
                and (r / "_next" / "static").is_dir()
            ),
            key=lambda root: root.parent.parent.stat().st_mtime,
            reverse=True,
        )
        # First seen (newest release) becomes the canonical inode per (name, size, sha256).
        canonical = {}
        linked_files = 0
        freed_bytes = 0
        for root in roots:
            for file in root.rglob("*"):
                if file.is_symlink() or not file.is_file():
                    continue
                rel = file.relative_to(root).as_posix()
                if not is_asset(rel):
                    continue
                try:
                    st = file.stat()
                except OSError:
                    continue
                with file.open("rb") as fh:
                    digest = hashlib.file_digest(fh, "sha256").digest()
                key = (rel, st.st_size, digest)
                master = canonical.get(key)
                if master is None:
                    canonical[key] = (file, st.st_dev, st.st_ino)
                    continue
                master_path, master_dev, master_ino = master
                if st.st_dev == master_dev and st.st_ino == master_ino:
                    continue
                try:
                    link_atomic(master_path, file)
                    linked_files += 1
                    freed_bytes += st.st_size
                except OSError:
                    continue
                for suffix in SIDECARS:
                    master_sc = master_path.with_name(master_path.name + suffix)
                    if master_sc.is_symlink() or not master_sc.is_file():
                        continue
                    file_sc = file.with_name(file.name + suffix)
                    try:
                        sc_size = file_sc.stat().st_size if file_sc.is_file() else 0
                        link_atomic(master_sc, file_sc)
                        freed_bytes += sc_size
                    except OSError:
                        pass
        print(
            f"Deduplicated {linked_files} assets ({freed_bytes / (1024 * 1024):.1f} MB freed) "
            f"across {len(roots)} releases",
            flush=True,
        )
        return linked_files, freed_bytes


if __name__ == "__main__":
    if sys.argv[1:2] == ["--sidecars"]:
        backfill_sidecars(sys.argv[2], *map(int, sys.argv[3:4]))
    elif sys.argv[1:2] == ["--dedup"]:
        dedup_releases(sys.argv[2])
    else:
        main(*sys.argv[1:])
