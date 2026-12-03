"""Validate and publish a flat Markdown Wiki; Python standard library only.

Publication is explicit. Tests exercise prepare_sync against disposable local Git
repositories, never the network or credentials. No Git configuration is written.
"""

import argparse
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import unicodedata
from urllib.parse import unquote, urlsplit


class SyncError(Exception):
    pass


def git(repo, *args, env=None):
    result = subprocess.run(
        ['git', '-C', str(repo), *args], capture_output=True, env=env,
        timeout=120,
    )
    if result.returncode:
        # Never echo credential helpers, provider errors, or file contents.
        raise SyncError(f'Git {args[0]} failed; inspect permissions, history, and remote state.')
    return result.stdout


PAGE = re.compile(r'(?:[A-Za-z0-9][A-Za-z0-9_-]*|_Sidebar|_Footer)\.md\Z')
SHA = re.compile(r'[0-9a-f]{40}\Z')


def strip_fences(text):
    output, fence = [], None
    for line in text.splitlines():
        match = re.match(r'^\s{0,3}(`{3,}|~{3,})(.*)$', line)
        if match:
            token, suffix = match.groups()
            if fence is None:
                fence = token
            elif token[0] == fence[0] and len(token) >= len(fence) and not suffix.strip():
                fence = None
            continue
        if fence is None:
            output.append(line)
    if fence:
        raise SyncError('Unclosed Markdown code fence.')
    return '\n'.join(output)


def anchors(text):
    found, counts = set(), {}
    for line in text.splitlines():
        match = re.match(r'^ {0,3}#{1,6}\s+(.+?)(?:\s+#+)?$', line)
        if not match:
            continue
        title = re.sub(r'<[^>]*>', '', match[1]).lower().replace('`', '')
        slug = ''.join(c for c in title if c in '-_ ' or unicodedata.category(c)[0] in 'LN')
        slug = slug.replace(' ', '-')
        count = counts.get(slug, 0)
        counts[slug] = count + 1
        found.add(f'{slug}-{count}' if count else slug)
    return found


def validate(pages):
    if not {'Home.md', '_Sidebar.md'} <= pages.keys():
        raise SyncError('Home.md and _Sidebar.md are required; refusing empty/partial publication.')
    folded = set()
    texts = {}
    for name, data in pages.items():
        if not PAGE.fullmatch(name) or name.casefold() in folded:
            raise SyncError('Only uniquely named root Markdown pages are allowed.')
        folded.add(name.casefold())
        try:
            text = data.decode('utf-8')
        except UnicodeDecodeError as error:
            raise SyncError(f'{name}: expected UTF-8.') from error
        if not text.strip():
            raise SyncError(f'{name}: empty page.')
        if re.search(r'^(?:<{7}|={7}|>{7})(?: |$)', text, re.M):
            raise SyncError(f'{name}: unresolved merge marker.')
        texts[name] = strip_fences(text)
    headings = {name: anchors(text) for name, text in texts.items()}
    links = {name: set() for name in pages}
    for name, text in texts.items():
        # Code samples do not contain navigable links. Link labels may use code.
        text = re.sub(r'`+[^`\n]*`+', '', text)
        definitions = dict(re.findall(r'^\s*\[([^\]]+)\]:\s*(\S+)', text, re.M))
        definitions = {key.casefold(): value for key, value in definitions.items()}
        targets = re.findall(r'!?\[[^\]\n]*\]\(\s*(<[^>]+>|[^\s)]+)(?:\s+"[^"]*")?\s*\)', text)
        for label, ref in re.findall(r'\[([^\]\n]+)\]\[([^\]\n]*)\]', text):
            key = (ref or label).casefold()
            if key not in definitions:
                raise SyncError(f'{name}: undefined link reference {key}.')
            targets.append(definitions[key])
        # Resolve all definitions too, including shortcut references.
        targets.extend(definitions.values())
        targets.extend(value.split('|')[-1] for value in re.findall(r'\[\[([^\]]+)\]\]', text))
        for target in targets:
            target = target.strip('<>')
            if target.startswith('//'):
                raise SyncError(f'{name}: protocol-relative link is not allowed.')
            parsed = urlsplit(target)
            if parsed.scheme:
                if parsed.scheme.lower() not in {'https', 'http', 'mailto'}:
                    raise SyncError(f'{name}: unsupported link scheme.')
                continue
            page = unquote(parsed.path)
            if parsed.query or '/' in page or '\\' in page:
                raise SyncError(f'{name}: use a Wiki page name, not a filesystem path.')
            page = (page if page.endswith('.md') else page + '.md') if page else name
            if page not in pages:
                raise SyncError(f'{name}: missing internal page {page}.')
            if parsed.fragment and unquote(parsed.fragment) not in headings[page]:
                raise SyncError(f'{name}: missing heading in {page}.')
            links[name].add(page)
    content = set(pages) - {'_Sidebar.md', '_Footer.md'}
    if not content <= links['_Sidebar.md']:
        raise SyncError('Sidebar must link every content page, including Home.')
    reachable, pending = set(), ['Home.md']
    while pending:
        page = pending.pop()
        if page not in reachable:
            reachable.add(page)
            pending.extend(links[page] - reachable)
    if not content <= reachable:
        raise SyncError('Every content page must be reachable from Home.')
    return len(pages)


