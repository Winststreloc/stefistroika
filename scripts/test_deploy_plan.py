import os
import tempfile
import unittest
import zipfile
from pathlib import Path

from deploy_plan import CHECK_FILES, build_files, plan, read_state, write_state


class DeployPlanTest(unittest.TestCase):
    def setUp(self):
        temporary = tempfile.TemporaryDirectory()
        self.addCleanup(temporary.cleanup)
        self.root = Path(temporary.name)
        self.dist = self.root / 'dist'
        self.scratch = self.root / 'scratch'
        self.remote = self.scratch / 'remote'
        for path in CHECK_FILES:
            self.write(self.dist, path, b'original')
            self.write(self.remote, path, b'original')
        self.write(self.dist, '_astro/old.css', b'old asset')
        self.write(self.dist, '_astro/unchanged.webp', b'image')
        self.write(self.dist, 'retired/index.html', b'retired')
        self.previous = build_files(self.dist)

    def write(self, directory, path, contents):
        file = directory / path
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_bytes(contents)

    def change_build(self):
        # Same length, different contents must still upload.
        self.write(self.dist, 'index.html', b'modified')
        os.utime(self.dist / '_astro/unchanged.webp', (1_000_000, 1_000_000))
        (self.dist / '_astro/old.css').unlink()
        (self.dist / 'retired/index.html').unlink()
        self.write(self.dist, '_astro/new.css', b'new asset')
        self.write(self.dist, 'google123.html', b'verification')
        self.write(self.dist, '.well-known/token', b'verification')

    def test_only_content_changes_are_uploaded(self):
        write_state(self.scratch / 'remote-state.json', self.previous)
        self.change_build()
        plan(self.dist, self.scratch)

        self.assertEqual(build_files(self.scratch / 'pages').keys(), {'index.html'})
        self.assertEqual(build_files(self.scratch / 'assets').keys(), {'_astro/new.css'})
        commands = (self.scratch / 'delete.lftp').read_text()
        self.assertIn('rm -f /_astro/old.css', commands)
        self.assertIn('rm -f /retired/index.html', commands)
        self.assertIn('rmdir /retired', commands)
        self.assertNotIn('unchanged.webp', commands)
        self.assertEqual(read_state(self.scratch / 'final-state.json'), (build_files(self.dist), None))

    def test_unchanged_build_skips_transfers(self):
        write_state(self.scratch / 'remote-state.json', self.previous)
        plan(self.dist, self.scratch)

        self.assertFalse((self.scratch / 'pages').exists())
        self.assertFalse((self.scratch / 'assets').exists())
        self.assertFalse((self.scratch / 'delete.lftp').exists())
        self.assertEqual((self.scratch / 'remote-state.json').read_bytes(),
                         (self.scratch / 'final-state.json').read_bytes())

    def test_interrupted_deployment_is_repaired(self):
        pending = self.previous | {'_astro/partial.css': '0' * 64}
        write_state(self.scratch / 'remote-state.json', self.previous, pending)
        self.change_build()
        plan(self.dist, self.scratch)

        uploaded = build_files(self.scratch / 'assets') | build_files(self.scratch / 'pages')
        self.assertEqual(uploaded, build_files(self.dist))
        self.assertIn('rm -f /_astro/partial.css', (self.scratch / 'delete.lftp').read_text())

    def test_previous_successful_archive_is_used_to_bootstrap(self):
        archive = self.scratch / 'previous-artifact' / 'stefistroika-update.zip'
        archive.parent.mkdir(parents=True)
        with zipfile.ZipFile(archive, 'w') as destination:
            for path in self.previous:
                destination.write(self.dist / path, 'dist/' + path)
        self.change_build()
        plan(self.dist, self.scratch)

        self.assertEqual(build_files(self.scratch / 'pages').keys(), {'index.html'})
        self.assertEqual(build_files(self.scratch / 'assets').keys(), {'_astro/new.css'})

    def test_unexpected_remote_change_forces_full_upload(self):
        write_state(self.scratch / 'remote-state.json', self.previous)
        self.write(self.remote, 'index.html', b'manual edit')
        plan(self.dist, self.scratch)

        uploaded = build_files(self.scratch / 'assets') | build_files(self.scratch / 'pages')
        self.assertEqual(uploaded, self.previous)


if __name__ == '__main__':
    unittest.main()
