"""Independent A5 output check. Requires PyMuPDF, Pillow and zxing-cpp."""
from collections import Counter
from pathlib import Path
import json
import re
import sys
import unicodedata

import pymupdf
from PIL import Image
import zxingcpp

folder = Path('.work/parts-print')
expected = json.loads((folder / 'expected.json').read_text(encoding='utf8'))
name = Path(sys.argv[1]) if len(sys.argv) > 1 else Path('docs/minasegawa-parts.pdf')


def fold(s):
    return ''.join(unicodedata.normalize('NFKC', s).split())


def decode(page, link):
    region = link['from']
    pix = page.get_pixmap(matrix=pymupdf.Matrix(5, 5), clip=region, alpha=False)
    img = Image.frombytes('RGB', (pix.width, pix.height), pix.samples)
    symbol = zxingcpp.read_barcode(img, formats=zxingcpp.BarcodeFormat.QRCode)
    return symbol.text if symbol else None


errors = []
internal, scanned = 0, 0
entries = Counter()
with pymupdf.open(name) as doc:
    assert len(doc) == 88
    for number, page in enumerate(doc, 1):
        a, b = page.rect.width * 25.4 / 72, page.rect.height * 25.4 / 72
        assert abs(a - 148) < .5 and abs(b - 210) < .5
        text = fold(page.get_text())
        assert text and chr(0xfffd) not in text and '&amp;' not in text
        links = []
        for link in page.get_links():
            if 'page' in link:
                internal += 1
                target = link['page'] + 1
                assert 1 <= target <= len(doc)
                dest = link.get('nameddest', '')
                if dest.startswith('part'):
                    assert target == int(dest[4:]) + 6
                    if 3 <= number <= 6:
                        entries[target] += 1
            if 'uri' in link:
                links.append(link['uri'])
                data = decode(page, link)
                if data != link['uri']:
                    errors.append([number, 'QR', data, link['uri']])
                else:
                    scanned += 1
        if 7 <= number <= 87:
            part = expected[number - 7]
            assert number == part['page']
            if fold(part['title']) not in text or fold(part['code']) not in text:
                errors.append([number, 'title', part['title'], part['code']])
            if links != part['links']:
                errors.append([number, 'links', links, part['links']])
            if part['packs'] and not re.search('整包數·Packs' + str(part['packs']) + '餘料', text):
                errors.append([number, 'packs', part['packs']])
        else:
            assert not links
assert sorted(entries) == list(range(7, 87)) and min(entries.values()) >= 2
stats = dict(pages=88, parts=len(expected), checkboxes=len(entries), internal=internal,
             codesMatched=scanned, errors=errors, bytes=name.stat().st_size)
print(json.dumps(stats, ensure_ascii=False)[:1400])
(folder / 'pdfcheck.json').write_text(json.dumps(stats, ensure_ascii=False, indent=2)+'\n', encoding='utf8')
assert scanned == 160 and not errors
