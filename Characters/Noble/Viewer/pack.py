"""Make a single offline HTML file from the viewer and its exported models."""
from pathlib import Path
import json
import sys


def pack(destination):
    root = Path(__file__).resolve().parent
    template = (root / 'index.html').read_text()
    css = (root / 'studio.css').read_text()
    template = template.replace('<link rel="stylesheet" href="studio.css">', '<style>\n' + css + '</style>')
    scripts = []
    for path in sorted((root / 'assets').glob('*.js')):
        source = path.read_text().strip()
        assert source.startswith('Noble.load(') and source.endswith(')')
        name, data = source[len('Noble.load('):-1].split(',', 1)
        assert json.loads(name) == path.stem and '<' not in data
        scripts.append(f'<script type="application/json" id="data-{path.stem}">{data}</script>')
    for name in ('renderer.js', 'viewer.js'):
        template = template.replace(f'  <script defer src="{name}"></script>\n', '')
        scripts.append('<script>\n' + (root / name).read_text() + '</script>')
    destination.write_text(template.replace('</body>', '\n'.join(scripts) + '\n</body>'))


if __name__ == '__main__':
    pack(Path(sys.argv[1]))
