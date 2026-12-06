"""Build reproducible theme assets from the website's already installed dependencies."""
import json
import pathlib
import shutil
import subprocess

ROOT = pathlib.Path(__file__).resolve().parents[1]
WEB = ROOT.parent
THEMES = ROOT / 'themes'
SHARED = THEMES / 'fox-space-component'
PALETTES = [
    ('fox-space', 'OLED Tangerine', '000000', '141414', '242424', 'FFFFFF', 'FF7800'),
    ('oled', 'OLED', '000000', '141414', '242424', 'FFFFFF', 'FFFFFF'),
    ('neon-dusk', 'Neon Dusk', '17121F', '282036', '3B2D47', 'FFF7F2', 'FF7800'),
    ('volcanic', 'Volcanic', '080808', '181818', '303030', 'E2E2E2', 'FF4930'),
    ('peridotite', 'Peridotite', '10130C', '1C2215', '303B24', 'EDF2DF', 'B4F000'),
    ('obsidian', 'Obsidian', '100C17', '21152E', '342443', 'F2E9FF', 'AC65FF'),
    ('sandstone', 'Sandstone', 'EDE6D7', 'E0D5C1', 'D2C3A8', '302C24', '80502F'),
    ('limestone', 'Limestone', 'F4F1E7', 'E6E3D7', 'D6D5C6', '30372A', '52663A'),
    ('terracotta', 'Terracotta', 'F5E9DF', 'EAD7C9', 'DCC0AD', '402B25', 'A53F29'),
]

def luminance(hex_value):
    rgb = [int(hex_value[i:i+2], 16) / 255 for i in (0, 2, 4)]
    linear = [c / 12.92 if c <= .04045 else ((c + .055) / 1.055) ** 2.4 for c in rgb]
    return sum(c * w for c, w in zip(linear, (.2126, .7152, .0722)))

def build():
    for slug, name, bg, surface, raised, fg, accent in PALETTES:
        folder = THEMES / slug
        (folder / 'common').mkdir(parents=True, exist_ok=True)
        dark = luminance(bg) < .1
        ink = '000000' if luminance(accent) > .179 else 'FFFFFF'
        muted = 'B8B8B8' if dark else '504B43'
        boundary = '858585' if dark else '686258'
        colors = dict(primary=fg, secondary=bg, tertiary=accent, quaternary=accent,
                      header_background=bg, header_primary=fg, highlight=accent,
                      danger='FF9494' if dark else '8A1420', success='9EDC9A' if dark else '1E5023',
                      love='FF92C2' if dark else '9D2057', selected=raised, hover=surface)
        about = {'name': 'Fox Space — ' + name,
                 'component': False, 'theme_version': '1.4.1', 'color_schemes': {name: colors}}
        (folder / 'about.json').write_text(json.dumps(about, indent=2) + '\n', encoding='utf-8')
        tokens = dict(bg=bg, surface=surface, raised=raised, floating=raised, fg=fg,
                      secondary=muted, muted=muted, disabled=muted, boundary=boundary,
                      separator='292929' if dark else 'B8B0A2', strong=muted,
                      accent=accent, **{'accent-ink':ink, 'accent-secondary':'FF92C2' if dark else '9D2057',
                      'link':({'obsidian':'D4B2FF', 'volcanic':'FFAC94', 'sandstone':'684025', 'limestone':'44552F', 'terracotta':'873321'}.get(slug, accent)), 'focus':accent, 'hover':surface, 'pressed':raised, 'selected':raised,
                      'success':colors['success'], 'info':'9ACDFF' if dark else '154D78',
                      'warning':'FFD378' if dark else '624000', 'error':colors['danger'],
                      'code-bg':surface, 'code-fg':fg, 'art-bg':'000000'})
        css = ':root {\n  color-scheme: ' + ('dark' if dark else 'light') + ';\n'
        css += ''.join(f'  --fs-{key}: #{value};\n' for key, value in tokens.items()) + '}\n'
        (folder / 'common/common.scss').write_text(css, encoding='utf-8')
    assets = SHARED / 'assets'
    assets.mkdir(exist_ok=True)
    uploads = {}
    for package, filename, key in [
        ('@fontsource-variable/space-grotesk', 'files/space-grotesk-latin-wght-normal.woff2', 'fs-heading'),
        ('@fontsource-variable/inter', 'files/inter-latin-wght-normal.woff2', 'fs-body'),
        ('@fontsource/adwaita-mono', 'files/adwaita-mono-latin-400-normal.woff2', 'fs-mono'),
        ('textmode.js', 'dist/textmode.umd.js', 'fs-textmode')]:
        source = WEB / 'node_modules' / package
        target = key + pathlib.Path(filename).suffix
        shutil.copyfile(source / filename, assets / target)
        shutil.copyfile(source / 'LICENSE', assets / (key + '-LICENSE.txt'))
        uploads[key] = 'assets/' + target
    subprocess.run(['node', '--input-type=module', '-e',
        'import {buildSync} from "esbuild"; buildSync({entryPoints:["node_modules/textmode.js/dist/textmode.esm.js"],bundle:true,minify:true,format:"iife",globalName:"FoxSpaceTextmode",outfile:"fox-space/themes/fox-space-component/assets/fs-textmode.js"});'], cwd=WEB, check=True)
    icons = json.loads((WEB / 'node_modules/@phosphor-icons/web/src/regular/selection.json').read_text())
    names = ['house', 'magnifying-glass', 'list', 'plus', 'bell', 'bookmark-simple', 'gear', 'arrow-left', 'arrow-right', 'x', 'check', 'chat-circle', 'heart', 'user', 'caret-down']
    symbols = []
    for icon in icons['icons']:
        name = icon['properties']['name']
        if name in names:
            paths = ''.join('<path d="' + p + '"/>' for p in icon['icon']['paths'])
            symbols.append(f'<symbol id="fs-{name}" viewBox="0 0 1024 1024">{paths}</symbol>')
    (assets / 'icons.svg').write_text('<svg xmlns="http://www.w3.org/2000/svg">' + ''.join(symbols) + '</svg>')
    uploads['icons-sprite'] = 'assets/icons.svg'
    shutil.copyfile(WEB / 'node_modules/@phosphor-icons/web/LICENSE', assets / 'phosphor-LICENSE.txt')
    (SHARED / 'about.json').write_text(json.dumps({'name':'fox-space-component development', 'component':True,
        'theme_version':'1.4.1', 'assets':uploads}, indent=2) + '\n')

if __name__ == '__main__':
    build()
