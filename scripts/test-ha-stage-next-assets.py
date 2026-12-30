"""Replay public chunk names captured during a rolling deploy using fixture tarballs."""
import importlib.util
import io
import os
from pathlib import Path
import re
import tarfile
import tempfile
import time
import unittest
from unittest.mock import patch

HERE = Path(__file__).resolve().parent
spec = importlib.util.spec_from_file_location("ha_stage_next_assets", HERE / "ha-stage-next-assets.py")
assets = importlib.util.module_from_spec(spec)
spec.loader.exec_module(assets)

OLD_CHUNK = "chunks/552793.c92bc34adbec4758.js"
NEW_CHUNK = "chunks/486147-49ed48a3f953da9b.js"
NEW_RELEASE = "a" * 40
LOCALE = "chunks/locales/V3icjTMls73LWteelCsVU/991135.js"
# Names from the prod static tree of 998a07d72b: App Router segment chunks were
# origin-only, so every old tab 404'd on its next client navigation after a deploy.
APP_CHUNKS = [
    "chunks/app/[locale]/layout-94fac8c647f3d689.js",
    "chunks/app/[locale]/(auth)/signup/page-30a0cd9e8840ace5.js",
    "chunks/app/[locale]/threads/[...path]/page-e007b32e8ceb0f18.js",
    "chunks/app/api/[locale]/v1/music/[id]/route-8fe7c331abf9949c.js",
    "chunks/app/_not-found/page-0d1c9a6b2f3e4a5b.js",
]
MEDIA = ["media/ba9851c3c22cd980-s.woff2", "media/inter-cyrillic-wght-normal.491cbc05.woff2"]


def bundle(files):
    stream = io.BytesIO()
    with tarfile.open(fileobj=stream, mode="w") as tar:
        for name, data in files.items():
            entry = tarfile.TarInfo(f"./{name}")
            entry.size = len(data)
            tar.addfile(entry, io.BytesIO(data))
        link = tarfile.TarInfo("./chunks/secret-deadbeef.js")
        link.type = tarfile.SYMTYPE
        link.linkname = "/outside"
        tar.addfile(link)
    stream.seek(0)
    return stream


