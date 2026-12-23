"""Make one self-contained HTML copy, including the shared Aldmere renderer."""
from base64 import b64encode
from pathlib import Path
import re
import sys

HERE = Path(__file__).resolve().parent


def pack(destination):
    document = (HERE / 'index.html').read_text()
    scripts = []

    def embed(match):
        source = HERE / match[1]
        if source.suffix == '.css':
            return '<style>\n' + source.read_text() + '</style>'
        if source.suffix == '.js':
            scripts.append('<script>\n' + source.read_text() + '</script>')
            return ''
        return 'src="data:image/png;base64,' + b64encode(source.read_bytes()).decode() + '"'

    for pattern in (r'<link rel="stylesheet" href="([^"]+)">',
                    r'<script defer src="([^"]+)"></script>', r'src="([^"]+\.png)"'):
        document = re.sub(pattern, embed, document)
    destination.parent.mkdir(exist_ok=True, parents=True)
    destination.write_text(document.replace('</body>', '\n'.join(scripts) + '\n</body>'))


if __name__ == '__main__':
    pack(Path(sys.argv[1]))
