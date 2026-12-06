import importlib.util
import pathlib
import re
import unittest

ROOT = pathlib.Path(__file__).resolve().parents[1]
spec = importlib.util.spec_from_file_location('visual', ROOT / 'dev/build_visual.py')
v = importlib.util.module_from_spec(spec)
spec.loader.exec_module(v)

def contrast(a, b):
    x, y = sorted([v.luminance(a), v.luminance(b)])
    return (y + .05) / (x + .05)

class Visual(unittest.TestCase):
    def test_rendering_pairs_across_all_themes(self):
        for slug, *_ in v.PALETTES:
            tokens = dict(re.findall(r'--fs-([\w-]+): #([\da-fA-F]{6})', (ROOT / 'themes' / slug / 'common/common.scss').read_text()))
            for surface in ['bg', 'surface', 'raised', 'floating']:
                for foreground in ['fg', 'secondary', 'link', 'success', 'info', 'warning', 'error']:
                    with self.subTest(theme=slug, surface=surface, foreground=foreground):
                        self.assertGreaterEqual(contrast(tokens[surface], tokens[foreground]), 4.5)
                self.assertGreaterEqual(contrast(tokens[surface], tokens['boundary']), 3)
                self.assertGreaterEqual(contrast(tokens[surface], tokens['focus']), 3)
            self.assertGreaterEqual(contrast(tokens['accent'], tokens['accent-ink']), 4.5)

if __name__ == '__main__': unittest.main()
