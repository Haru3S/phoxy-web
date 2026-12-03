"""Isolated Wiki tests. All Git remotes are disposable local directories."""

import importlib.util
import os
from pathlib import Path
import subprocess
import tempfile
import unittest
from unittest.mock import patch

SPEC = importlib.util.spec_from_file_location('wiki_sync', Path(__file__).resolve().parents[1] / '.github/scripts/wiki_sync.py')
sync = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(sync)


def pages(extra=False):
    result = {
        'Home.md': b'# Home\n\n[Guide](Guide)\n',
        '_Sidebar.md': b'[Home](Home)\n[Guide](Guide)\n',
        'Guide.md': b'# Guide\n\n[Home](Home)\n',
    }
    if extra:
        result['Extra.md'] = b'# Extra\n'
        result['Home.md'] += b'\n[Extra](Extra)\n'
        result['_Sidebar.md'] += b'\n[Extra](Extra)\n'
    return result


class ValidationTests(unittest.TestCase):
    def test_current_repository(self):
        self.assertGreater(sync.validate(sync.working_pages(Path(__file__).resolve().parents[1])), 2)

    def test_headings_references_wikilinks_and_fenced_examples(self):
        data = pages()
        data['Guide.md'] += b'\n## Details\n[here](#details)\n[ref][home]\n[home]: Home\n[[Home]]\n```md\n[missing](Missing)\n```\n'
        self.assertEqual(sync.validate(data), 3)

    def test_broken_links_anchors_and_reference_definitions(self):
        for content in [b'[bad](Missing)', b'[bad](Guide#missing)', b'[bad][unknown]']:
            with self.subTest(content=content), self.assertRaises(sync.SyncError):
                data = pages()
                data['Guide.md'] += b'\n' + content
                sync.validate(data)

    def test_unsafe_targets_and_files(self):
        for target in ['../reports/file.md', '/Guide', 'file:///private', '//host/page', 'Guide?draft=true']:
            with self.subTest(target=target), self.assertRaises(sync.SyncError):
                data = pages()
                data['Guide.md'] += f'\n[bad]({target})'.encode()
                sync.validate(data)
        for name in ['.env', 'reports/file.md', 'HOME.md', 'script.sh']:
            with self.subTest(name=name), self.assertRaises(sync.SyncError):
                sync.validate({**pages(), name: b'data'})

    def test_empty_partial_unclosed_and_conflicted_sources(self):
        for data in [{}, {**pages(), 'Home.md': b''}, {**pages(), 'Guide.md': b'```md\n'},
                     {**pages(), 'Guide.md': b'<<<<<<< HEAD\n'}, {'Home.md': b'# Home'}]:
            with self.subTest(data=data), self.assertRaises(sync.SyncError):
                sync.validate(data)

    def test_sidebar_and_home_reachability(self):
        for name in ['Home.md', '_Sidebar.md']:
            with self.subTest(name=name), self.assertRaises(sync.SyncError):
                data = pages(extra=True)
                data[name] = data[name].replace(b'[Extra](Extra)', b'')
                sync.validate(data)


