"""Optional independent print check. Run from the project root with PyMuPDF."""
import json
import unicodedata
from pathlib import Path

import pymupdf as pdf

docs = Path("docs")
source = (docs / "data.js").read_text(encoding="utf-8")
pages = json.loads(source[source.index("{"):])["pages"]
results = {}
for name, count, wide, high in (
    ("layout-A3", 2, 420, 297),
    ("minasegawa-album", 60, 210, 148),
):
    with pdf.open(docs / (name + ".pdf")) as doc:
        assert len(doc) == count
        fonts = set()
        external = internal = photos = 0
        entries = []
        errors = []
        for index, page in enumerate(doc):
            w, h = (v * 25.4 / 72 for v in (page.rect.width, page.rect.height))
            assert abs(w - wide) < .5 and abs(h - high) < .5
            text = page.get_text()
            assert text.strip() and "\ufffd" not in text, index
            for font in page.get_fonts():
                fonts.add(font[0])
            images = page.get_images()
            photos += len(images)
            for link in page.get_links():
                if "uri" in link:
                    assert link["uri"].startswith(("https://", "http://"))
                    external += 1
                elif "page" in link:
                    assert 0 <= link["page"] < count
                    internal += 1
                    dest = link.get("nameddest", "")
                    if dest.startswith("entry"):
                        n = int(dest[5:])
                        assert link["page"] == n + 3
                        entries.append(n)
            if count == 60 and 4 <= index < 57:
                record = pages[index - 4]
                assert len(images) == 3
                # Reused photos may have smaller PDF object numbers.
                by_position = sorted(images, key=lambda im: page.get_image_rects(im[0])[0].y0)
                assert by_position[0][2:4] == (640, 352)
                assert all(x[2:4] == (508, 304) for x in by_position[1:])
                assert len([x for x in page.get_links() if x.get("uri")]) == len(record["sources"])

                def norm(line):
                    value = unicodedata.normalize("NFKC", line)
                    return "".join(c for c in value if c.isalnum()).casefold()

                for field in ("title", "story"):
                    for detail in record[field]:
                        if norm(detail) not in norm(text):
                            errors.append([record["id"], field, detail[:30]])
        if count == 60:
            assert sorted(entries) == list(range(1, 54))
            assert external == sum(len(e["sources"]) for e in pages)
            assert photos == 164
        # Chrome may store SVG lettering as Type 3 glyph procedures
        # inside the PDF instead of a TrueType file.
        outlines = [x for x in fonts if doc.xref_get_key(x, "Subtype")[1] == "/Type3"]
        assert all(doc.xref_get_key(x, "CharProcs")[0] in ("dict", "xref") for x in outlines)
        names = [doc.extract_font(x) for x in fonts if x not in outlines]
        assert all(f[3] for f in names)
        results[name] = dict(pages=count, millimetres=[round(w, 2), round(h, 2)],
                             bookmarks=len(doc.get_toc()), embeddedFonts=len(names), type3Sets=len(outlines),
                             images=photos, carLinks=len(entries),
                             internal=internal, webLinks=external, textMismatches=errors)
        print(name, results[name])
(docs / "evidence" / "pdf.json").write_text(json.dumps(results, ensure_ascii=False, indent=2)+"\n", encoding="utf-8")
assert not any(item["textMismatches"] for item in results.values())
