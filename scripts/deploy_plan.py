"""Plan an FTPS update from the content of the previous and current builds."""

import fnmatch
import hashlib
import json
import re
import shutil
import sys
import zipfile
from pathlib import Path, PurePosixPath


STATE_NAME = '.stefistroika-deploy.json'
CHECK_FILES = ('index.html', '.htaccess', 'api/lead.php', 'sitemap-index.xml', 'sitemap-0.xml')


def managed(path):
    parts = path.split('/')
    if any(part in ('', '.', '..') for part in parts) or not re.fullmatch(r'[a-zA-Z0-9_./-]+', path):
        raise ValueError(f'Unsupported deployment path: {path!r}')
    name = parts[-1]
    return (
        parts[0] != '.well-known'
        and name not in (STATE_NAME, 'lead.config.php')
        and not fnmatch.fnmatchcase(name, 'google*.html')
        and not fnmatch.fnmatchcase(name, 'yandex*.html')
    )


def digest(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def build_files(directory):
    return {
        path.relative_to(directory).as_posix(): digest(path)
        for path in directory.rglob('*')
        if path.is_file() and managed(path.relative_to(directory).as_posix())
    }


def archive_files(archive):
    with zipfile.ZipFile(archive) as source:
        return {
            name.removeprefix('dist/'): hashlib.sha256(source.read(name)).hexdigest()
            for name in source.namelist()
            if name.startswith('dist/') and not name.endswith('/') and managed(name.removeprefix('dist/'))
        }


def validate_files(files):
    if not isinstance(files, dict) or not all(
        isinstance(path, str) and managed(path)
        and isinstance(value, str) and re.fullmatch(r'[a-f0-9]{64}', value)
        for path, value in files.items()
    ):
        raise ValueError('Invalid deployment file list')
    return files


def read_state(path):
    state = json.loads(path.read_text(encoding='utf-8'))
    if state['version'] != 1:
        raise ValueError('Unsupported deployment state version')
    files = validate_files(state['files'])
    pending = validate_files(state['pending']) if 'pending' in state else None
    return files, pending


def write_state(path, files, pending=None):
    state = {'version': 1, 'files': files}
    if pending is not None:
        state['pending'] = pending
    path.write_text(json.dumps(state, sort_keys=True, separators=(',', ':')) + '\n', encoding='utf-8')


def matches_server(files, scratch):
    return all(files.get(path) == digest(scratch / 'remote' / path) for path in CHECK_FILES)


def changes(current, previous, pending=None, force_upload=False):
    known = previous | (pending or {})
    # A previous interrupted deployment may have changed any file in its plan.
    # A full upload also repairs server changes detected outside of the workflow.
    upload = sorted(path for path, value in current.items()
                    if pending is not None or force_upload or previous.get(path) != value)
    remove = sorted(known.keys() - current.keys())
    return known, upload, remove


def parent_directories(paths):
    return {
        str(parent)
        for path in paths
        for parent in PurePosixPath(path).parents
        if str(parent) != '.'
    }


def plan(directory, scratch):
    current = build_files(directory)
    previous_state = scratch / 'remote-state.json'
    previous_archive = scratch / 'previous-artifact' / 'stefistroika-update.zip'

    previous = {}
    pending = None
    if previous_state.is_file():
        previous, pending = read_state(previous_state)
    elif previous_archive.is_file():
        candidate = archive_files(previous_archive)
        if matches_server(candidate, scratch):
            previous = candidate
            print('Using previous successful build as deployment baseline.')
    force_upload = bool(previous) and not matches_server(previous, scratch)
    if pending is not None or force_upload:
        print('Previous deployment was interrupted or website files changed outside CI. Resynchronizing.')

    known, upload, remove = changes(current, previous, pending, force_upload)
    write_state(scratch / 'pending-state.json', known, current)
    write_state(scratch / 'final-state.json', current)

    for path in upload:
        stage = 'assets' if path.startswith('_astro/') else 'pages'
        target = scratch / stage / path
        target.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(directory / path, target)

    # Delete only files previously managed by this deployment. Remove empty
    # obsolete directories without touching any manually managed contents.
    obsolete_dirs = parent_directories(remove) - parent_directories(current)
    delete_commands = [f'rm -f /{path}' for path in remove]
    delete_commands += [
        f'rmdir /{path} || echo Keeping directory /{path}'
        for path in sorted(obsolete_dirs, key=lambda value: (-value.count('/'), value))
    ]
    if delete_commands:
        (scratch / 'delete.lftp').write_text('\n'.join([*delete_commands, 'bye', '']), encoding='utf-8')

    upload_bytes = sum((directory / path).stat().st_size for path in upload)
    print(f'Deployment plan: {len(upload)} file(s) to upload ({upload_bytes:,} bytes), '
          f'{len(current) - len(upload)} unchanged, {len(remove)} obsolete.')


if __name__ == '__main__':
    plan(Path(sys.argv[1]), Path(sys.argv[2]))