class GitTests(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory(prefix='wiki-test-')
        self.addCleanup(self.temp.cleanup)
        self.root = Path(self.temp.name)
        self.source = self.root / 'source'
        self.wiki = self.root / 'wiki'
        self.env = {**os.environ, 'GIT_AUTHOR_NAME': 'Wiki Test', 'GIT_AUTHOR_EMAIL': 'wiki-test@example.invalid',
                    'GIT_COMMITTER_NAME': 'Wiki Test', 'GIT_COMMITTER_EMAIL': 'wiki-test@example.invalid',
                    'GIT_CONFIG_COUNT': '1', 'GIT_CONFIG_KEY_0': 'core.autocrlf', 'GIT_CONFIG_VALUE_0': 'false'}
        self.repository = 'Example/site'
        for repo in [self.source, self.wiki]:
            repo.mkdir()
            self.g(repo, 'init', '-b', 'master')
        self.write_source(pages())
        self.commit(self.source, 'docs: seed source')
        (self.wiki / 'Home.md').write_bytes(b'# Seed Wiki\n')
        self.baseline = self.commit(self.wiki, 'docs: initialize wiki')

    def g(self, repo, *args):
        return sync.git(repo, *args, env=self.env)

    def commit(self, repo, message):
        self.g(repo, 'add', '--all')
        self.g(repo, 'commit', '-m', message)
        return self.g(repo, 'rev-parse', 'HEAD').decode().strip()

    def write_source(self, data):
        directory = self.source / 'docs/Wiki'
        directory.mkdir(parents=True, exist_ok=True)
        for existing in directory.iterdir():
            existing.unlink()
        for name, content in data.items():
            (directory / name).write_bytes(content.rstrip() + b'\n')

    def prepare(self, baseline=''):
        return sync.prepare_sync(self.source, self.wiki, self.repository, baseline, self.env)

    def publish_prepared(self):
        sha = self.g(self.source, 'rev-parse', 'HEAD').decode().strip()
        return self.commit(self.wiki, sync.sync_message(self.repository, sha))

    def test_first_adoption_requires_exact_approval(self):
        for baseline in ['', '0' * 40, 'HEAD']:
            with self.subTest(baseline=baseline), self.assertRaises(sync.SyncError):
                self.prepare(baseline)
        self.assertEqual(self.prepare(self.baseline), (self.baseline, True))
        self.assertEqual((self.wiki / 'Home.md').read_bytes(), pages()['Home.md'])
        self.assertTrue((self.wiki / '_Sidebar.md').exists())

    def test_add_modify_rename_delete_and_no_change(self):
        self.prepare(self.baseline)
        old = self.publish_prepared()
        self.assertEqual(self.prepare(), (old, False))
        self.assertEqual(self.g(self.wiki, 'status', '--porcelain'), b'')
        data = pages(extra=True)
        self.write_source(data)
        self.commit(self.source, 'docs: add page')
        self.assertTrue(self.prepare()[1])
        self.publish_prepared()
        self.assertTrue((self.wiki / 'Extra.md').exists())
        data['Renamed.md'] = data.pop('Guide.md') + b'\nUpdated content\n'
        for name in ['Home.md', '_Sidebar.md']:
            data[name] = data[name].replace(b'(Guide)', b'(Renamed)').replace(b'[Extra](Extra)', b'')
        del data['Extra.md']
        self.write_source(data)
        self.commit(self.source, 'docs: rename and delete pages')
        self.assertTrue(self.prepare()[1])
        self.publish_prepared()
        self.assertFalse((self.wiki / 'Guide.md').exists())
        self.assertFalse((self.wiki / 'Extra.md').exists())
        self.assertIn(b'Updated content', (self.wiki / 'Renamed.md').read_bytes())
        self.assertFalse(self.prepare()[1])

    def test_unrelated_source_files_never_copied(self):
        (self.source / '.env').write_bytes(b'SYNTHETIC=example')
        (self.source / 'docs/reports').mkdir()
        (self.source / 'docs/reports/report.md').write_bytes(b'local report')
        self.commit(self.source, 'chore: add fixture files')
        self.prepare(self.baseline)
        self.assertEqual(set(p.name for p in self.wiki.iterdir()) - {'.git'}, set(pages()))

    def test_independent_remote_edit_stops_before_mutation(self):
        self.prepare(self.baseline)
        self.publish_prepared()
        (self.wiki / 'Guide.md').write_bytes(b'# Remote edit\n')
        before = self.commit(self.wiki, 'docs: edit through wiki interface')
        with self.assertRaisesRegex(sync.SyncError, 'Independent'):
            self.prepare()
        self.assertEqual(self.g(self.wiki, 'rev-parse', 'HEAD').decode().strip(), before)
        self.assertEqual((self.wiki / 'Guide.md').read_bytes(), b'# Remote edit\n')

    def test_forged_provenance_and_unrelated_wiki_files_fail(self):
        self.prepare(self.baseline)
        self.publish_prepared()
        (self.wiki / 'Guide.md').write_bytes(b'# Different\n')
        self.publish_prepared()
        with self.assertRaisesRegex(sync.SyncError, 'conflicts'):
            self.prepare()
        (self.wiki / 'asset.png').write_bytes(b'not markdown')
        before = self.commit(self.wiki, 'docs: add asset')
        with self.assertRaisesRegex(sync.SyncError, 'non-Markdown'):
            self.prepare(before)
        self.assertTrue((self.wiki / 'asset.png').exists())

    def test_dirty_or_uncommitted_source_fails(self):
        (self.source / 'docs/Wiki/Guide.md').write_bytes(b'# Changed\n')
        with self.assertRaisesRegex(sync.SyncError, 'committed HEAD'):
            self.prepare(self.baseline)

    def test_nested_source_is_rejected(self):
        (self.source / 'docs/Wiki/reports').mkdir()
        with self.assertRaises(sync.SyncError):
            self.prepare(self.baseline)

    def test_symlinks_are_rejected(self):
        target = self.source / 'docs/Wiki/Guide.md'
        target.unlink()
        try:
            target.symlink_to(self.source / 'docs/Wiki/Home.md')
        except OSError:
            self.skipTest('Host does not permit creating symlinks; runs on Linux CI.')
        with self.assertRaises(sync.SyncError):
            self.prepare(self.baseline)

    def test_publisher_local_remote_and_racing_writer(self):
        remote = self.root / 'remote.git'
        self.g(self.root, 'clone', '--bare', str(self.wiki), str(remote))
        original_git = sync.git
        race = None

        def local_git(repo, *args, env=None):
            nonlocal race
            if args[0] == 'clone':
                self.assertEqual(args[-2], 'https://github.com/Example/site.wiki.git')
                self.assertNotIn('synthetic-token', ' '.join(args))
                args = ('clone', '--single-branch', str(remote), args[-1])
            if args[0] == 'push' and race:
                race = None  # Do not recursively inject another writer's push.
                (self.wiki / 'Home.md').write_bytes(b'# Racing remote writer\n')
                new = self.commit(self.wiki, 'docs: concurrent remote edit')
                self.g(self.wiki, 'push', str(remote), 'HEAD:master')
                race = new
            return original_git(repo, *args, env=env)

        environment = {**self.env, 'WIKI_SYNC_TOKEN': 'synthetic-token', 'GITHUB_REPOSITORY': self.repository,
                       'GITHUB_REF': 'refs/heads/main', 'WIKI_BASELINE_SHA': self.baseline}
        with patch.dict(os.environ, environment, clear=True), patch.object(sync, 'git', side_effect=local_git):
            sync.publish(self.source)
            first = self.g(remote, 'rev-parse', 'master')
            sync.publish(self.source)
            self.assertEqual(self.g(remote, 'rev-parse', 'master'), first)
            # Bring the local writer forward without rewriting it.
            self.g(self.wiki, 'fetch', str(remote), 'master')
            self.g(self.wiki, 'merge', '--ff-only', 'FETCH_HEAD')
            data = pages()
            data['Guide.md'] += b'\nnew source content\n'
            self.write_source(data)
            self.commit(self.source, 'docs: update guide')
            race = 'pending'
            with self.assertRaisesRegex(sync.SyncError, 'push failed'):
                sync.publish(self.source)
            self.assertEqual(self.g(remote, 'rev-parse', 'master').decode().strip(), race)

    def test_missing_secret_or_wrong_ref_does_not_clone(self):
        with patch.dict(os.environ, {'WIKI_SYNC_TOKEN': ''}), patch.object(sync, 'git') as mocked:
            with self.assertRaisesRegex(sync.SyncError, 'WIKI_SYNC_TOKEN'):
                sync.publish(self.source)
            mocked.assert_not_called()
        with patch.dict(os.environ, {'WIKI_SYNC_TOKEN': 'synthetic', 'GITHUB_REPOSITORY': self.repository,
                                    'GITHUB_REF': 'refs/heads/feature'}), patch.object(sync, 'git') as mocked:
            with self.assertRaisesRegex(sync.SyncError, 'main'):
                sync.publish(self.source)
            mocked.assert_not_called()


if __name__ == '__main__':
    unittest.main()