def working_pages(source):
    directory = source / 'docs' / 'Wiki'
    if directory.is_symlink() or not directory.is_dir():
        raise SyncError('docs/Wiki must be a real directory.')
    pages = {}
    for entry in directory.iterdir():
        if entry.is_symlink() or not entry.is_file() or not PAGE.fullmatch(entry.name):
            raise SyncError('docs/Wiki may contain only root Markdown files; exclude reports/assets/env files.')
        pages[entry.name] = entry.read_bytes()
    validate(pages)
    return pages


def snapshot(repo, revision, prefix=''):
    if not SHA.fullmatch(revision):
        raise SyncError('Expected a full 40-character commit SHA.')
    records = git(repo, 'ls-tree', '-r', '-z', revision, '--', prefix or '.').split(b'\0')
    pages = {}
    for record in filter(None, records):
        metadata, raw_name = record.split(b'\t', 1)
        mode, kind, oid = metadata.decode().split()
        name = raw_name.decode('utf-8')
        name = name.removeprefix(prefix)
        if mode != '100644' or kind != 'blob' or not PAGE.fullmatch(name):
            raise SyncError('Snapshot contains non-Markdown, nested, executable, or symbolic-link files.')
        pages[name] = git(repo, 'cat-file', 'blob', oid)
    return pages


def sync_message(repository, source_sha):
    return f'docs(wiki): synchronize {source_sha}\n\nWiki-Repository: {repository}\n'


def prepare_sync(source, wiki, repository, baseline='', env=None):
    """Validate, verify ownership, then stage only approved root page differences.

    Returns (original Wiki HEAD, changed). Does not commit or push.
    """
    pages = working_pages(source)
    source_sha = git(source, 'rev-parse', 'HEAD').decode().strip()
    if pages != snapshot(source, source_sha, 'docs/Wiki/'):
        raise SyncError('Source pages differ from committed HEAD; commit them before publication.')
    if git(wiki, 'status', '--porcelain', '--untracked-files=all', env=env).strip():
        raise SyncError('Wiki checkout must be clean.')
    old_head = git(wiki, 'rev-parse', 'HEAD').decode().strip()
    previous = snapshot(wiki, old_head)
    message = git(wiki, 'show', '-s', '--format=%B', 'HEAD').decode().strip()
    marker = re.fullmatch(r'docs\(wiki\): synchronize ([0-9a-f]{40})\n\nWiki-Repository: (\S+)', message)
    # An exact owner-reviewed SHA is the only adoption/recovery override.
    if baseline and baseline == old_head and SHA.fullmatch(baseline):
        pass
    elif marker and marker[2] == repository:
        git(source, 'merge-base', '--is-ancestor', marker[1], source_sha)
        if previous != snapshot(source, marker[1], 'docs/Wiki/'):
            raise SyncError('Remote Wiki conflicts with its recorded source snapshot; reconcile in main.')
    else:
        raise SyncError('Independent Wiki commit detected. Review it and set WIKI_BASELINE_SHA explicitly.')
    # Do not update provenance on identical content: reruns must create no commit.
    if previous == pages:
        return old_head, False
    for name in previous.keys() - pages.keys():
        (wiki / name).unlink()
    for name, data in pages.items():
        (wiki / name).write_bytes(data)
    git(wiki, 'add', '--all', '--', *sorted(previous.keys() | pages.keys()), env=env)
    git(wiki, 'diff', '--cached', '--check', env=env)
    return old_head, True


