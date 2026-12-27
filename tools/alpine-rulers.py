"""Read PDF drawing commands. No dependency on the scene or the source SVG."""
import json
import sys
from pathlib import Path
import pymupdf

MM = 25.4 / 72


def require_size(value, target, tolerance=0.02):
    if abs(value - target) > tolerance:
        raise ValueError(f"Expected {target} mm, found {value:.6f} mm")


def measure(path, count, paper):
    with pymupdf.open(path) as doc:
        if len(doc) != count:
            raise ValueError(f"{path} has {len(doc)} pages")
        for number, page in enumerate(doc, 1):
            for actual, target in zip((page.rect.width, page.rect.height), paper):
                require_size(actual * MM, target, .55)
            lines, bars = [], []
            for stroke in page.get_drawings():
                for piece in stroke["items"]:
                    if piece[0] == "l":
                        a, b = piece[1:]
                        lines.append((a.x * MM, a.y * MM, (b - a).norm() * MM))
                    elif piece[0] == "re":
                        rect = piece[1]
                        if abs(rect.y0 * MM - 280.85) < 1.5 and abs(rect.width * MM - 10) < .1:
                            bars.append(rect)
            if paper[0] == 297:
                marks = ((176, 198), (13.5, 149)) if path.stem == "strip" else ((54, 202.62), (7.437, 54))
                if path.stem.startswith("bent"):
                    marks = ((134, 195.48), (124.742, 147.065))
                if path.stem.startswith("trains-"):
                    marks = ((12, 194), (283, 30))
                    script = path.with_name("fleet.js").read_text(encoding="utf-8")
                    stock = json.loads(script.split("globalThis.falkentalFleet=")[-1])["fleet"]
                    cars = [vehicle for train in stock for vehicle in train["cars"]]
                    cuts = [item[1] for shape in page.get_drawings() for item in shape["items"]
                            if item[0] == "re" and item[1].width * MM > 60 and item[1].height * MM > 16]
                    if len(cuts) != 17 or len(cars) != len(cuts):
                        raise ValueError(f"Unexpected number of train footprints in {path}")
                    for i, (cut, car) in enumerate(zip(cuts, cars)):
                        require_size(cut.width * MM, car["length"])
                        require_size(cut.height * MM, car["width"])
                        if any(cut.intersects(other) for other in cuts[:i]):
                            raise ValueError(f"Overlapping car {car['code']}")
                    print(path.name, len(cuts), 'car lengths and widths verified')
                for axis, (x, y) in zip(("X", "Z"), marks):
                    length = min(lines, key=lambda l: abs(l[0]-x)+abs(l[1]-y)+abs(l[2]-100))[2]
                    require_size(length, 100)
                    print(path.name, number, axis, f"{length:.5f} mm")
            else:
                dims = (304.8, 152.4) if number < 8 else (201.5, 154)
                for target in dims:
                    length = min(lines, key=lambda l: abs(l[2] - target))[2]
                    require_size(length, target)
                span = (max(b.x1 for b in bars) - min(b.x0 for b in bars)) * MM
                require_size(span, 100)
                print(path.name, number, dims, f"{span:.5f} mm")


if __name__ == "__main__":
    root = Path(sys.argv[1] if len(sys.argv) > 1 else ".work/falkental-qa/print")
    for key, sheets in (("single", 1), ("four", 4), ("base", 1), ("strip", 3)):
        measure(root / (key + ".pdf"), sheets, (297, 210))
    measure(Path(sys.argv[2] if len(sys.argv) > 2 else "docs/falkental/layout-A3.pdf"), 8, (420, 297))
    measure(root / "bent.pdf", 13, (297, 210))
    for lang in ("zh-TW", "en"):
        folder = Path(sys.argv[2] if len(sys.argv) > 2 else "docs/falkental/layout-A3.pdf").parent
        measure(folder / f"bents-{lang}.pdf", 51, (297, 210))
        measure(folder / f"trains-{lang}.pdf", 1, (297, 210))