class ReleaseAssetsTest(unittest.TestCase):
    def test_both_images_and_cache_expiry(self):
        rejected = ["chunks/123.js", "chunks/secret.map", "../escape-deadbeef.js",
                    "chunks/../private-deadbeef.js", "server/chunks/abcdef12.js",
                    "chunks/app/../../escape-deadbeef.js", "media/font.woff2",
                    "media/x-deadbeef.html", "V3icjTMls73LWteelCsVU/_buildManifest.js"]
        old = {OLD_CHUNK: b"old", LOCALE: b"locale", **{k: b"app" for k in APP_CHUNKS + MEDIA},
               **{k: b"private" for k in rejected}}
        commands = []

        def staged(command, root, patched=True, authoritative=frozenset(), shared_media=None, dedup_roots=()):
            commands.append(command)
            files = old if command[1] == "exec" else {NEW_CHUNK: b"new"}
            return assets.stage(bundle(files), root, patched, authoritative, shared_media, dedup_roots)

        with (tempfile.TemporaryDirectory() as folder,
              patch.object(assets, "stage_release", staged),
              patch.object(assets, "stage_running_public_images", return_value=0),
              patch.object(assets, "running_deployment", return_value=""),
              patch.object(assets, "image_deployment", return_value=NEW_RELEASE),
              patch.object(assets.subprocess, "check_output", return_value=NEW_RELEASE + "\n")):
            root = Path(folder) / "ha-public" / "_next" / "static"
            expired = root / "chunks" / "expired-deadbeef.js"
            expired.parent.mkdir(parents=True)
            expired.write_bytes(b"expired")
            old_time = time.time() - 2 * assets.RETENTION_SECONDS
            os.utime(expired, (old_time, old_time))
            assets.main("fixture-app", "fixture:candidate", folder)
            self.assertEqual(commands[0][:3], ["docker", "exec", "fixture-app"])
            self.assertIn("fixture:candidate", commands[1])
            for key in (OLD_CHUNK, LOCALE, *APP_CHUNKS, *MEDIA):
                self.assertTrue((root / key).is_file(), key)
            self.assertEqual((root.parent.parent / "releases" / NEW_RELEASE /
                              "_next/static" / NEW_CHUNK).read_bytes(), b"new")
            self.assertFalse(expired.exists())
            self.assertFalse((root / "chunks/secret-deadbeef.js").exists())
            self.assertFalse((Path(folder) / "ha-public" / "escape-deadbeef.js").exists())
            self.assertEqual(len([p for p in root.rglob("*") if p.is_file()
                                  and p.suffix not in assets.SIDECARS]), 2 + len(APP_CHUNKS + MEDIA))
        config = (HERE.parent / "ha/edge-lb/routing/ingress.caddy").read_text()
        matcher = re.search(r"path_regexp (\^/_next/static/[^\n]+)", config).group(1)
        for name in [OLD_CHUNK, NEW_CHUNK, LOCALE, "css/96fc339f.css", *APP_CHUNKS, *MEDIA, *rejected]:
            accepted = name not in rejected
            self.assertEqual(assets.is_asset(name), accepted, name)
            # Caddy cleans ".." segments before matching, so only the staging side
            # needs the traversal guard; every other name must agree exactly.
            if ".." not in name.split("/"):
                self.assertEqual(bool(re.fullmatch(matcher, "/_next/static/" + name)), accepted, name)

    def test_stable_asset_urls_share_one_cache_across_releases(self):
        """Images without a deployment ID (no ?dpl=) stage both builds into _next/static."""
        raw_env = b'value:"__VIBE_RUNTIME_ENV_NEXT_PUBLIC_APP_URL__"'
        shared = "chunks/framework-0a1b2c3d4e5f6a7b.js"
        env_chunk = "chunks/main-app-1a2b3c4d5e6f7a8b.js"
        new_env_chunk = "chunks/main-app-2b3c4d5e6f7a8b9c.js"
        running = {OLD_CHUNK: b"old", shared: b"shared", env_chunk: b"patched", MEDIA[0]: b"font"}
        image = {NEW_CHUNK: b"new", shared: b"shared", env_chunk: raw_env,
                 new_env_chunk: raw_env, MEDIA[0]: b"font"}

        def staged(command, root, patched=True, authoritative=frozenset(), shared_media=None, dedup_roots=()):
            files = running if command[1] == "exec" else image
            return assets.stage(bundle(files), root, patched, authoritative, shared_media, dedup_roots)

        for running_release in ("", "b" * 40):
            with (self.subTest(running_release=running_release),
                  tempfile.TemporaryDirectory() as folder,
                  patch.object(assets, "stage_release", staged),
                  patch.object(assets, "stage_running_public_images", return_value=0),
                  patch.object(assets, "running_deployment", return_value=running_release),
                  patch.object(assets, "image_deployment", return_value=""),
                  patch.object(assets.subprocess, "check_output", return_value=NEW_RELEASE + "\n")):
                public = Path(folder) / "ha-public"
                root = public / "_next" / "static"
                assets.main("fixture-app", "fixture:candidate", folder)
                # The candidate never gets a release directory of its own.
                self.assertFalse((public / "releases" / NEW_RELEASE).exists())
                self.assertEqual((root / NEW_CHUNK).read_bytes(), b"new")
                self.assertEqual((root / shared).read_bytes(), b"shared")
                self.assertEqual((root / MEDIA[0]).read_bytes(), b"font")
                # Unpatched runtime-env bytes never reach the edge; the edge
                # falls through to the origins until --running publishes them.
                self.assertFalse((root / new_env_chunk).exists())
                if running_release:
                    # A ?dpl= release keeps its exact files for its open tabs.
                    old_root = public / "releases" / running_release / "_next/static"
                    self.assertEqual((old_root / env_chunk).read_bytes(), b"patched")
                    self.assertFalse((root / env_chunk).exists())
                else:
                    # Same name, same pre-patch file: the running copy stays.
                    self.assertEqual((root / OLD_CHUNK).read_bytes(), b"old")
                    self.assertEqual((root / env_chunk).read_bytes(), b"patched")

    def test_candidate_deployment_id_must_match_its_revision(self):
        with (tempfile.TemporaryDirectory() as folder,
              patch.object(assets, "stage_release", return_value={OLD_CHUNK}),
              patch.object(assets, "stage_running_public_images", return_value=0),
              patch.object(assets, "running_deployment", return_value=""),
              patch.object(assets, "image_deployment", return_value="c" * 40),
              patch.object(assets.subprocess, "check_output", return_value=NEW_RELEASE + "\n"),
              self.assertRaises(ValueError)):
            assets.main("fixture-app", "fixture:candidate", folder)

    def test_rollback_prestaging_keeps_chunks_for_open_tabs(self):
        raw = b'value:"__VIBE_RUNTIME_ENV_NEXT_PUBLIC_APP_URL__"'
        patched_env = b'value:"https://example.com"'

        def staged(command, root, patched=True, authoritative=frozenset(), shared_media=None, dedup_roots=()):
            files = {NEW_CHUNK: raw} if command[1] == "run" else {OLD_CHUNK: b"current"}
            return assets.stage(bundle(files), root, patched, authoritative, shared_media, dedup_roots)

        for deployment in ("", NEW_RELEASE):
            with (self.subTest(deployment=deployment),
                  tempfile.TemporaryDirectory() as folder,
                  patch.object(assets, "stage_release", staged),
                  patch.object(assets, "stage_running_public_images", return_value=0),
                  patch.object(assets, "running_deployment", return_value=""),
                  patch.object(assets, "image_deployment", return_value=deployment),
                  patch.object(assets.subprocess, "check_output", return_value=NEW_RELEASE + "\n")):
                root = Path(folder) / "ha-public"
                if deployment:
                    root = root / "releases" / deployment
                root = root / "_next" / "static"
                assets.stage(bundle({NEW_CHUNK: patched_env}), root)
                chunk = root / NEW_CHUNK
                files = [chunk, *(p for p in assets.sidecar_paths(chunk) if p.is_file())]
                recorded = {p: p.read_bytes() for p in files}

                assets.main("fixture-app", "fixture:rollback", folder)

                for path, data in recorded.items():
                    self.assertTrue(path.is_file(), path)
                    self.assertEqual(path.read_bytes(), data)

    def test_runtime_env_sentinels_never_reach_the_edge_unpatched(self):
        raw_env = b'value:"__VIBE_RUNTIME_ENV_NEXT_PUBLIC_APP_URL__"'
        patched_env = b'value:"https://example.com"'
        guard = b'r.startsWith("__VIBE_RUNTIME_ENV_")'
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            # A raw image copy poisoned by an earlier run must not survive.
            (root / "chunks").mkdir()
            (root / NEW_CHUNK).write_bytes(raw_env)
            for sidecar in assets.sidecar_paths(root / NEW_CHUNK):
                sidecar.write_bytes(b"stale")
            names = assets.stage(
                bundle({NEW_CHUNK: raw_env, OLD_CHUNK: guard}), root, patched=False
            )
            self.assertEqual(names, {OLD_CHUNK})
            self.assertFalse((root / NEW_CHUNK).exists())
            self.assertFalse(any(p.exists() for p in assets.sidecar_paths(root / NEW_CHUNK)))
            self.assertEqual((root / OLD_CHUNK).read_bytes(), guard)

            # The running container's patched copy replaces a differing cache entry.
            (root / NEW_CHUNK).write_bytes(raw_env)
            outgoing = assets.stage(bundle({NEW_CHUNK: patched_env}), root)
            self.assertEqual((root / NEW_CHUNK).read_bytes(), patched_env)
            # ...and the raw image of the next release leaves it in place.
            assets.stage(bundle({NEW_CHUNK: raw_env}), root, patched=False,
                         authoritative=frozenset(outgoing))
            self.assertEqual((root / NEW_CHUNK).read_bytes(), patched_env)

    def test_prod_poisoned_env_chunk_is_rejected(self):
        """Replay of the 2026-11-26 outage: the staged raw chunk kept three sentinels."""
        raw = (b'NEXT_PUBLIC_APP_URL:{value:"__VIBE_RUNTIME_ENV_NEXT_PUBLIC_APP_URL__"},'
               b'NEXT_PUBLIC_VIBE_MODE:{value:"__VIBE_RUNTIME_ENV_NEXT_PUBLIC_VIBE_MODE__"}')
        name = "chunks/153721-aa860b19c81fb1fc.js"
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            self.assertEqual(assets.stage(bundle({name: raw}), root, patched=False), set())
            self.assertFalse((root / name).exists())

    def test_running_release_publishes_patched_bytes_without_overwriting_older_page(self):
        old_release = "b" * 40
        with tempfile.TemporaryDirectory() as folder:
            public = Path(folder) / "ha-public"
            previous = public / "releases" / old_release / "_next/static"
            assets.stage(bundle({NEW_CHUNK: b"old-runtime-env"}), previous)
            current = public / "releases" / NEW_RELEASE / "_next/static"
            assets.stage(bundle({NEW_CHUNK: b"raw"}), current, patched=False)

            def staged(command, root, patched=True, authoritative=frozenset(), shared_media=None, dedup_roots=()):
                return assets.stage(bundle({NEW_CHUNK: b"new-runtime-env", MEDIA[0]: b"font"}),
                                    root, patched, authoritative, shared_media, dedup_roots)

            with (patch.object(assets, "stage_release", staged),
                  patch.object(assets, "stage_running_public_images", return_value=0),
                  patch.object(assets, "running_deployment", return_value=NEW_RELEASE),
                  patch.object(assets, "expire_releases", wraps=assets.expire_releases) as expire):
                assets.main("fixture-app", "--running", folder)
            self.assertEqual(expire.call_args.args[2], {NEW_RELEASE})
            self.assertEqual((current / NEW_CHUNK).read_bytes(), b"new-runtime-env")
            self.assertEqual((previous / NEW_CHUNK).read_bytes(), b"old-runtime-env")
            self.assertEqual((public / "_next/static" / MEDIA[0]).read_bytes(), b"font")

    def test_compressible_assets_get_atomic_precompressed_sidecars(self):
        """Caddy serves .zst/.gz sidecars with a Content-Length (prod 12-18: cut
        chunked transfers of on-the-fly encoded chunks were cached as complete)."""
        import gzip
        import shutil
        import subprocess
        css = "css/96fc339f0a1b2c3d.css"
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder) / "static"
            assets.stage(bundle({NEW_CHUNK: b"one" * 100, css: b"body{}" * 50, MEDIA[0]: b"font"}), root)
            chunk = root / NEW_CHUNK
            self.assertEqual(gzip.decompress((root / (NEW_CHUNK + ".gz")).read_bytes()), b"one" * 100)
            if shutil.which("zstd"):
                plain = subprocess.run(["zstd", "-dc", str(root / (NEW_CHUNK + ".zst"))],
                                       capture_output=True, check=True).stdout
                self.assertEqual(plain, b"one" * 100)
                self.assertTrue((root / (css + ".zst")).is_file())
            # Already-compressed formats get no sidecar.
            self.assertFalse((root / (MEDIA[0] + ".gz")).exists())
            self.assertFalse(list(root.rglob(".incoming-*")))
            # Patched bytes replace the file and its sidecars, never leave stale ones.
            assets.stage(bundle({NEW_CHUNK: b"two" * 100}), root)
            self.assertEqual(gzip.decompress((root / (NEW_CHUNK + ".gz")).read_bytes()), b"two" * 100)
            # A file staged before sidecars existed gets them on the next run.
            (root / (css + ".gz")).unlink()
            assets.stage(bundle({css: b"body{}" * 50}), root, patched=False)
            self.assertTrue((root / (css + ".gz")).is_file())
            # Expiry removes an asset together with its sidecars, and orphans.
            old_time = time.time() - 2 * assets.RETENTION_SECONDS
            os.utime(chunk, (old_time, old_time))
            orphan = root / "chunks/gone-0a1b2c3d4e5f.js.gz"
            orphan.write_bytes(b"x")
            assets.expire_assets(root, time.time() - assets.RETENTION_SECONDS)
            self.assertFalse(chunk.exists())
            self.assertFalse((root / (NEW_CHUNK + ".gz")).exists())
            self.assertFalse((root / (NEW_CHUNK + ".zst")).exists())
            self.assertFalse(orphan.exists())
            self.assertTrue((root / (css + ".gz")).is_file())

    def test_backfill_writes_sidecars_for_shared_cache_and_releases(self):
        with tempfile.TemporaryDirectory() as folder:
            public = Path(folder) / "ha-public"
            shared = public / "_next/static" / NEW_CHUNK
            released = public / "releases" / NEW_RELEASE / "_next/static" / OLD_CHUNK
            for file in (shared, released):
                file.parent.mkdir(parents=True)
                file.write_bytes(b"chunk" * 40)
            assets.backfill_sidecars(folder)
            for file in (shared, released):
                self.assertTrue(file.with_name(file.name + ".gz").is_file(), file)

    def test_unrecognized_release_fails_preflight(self):
        with tempfile.TemporaryDirectory() as folder, self.assertRaises(ValueError):
            assets.stage(bundle({"server/private.js": b"fixture"}), Path(folder))

    def test_running_public_images_keep_only_allowlisted_paths_and_replace_changed_bytes(self):
        badge = "images/badges/example-light.svg"
        icon = "images/site-icon-white.png"
        provider = "images/providers/example.ai.png"
        favicon_svg = "favicon.svg"
        favicon_ico = "favicon.ico"
        expired = "images/badges/older-dark.png"
        rejected = [
            "images/badges/../escape.svg",
            "images/badges/private.html",
            "images/badges/deeper/private.png",
            "images/home-drafts/draft.png",
            "images/other/private.svg",
            "images/a..b.png",
            "robots.txt",
        ]
        with tempfile.TemporaryDirectory() as folder:
            public = Path(folder)
            assets.stage_public_images(
                bundle({badge: b"previous", icon: b"old-icon", expired: b"expired"}),
                public,
            )
            old = time.time() - 2 * assets.RETENTION_SECONDS
            os.utime(public / expired, (old, old))
            copied = assets.stage_public_images(
                bundle({
                    badge: b"current",
                    icon: b"new-icon",
                    provider: b"provider-logo",
                    favicon_svg: b"<svg/>",
                    favicon_ico: b"ico",
                    **dict.fromkeys(rejected, b"private"),
                }),
                public,
            )
            self.assertEqual(copied, 5)
            self.assertEqual(sorted(public.rglob("*.svg")), sorted([public / badge, public / favicon_svg]))
            self.assertEqual((public / badge).read_bytes(), b"current")
            self.assertEqual((public / icon).read_bytes(), b"new-icon")
            self.assertEqual((public / provider).read_bytes(), b"provider-logo")
            self.assertEqual((public / favicon_ico).read_bytes(), b"ico")
            self.assertFalse((public / "robots.txt").exists())
            self.assertFalse((public / expired).exists())
            config = (HERE.parent / "ha/edge-lb/routing/ingress.caddy").read_text()
            matcher = re.search(r"path_regexp (\^/\(\?:images/[^\n]+)", config).group(1)
            for name in (badge, icon, provider, favicon_svg, favicon_ico, "logo.png", "og-image.jpg", expired, *rejected):
                self.assertEqual(
                    bool(assets.PUBLIC_IMAGE.fullmatch(name)),
                    bool(re.fullmatch(matcher, "/" + name)),
                    name,
                )

    def test_release_retention_keeps_ten_newest_recent_and_protected(self):
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            releases = root / "releases"
            releases.mkdir()
            now = time.time()
            names = [f"{index:040x}" for index in range(15)]
            for index, name in enumerate(names):
                static = releases / name / "_next" / "static"
                assets.stage(bundle({NEW_CHUNK: b"asset"}), static)
                mtime = now - (index + 1) * 86400
                os.utime(releases / name, (mtime, mtime))
            outside = root / "outside"
            outside.mkdir()
            (outside / "keep").touch()
            (releases / ("f" * 40)).symlink_to(outside, target_is_directory=True)
            (releases / "unmanaged").mkdir()
            for index, name in enumerate(names[:11]):
                os.utime(releases / name, (now - index, now - index))
            # A restored tab requested an exact-release chunk at this age
            # during a period with more than ten staged releases.
            previous_release_at = now - (3 * 86400 + 4 * 3600)
            os.utime(releases / names[11], (previous_release_at, previous_release_at))
            assets.expire_releases(releases, now, {names[13]})
            kept = set(names[:12] + [names[13]]) | {"unmanaged", "f" * 40}
            self.assertEqual({entry.name for entry in releases.iterdir()}, kept)
            self.assertTrue((outside / "keep").is_file())
            for name in kept & set(names):
                self.assertTrue((releases / name / "_next" / "static" / NEW_CHUNK).is_file())
            assets.expire_releases(releases, now + 8 * 86400, {names[13]})
            self.assertFalse((releases / names[10]).exists())
            self.assertFalse((releases / names[11]).exists())
            self.assertTrue((releases / names[13]).is_dir())

    def test_stage_hardlinks_identical_assets_and_sidecars_from_prior_release(self):
        rel_a = "1" * 40
        rel_b = "2" * 40
        with tempfile.TemporaryDirectory() as folder:
            public = Path(folder) / "ha-public"
            root_a = public / "releases" / rel_a / "_next" / "static"
            root_b = public / "releases" / rel_b / "_next" / "static"
            assets.stage(bundle({OLD_CHUNK: b"same" * 50, NEW_CHUNK: b"v1" * 50}), root_a)
            assets.stage(
                bundle({OLD_CHUNK: b"same" * 50, NEW_CHUNK: b"v2" * 50}),
                root_b,
                dedup_roots=[root_a],
            )
            # Identical asset + its .gz sidecar share inodes across releases.
            self.assertEqual(
                (root_a / OLD_CHUNK).stat().st_ino,
                (root_b / OLD_CHUNK).stat().st_ino,
            )
            self.assertEqual(
                (root_a / (OLD_CHUNK + ".gz")).stat().st_ino,
                (root_b / (OLD_CHUNK + ".gz")).stat().st_ino,
            )
            # Differing bytes stay on distinct inodes.
            self.assertNotEqual(
                (root_a / NEW_CHUNK).stat().st_ino,
                (root_b / NEW_CHUNK).stat().st_ino,
            )
            self.assertEqual((root_a / NEW_CHUNK).read_bytes(), b"v1" * 50)
            self.assertEqual((root_b / NEW_CHUNK).read_bytes(), b"v2" * 50)
            # Replacing a hardlinked file in rel_b must not mutate rel_a.
            assets.stage(bundle({OLD_CHUNK: b"patched" * 50}), root_b)
            self.assertEqual((root_a / OLD_CHUNK).read_bytes(), b"same" * 50)
            self.assertEqual((root_b / OLD_CHUNK).read_bytes(), b"patched" * 50)

    def test_dedup_releases_hardlinks_existing_duplicates_and_is_idempotent(self):
        rel_a = "3" * 40
        rel_b = "4" * 40
        with tempfile.TemporaryDirectory() as folder:
            public = Path(folder) / "ha-public"
            root_a = public / "releases" / rel_a / "_next" / "static"
            root_b = public / "releases" / rel_b / "_next" / "static"
            assets.stage(bundle({OLD_CHUNK: b"shared" * 50, NEW_CHUNK: b"alpha" * 50}), root_a)
            assets.stage(bundle({OLD_CHUNK: b"shared" * 50, NEW_CHUNK: b"beta" * 50}), root_b)
            self.assertNotEqual(
                (root_a / OLD_CHUNK).stat().st_ino,
                (root_b / OLD_CHUNK).stat().st_ino,
            )
            linked, freed = assets.dedup_releases(folder)
            self.assertEqual(linked, 1)
            self.assertGreater(freed, 0)
            self.assertEqual(
                (root_a / OLD_CHUNK).stat().st_ino,
                (root_b / OLD_CHUNK).stat().st_ino,
            )
            self.assertEqual(
                (root_a / (OLD_CHUNK + ".gz")).stat().st_ino,
                (root_b / (OLD_CHUNK + ".gz")).stat().st_ino,
            )
            self.assertNotEqual(
                (root_a / NEW_CHUNK).stat().st_ino,
                (root_b / NEW_CHUNK).stat().st_ino,
            )
            # Second pass is a no-op.
            linked2, freed2 = assets.dedup_releases(folder)
            self.assertEqual((linked2, freed2), (0, 0))


if __name__ == "__main__":
    unittest.main()