def publish(source):
    token = os.environ.get('WIKI_SYNC_TOKEN', '')
    repository = os.environ.get('GITHUB_REPOSITORY', '')
    if not token:
        raise SyncError('Set the WIKI_SYNC_TOKEN Actions secret; GITHUB_TOKEN is not used for Wiki writes.')
    if not re.fullmatch(r'[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+', repository):
        raise SyncError('Invalid GITHUB_REPOSITORY.')
    if os.environ.get('GITHUB_REF') != 'refs/heads/main':
        raise SyncError('Publication is restricted to main.')
    # URL never contains credentials. The helper itself contains only env lookups.
    with tempfile.TemporaryDirectory(prefix='wiki-sync-') as temporary:
        root = Path(temporary)
        helper = root / 'askpass.sh'
        helper.write_text('#!/bin/sh\ncase "$1" in\n*Username*) printf "%s\\n" x-access-token ;;\n*Password*) printf "%s\\n" "$WIKI_SYNC_TOKEN" ;;\nesac\n', encoding='utf-8')
        helper.chmod(0o700)
        env = {**os.environ, 'GIT_ASKPASS': str(helper), 'GIT_TERMINAL_PROMPT': '0',
               'GIT_CONFIG_COUNT': '2', 'GIT_CONFIG_KEY_0': 'credential.helper', 'GIT_CONFIG_VALUE_0': '',
               'GIT_CONFIG_KEY_1': 'core.autocrlf', 'GIT_CONFIG_VALUE_1': 'false'}
        git(root, 'clone', '--single-branch', '--', f'https://github.com/{repository}.wiki.git', str(root / 'wiki'), env=env)
        wiki = root / 'wiki'
        old_head, changed = prepare_sync(source, wiki, repository, os.environ.get('WIKI_BASELINE_SHA', ''), env)
        branch = git(wiki, 'symbolic-ref', '--short', 'HEAD', env=env).decode().strip()
        remote = git(wiki, 'ls-remote', 'origin', f'refs/heads/{branch}', env=env).decode().split()
        if not remote or remote[0] != old_head:
            raise SyncError('Wiki advanced during synchronization; no push attempted. Review and rerun.')
        if not changed:
            print('Wiki already matches docs/Wiki; no commit or push.')
            return
        source_sha = git(source, 'rev-parse', 'HEAD').decode().strip()
        git(wiki, 'commit', '-m', sync_message(repository, source_sha), env=env)
        # Ordinary fast-forward push rejects a writer racing after ls-remote.
        git(wiki, 'push', 'origin', f'HEAD:refs/heads/{branch}', env=env)
        print(f'Synchronized Wiki from source {source_sha}.')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('command', choices=['validate', 'publish'])
    args = parser.parse_args()
    source = Path(__file__).resolve().parents[2]
    try:
        count = len(working_pages(source))
        if args.command == 'validate':
            print(f'Validated {count} Wiki Markdown files and internal navigation.')
        else:
            publish(source)
    except (SyncError, OSError, subprocess.TimeoutExpired) as error:
        print(f'Wiki synchronization failed: {error}', file=sys.stderr)
        return 1
    return 0


if __name__ == '__main__':
    sys.exit(main())
