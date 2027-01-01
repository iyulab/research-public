"""Generate the cover illustrations in src/assets/covers/.

Each cover is an abstract picture of the idea behind one entry, drawn from a fixed seed
so that rebuilding gives the same file. Run: python scripts/covers.py
"""
import math
import random
from pathlib import Path

W, H = 1600, 900
BG = "#ece6da"
INK = "#1d1d1b"
NAVY = "#1c3d8f"
OCHRE = "#d9a441"
RUST = "#c4552d"
SOFT = "#c9bfac"
OUT = Path(__file__).resolve().parent.parent / "src" / "assets" / "covers"


def svg(body: str, bg: str = BG) -> str:
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">'
        f'<rect width="{W}" height="{H}" fill="{bg}"/>{body}</svg>\n'
    )


def promotion_gate() -> str:
    """Decisions over time; a random share is re-checked blind; agreement opens the gate,
    a disagreement sends the agent back to asking."""
    r = random.Random(7)
    cols, rows = 46, 22
    x0, y0, dx, dy = 110, 120, 30.5, 30.5
    gate, slip, reopen = 21, 31, 38
    out = []
    out.append(f'<rect x="{x0 + gate * dx - 22}" y="70" width="14" height="{rows * dy + 70}" fill="{OCHRE}" opacity=".85"/>')
    out.append(f'<rect x="{x0 + reopen * dx - 22}" y="70" width="14" height="{rows * dy + 70}" fill="{OCHRE}" opacity=".85"/>')
    for c in range(cols):
        alone = gate <= c < slip or c >= reopen
        for k in range(rows):
            x, y = x0 + c * dx, y0 + k * dy
            sampled = r.random() < (0.16 if not alone else 0.06)
            if c == slip and k == 9:
                out.append(f'<circle cx="{x}" cy="{y}" r="11" fill="{RUST}"/>')
                out.append(f'<circle cx="{x}" cy="{y}" r="20" fill="none" stroke="{RUST}" stroke-width="2.5"/>')
                continue
            if alone:
                out.append(f'<circle cx="{x}" cy="{y}" r="8" fill="{NAVY}"/>')
            else:
                out.append(f'<circle cx="{x}" cy="{y}" r="7.5" fill="none" stroke="{INK}" stroke-width="2"/>')
            if sampled:
                col = BG if alone else NAVY
                out.append(f'<circle cx="{x}" cy="{y}" r="3.2" fill="{col}"/>')
    return svg("".join(out))


def verdict_dependence() -> str:
    """One row per reviewer, verdicts in bunches by day; the rows differ in how often work is sent back,
    and an unbroken run of twenty approvals is underlined."""
    r = random.Random(19)
    out = []
    rates = [1.0, 0.72, 0.97, 0.6, 0.86, 1.0, 0.5, 0.93, 0.78]
    for k, rate in enumerate(rates):
        y = 118 + k * 83
        xs, x, good = [], 120.0, []
        while x < W - 130:
            for _ in range(r.choice([1, 2, 3, 5, 7])):
                if x >= W - 130:
                    break
                xs.append(x)
                good.append(r.random() < rate)
                x += 29
            x += 30
        start = 0
        for i in range(len(xs) + 1):
            if i == len(xs) or not good[i]:
                if i - start >= 20:
                    out.append(f'<rect x="{xs[start] - 12:.0f}" y="{y + 21}" width="{xs[i - 1] - xs[start] + 24:.0f}" height="9" fill="{OCHRE}"/>')
                start = i + 1
        for x, ok in zip(xs, good):
            if ok:
                out.append(f'<circle cx="{x:.0f}" cy="{y}" r="11" fill="{NAVY}"/>')
            else:
                out.append(f'<circle cx="{x:.0f}" cy="{y}" r="9.5" fill="none" stroke="{RUST}" stroke-width="4"/>')
    return svg("".join(out))


def reviewer_record() -> str:
    """Pairs of reviewers on one piece of work: each has a past record of mostly filled or mostly open marks,
    and where the two part, the one with the more open record is the one who sends the work back."""
    r = random.Random(23)
    out = []
    mid = W / 2
    pairs = [(0.97, 0.62, True), (0.93, 0.9, False), (0.6, 0.95, True), (0.88, 0.96, False), (0.99, 0.55, True), (0.72, 0.94, True), (0.95, 0.91, False)]
    for k, (left, right, split) in enumerate(pairs):
        y = 126 + k * 108
        for side, rate in ((-1, left), (1, right)):
            for i in range(17):
                x = mid + side * (150 + i * 36)
                if r.random() < rate:
                    out.append(f'<circle cx="{x:.0f}" cy="{y}" r="11" fill="{NAVY}"/>')
                else:
                    out.append(f'<circle cx="{x:.0f}" cy="{y}" r="9.5" fill="none" stroke="{RUST}" stroke-width="4"/>')
            back = split and rate == min(left, right)
            out.append(f'<path d="M{mid + side * 122:.0f} {y} L{mid + side * 50:.0f} {y}" stroke="{RUST if back else INK}" stroke-width="{7 if back else 3}"/>')
        out.append(f'<rect x="{mid - 40:.0f}" y="{y - 32}" width="80" height="64" rx="8" fill="{OCHRE if split else SOFT}"/>')
    return svg("".join(out))


def code_list_revision() -> str:
    """Rows of codes that line up until a revision, then drift out of register."""
    r = random.Random(11)
    out = []
    rev = 860
    alarm = 1080
    for k in range(26):
        y = 90 + k * 28.5
        x = 80
        drift = 0.0
        while x < W - 80:
            w = r.choice([18, 26, 34, 48, 62])
            if x < rev:
                col = NAVY if r.random() < 0.8 else SOFT
                out.append(f'<rect x="{x:.1f}" y="{y:.1f}" width="{w}" height="11" rx="5.5" fill="{col}"/>')
            else:
                drift += r.uniform(-1.4, 1.6)
                bad = r.random() < min(0.85, (x - rev) / 700)
                col = RUST if bad else NAVY
                out.append(f'<rect x="{x:.1f}" y="{y + drift:.1f}" width="{w}" height="11" rx="5.5" fill="{col}" opacity="{0.9 if bad else 0.55}"/>')
            x += w + r.choice([8, 10, 14])
    out.append(f'<line x1="{rev - 6}" y1="50" x2="{rev - 6}" y2="{H - 50}" stroke="{INK}" stroke-width="3" stroke-dasharray="10 9"/>')
    out.append(f'<circle cx="{alarm}" cy="60" r="16" fill="{OCHRE}"/><line x1="{alarm}" y1="76" x2="{alarm}" y2="{H - 50}" stroke="{OCHRE}" stroke-width="3"/>')
    return svg("".join(out))


def code_list_replacement() -> str:
    """Two sets of codes overlap: one thins out while the other fills in, and the errors sit in the new one."""
    r = random.Random(23)
    out = []
    start, end = 560, 1080
    for k in range(24):
        y = 96 + k * 30.5
        x = 80.0
        while x < W - 90:
            w = r.choice([18, 26, 34, 48, 62])
            t = min(1.0, max(0.0, (x - start) / (end - start)))
            new = r.random() < t
            if new:
                bad = r.random() < 0.75 * (1 - t) + 0.12
                col = RUST if bad else OCHRE
            else:
                col = NAVY if r.random() < 0.82 else SOFT
            out.append(f'<rect x="{x:.1f}" y="{y:.1f}" width="{w}" height="12" rx="6" fill="{col}"/>')
            x += w + r.choice([8, 10, 14])
    for v in (start, end):
        out.append(f'<line x1="{v}" y1="52" x2="{v}" y2="{H - 52}" stroke="{INK}" stroke-width="2.5" stroke-dasharray="4 12"/>')
    return svg("".join(out))


def kcd_revision() -> str:
    """Two editions of one list, facing each other: most entries carry straight across, some end,
    and a few keep their place while their line leads somewhere else."""
    r = random.Random(29)
    out = []
    left, right, n = 470, 1130, 27
    gone = {3, 8, 14, 21, 25}
    moved = {10: 17, 11: 19, 12: 5}
    ys = [78 + k * 28.6 for k in range(n)]
    for k, y in enumerate(ys):
        w1, w2 = r.randint(150, 330), r.randint(150, 330)
        col = RUST if k in moved else SOFT if k in gone else NAVY
        out.append(f'<rect x="{left - w1}" y="{y - 7:.1f}" width="{w1}" height="14" rx="7" fill="{col}"/>')
        if k not in gone:
            out.append(f'<rect x="{right}" y="{y - 7:.1f}" width="{w2}" height="14" rx="7" fill="{OCHRE if k in moved else NAVY}"/>')
        if k in gone:
            out.append(f'<line x1="{left + 14}" y1="{y:.1f}" x2="{left + 110}" y2="{y:.1f}" stroke="{SOFT}" stroke-width="4" stroke-dasharray="4 12"/>')
        elif k not in moved:
            out.append(f'<line x1="{left + 14}" y1="{y:.1f}" x2="{right - 14}" y2="{y:.1f}" stroke="{NAVY}" stroke-width="2" opacity=".35"/>')
    for k, to in moved.items():
        a, b = ys[k], ys[to]
        out.append(f'<path d="M{left + 14},{a:.1f} C{left + 330},{a:.1f} {right - 330},{b:.1f} {right - 14},{b:.1f}" fill="none" stroke="{RUST}" stroke-width="7"/>')
    return svg("".join(out))


def automl_search_audit() -> str:
    """Thirty-eight attempts leave one line of work: most stop short, some wait, a few carry on."""
    r = random.Random(38)
    fates = ["rejected"] * 21 + ["adopted"] * 9 + ["held"] * 8
    r.shuffle(fates)
    out = []
    base = 660
    out.append(f'<line x1="80" y1="{base}" x2="{W - 80}" y2="{base}" stroke="{INK}" stroke-width="4"/>')
    for i, fate in enumerate(fates):
        x = 100 + i * 37.8
        if fate == "adopted":
            top = 120 + r.random() * 70
            out.append(f'<line x1="{x:.1f}" y1="{base}" x2="{x:.1f}" y2="{top:.1f}" stroke="{NAVY}" stroke-width="7"/>')
            out.append(f'<circle cx="{x:.1f}" cy="{top:.1f}" r="15" fill="{NAVY}"/>')
        elif fate == "held":
            top = 330 + r.random() * 90
            out.append(f'<line x1="{x:.1f}" y1="{base}" x2="{x:.1f}" y2="{top:.1f}" stroke="{OCHRE}" stroke-width="5" stroke-dasharray="12 9"/>')
            out.append(f'<circle cx="{x:.1f}" cy="{top:.1f}" r="12" fill="{BG}" stroke="{OCHRE}" stroke-width="5"/>')
        else:
            low = base + 40 + r.random() * 110
            out.append(f'<line x1="{x:.1f}" y1="{base}" x2="{x:.1f}" y2="{low:.1f}" stroke="{SOFT}" stroke-width="6"/>')
            out.append(f'<path d="M{x - 8:.1f},{low - 8:.1f} l16,16 m0,-16 l-16,16" stroke="{RUST}" stroke-width="4.5"/>')
    return svg("".join(out))


def legateai() -> str:
    """Rings of autonomy: small decisions close to the centre are taken alone;
    larger ones further out branch into options brought back to a person."""
    r = random.Random(3)
    cx, cy = 420, 760
    out = []
    for i, rad in enumerate([180, 330, 480, 640, 820, 1010]):
        out.append(f'<circle cx="{cx}" cy="{cy}" r="{rad}" fill="none" stroke="{SOFT}" stroke-width="2"/>')
        n = 6 + i * 5
        for j in range(n):
            a = math.radians(-90 + (j + r.random() * 0.6) * (90 / n) + 2)
            x, y = cx + rad * math.cos(a) * 1.0, cy + rad * math.sin(a)
            if x > W - 30 or y < 30:
                continue
            if i < 3:
                out.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{9 - i}" fill="{NAVY}"/>')
            else:
                out.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="10" fill="none" stroke="{INK}" stroke-width="2.4"/>')
                if r.random() < 0.55:
                    for b in (-1, 0, 1):
                        ab = a + b * 0.05
                        x2, y2 = cx + (rad + 70) * math.cos(ab), cy + (rad + 70) * math.sin(ab)
                        if x2 < W - 20 and y2 > 20:
                            out.append(f'<line x1="{x:.1f}" y1="{y:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{OCHRE}" stroke-width="2.4"/>')
                            out.append(f'<circle cx="{x2:.1f}" cy="{y2:.1f}" r="5" fill="{OCHRE}"/>')
    out.append(f'<circle cx="{cx}" cy="{cy}" r="34" fill="{INK}"/>')
    return svg("".join(out))


def mloop() -> str:
    """A table of values on the left is drawn into a fitted curve on the right."""
    r = random.Random(5)
    out = []
    for c in range(9):
        for k in range(20):
            v = r.random()
            col = NAVY if v > 0.66 else (OCHRE if v > 0.4 else SOFT)
            out.append(f'<rect x="{90 + c * 34}" y="{110 + k * 34}" width="24" height="24" rx="3" fill="{col}"/>')
    pts = []
    for i in range(240):
        t = i / 239 * 2 * math.pi
        x = 1080 + 340 * math.cos(t) + 40 * math.cos(2 * t)
        y = 450 + 260 * math.sin(t) + 70 * math.sin(2 * t)
        pts.append((x, y))
    d = "M" + " L".join(f"{x:.1f},{y:.1f}" for x, y in pts) + " Z"
    out.append(f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="3"/>')
    for i in range(140):
        x, y = pts[r.randrange(len(pts))]
        x += r.gauss(0, 26)
        y += r.gauss(0, 26)
        out.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="5" fill="{NAVY}" opacity=".75"/>')
    for k in range(20):
        if r.random() < 0.6:
            y = 122 + k * 34
            tx, ty = pts[r.randrange(len(pts))]
            out.append(f'<path d="M412,{y} C 600,{y} 620,{ty:.1f} {tx:.1f},{ty:.1f}" fill="none" stroke="{OCHRE}" stroke-width="1.8" opacity=".8"/>')
    return svg("".join(out))


def formology() -> str:
    """Fields of a paper form on the left keep their relationships as a model on the right."""
    r = random.Random(9)
    out = [f'<rect x="110" y="90" width="520" height="720" fill="#f7f3ea" stroke="{INK}" stroke-width="3"/>']
    fields = []
    y = 140
    while y < 760:
        x = 150
        h = r.choice([34, 34, 56])
        while x < 590:
            w = r.choice([90, 130, 180, 220])
            if x + w > 590:
                w = 590 - x
            if w < 60:
                break
            out.append(f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="none" stroke="{SOFT}" stroke-width="2.4"/>')
            fields.append((x + w / 2, y + h / 2))
            x += w + 12
        y += h + 16
    nodes = [(980, 220), (1260, 170), (1400, 420), (1150, 470), (900, 610), (1240, 720), (1460, 690)]
    edges = [(0, 1), (0, 3), (1, 2), (3, 2), (3, 4), (3, 5), (5, 6), (2, 6)]
    for a, b in edges:
        (x1, y1), (x2, y2) = nodes[a], nodes[b]
        out.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{INK}" stroke-width="3"/>')
    for i, f in enumerate(r.sample(fields, min(14, len(fields)))):
        nx, ny = nodes[i % len(nodes)]
        out.append(f'<path d="M{f[0]:.0f},{f[1]:.0f} C 760,{f[1]:.0f} 780,{ny} {nx},{ny}" fill="none" stroke="{OCHRE}" stroke-width="1.8" opacity=".85"/>')
        out.append(f'<circle cx="{f[0]:.0f}" cy="{f[1]:.0f}" r="5" fill="{OCHRE}"/>')
    for i, (x, y) in enumerate(nodes):
        out.append(f'<rect x="{x - 46}" y="{y - 30}" width="92" height="60" rx="8" fill="{NAVY if i % 3 else INK}"/>')
    return svg("".join(out))


def ironhive() -> str:
    """A honeycomb of cells; a few are models, a few are agents, and one line of work passes through them."""
    r = random.Random(23)
    size = 80
    dx, dy = size * math.sqrt(3), size * 1.5
    cells = []
    for row in range(7):
        for col in range(9):
            cells.append((211 + col * dx + (dx / 2 if row % 2 else 0), 90 + row * dy))

    def hexagon(cx: float, cy: float, s: float) -> str:
        return " ".join(
            f"{cx + s * math.cos(math.radians(60 * k - 90)):.1f},{cy + s * math.sin(math.radians(60 * k - 90)):.1f}"
            for k in range(6)
        )

    path = [9 * 3 + 0, 9 * 2 + 1, 9 * 3 + 2, 9 * 3 + 3, 9 * 4 + 4, 9 * 3 + 5, 9 * 3 + 6, 9 * 2 + 7, 9 * 3 + 8]
    rest = [i for i in range(len(cells)) if i not in path]
    models = set(r.sample(rest, 9))
    out = []
    for i, (x, y) in enumerate(cells):
        if i in path:
            continue
        fill = NAVY if i in models else "none"
        out.append(f'<polygon points="{hexagon(x, y, size - 6)}" fill="{fill}" stroke="{SOFT}" stroke-width="2.5" opacity="{".9" if i in models else "1"}"/>')
    pts = " ".join(f"{cells[i][0]:.1f},{cells[i][1]:.1f}" for i in path)
    out.append(f'<polyline points="{pts}" fill="none" stroke="{INK}" stroke-width="5"/>')
    for n, i in enumerate(path):
        x, y = cells[i]
        out.append(f'<polygon points="{hexagon(x, y, size - 6)}" fill="{RUST if n == len(path) - 1 else OCHRE}" stroke="{INK}" stroke-width="3"/>')
    return svg("".join(out))


def honeai() -> str:
    """A ladder of tiers; most answers settle on the lowest, some climb, and every answer keeps a mark of
    the tier that gave it. A few settled answers are drawn to be judged again above."""
    r = random.Random(41)
    tiers = [(720, 1320, NAVY), (540, 1040, NAVY), (360, 760, INK), (180, 480, RUST)]
    out = []
    for y, w, _ in tiers:
        x = (W - w) / 2
        out.append(f'<line x1="{x:.0f}" y1="{y}" x2="{x + w:.0f}" y2="{y}" stroke="{INK}" stroke-width="6"/>')
    for i in range(30):
        x = 190 + i * 42
        top = 0 if r.random() < 0.62 else (1 if r.random() < 0.6 else (2 if r.random() < 0.65 else 3))
        y_top, w_top, colour = tiers[top]
        x = min(max(x, (W - w_top) / 2 + 30), (W + w_top) / 2 - 30)
        out.append(f'<line x1="{x:.1f}" y1="830" x2="{x:.1f}" y2="{y_top}" stroke="{SOFT}" stroke-width="4"/>')
        out.append(f'<circle cx="{x:.1f}" cy="{y_top}" r="19" fill="{colour}"/>')
        if top == 0 and r.random() < 0.3:
            y_up = tiers[1][0]
            out.append(f'<line x1="{x:.1f}" y1="{y_top}" x2="{x:.1f}" y2="{y_up}" stroke="{OCHRE}" stroke-width="5" stroke-dasharray="12 10"/>')
            out.append(f'<circle cx="{x:.1f}" cy="{y_up}" r="24" fill="none" stroke="{OCHRE}" stroke-width="6"/>')
    return svg("".join(out))


def gil() -> str:
    """Rows of settled records; in each new row the last field is either filled from memory
    or left open for a person, and the share filled grows as the rows accumulate."""
    r = random.Random(23)
    out = []
    rows, x0, y0, dy = 20, 120, 100, 37
    box_x = 1290
    for k in range(rows):
        y = y0 + k * dy
        x = x0
        while x < box_x - 110:
            w = r.choice([46, 70, 96, 130])
            out.append(f'<rect x="{x}" y="{y}" width="{w}" height="13" rx="6.5" fill="{SOFT}"/>')
            x += w + 16
        known = r.random() < 0.15 + 0.75 * k / (rows - 1)
        if known:
            out.append(f'<rect x="{box_x}" y="{y - 6}" width="190" height="25" rx="5" fill="{NAVY}"/>')
        else:
            out.append(f'<rect x="{box_x}" y="{y - 6}" width="190" height="25" rx="5" fill="none" stroke="{OCHRE}" stroke-width="5"/>')
            out.append(f'<circle cx="{box_x + 240}" cy="{y + 6}" r="11" fill="{RUST}"/>')
    out.append(f'<line x1="{box_x - 40}" y1="60" x2="{box_x - 40}" y2="{H - 60}" stroke="{INK}" stroke-width="3" stroke-dasharray="10 9"/>')
    return svg("".join(out))


def u_nesting() -> str:
    """A sheet on the left with parts scattered loosely; on the right parts of the same kinds turned and
    packed against the bottom-left corner, the unused length of the sheet left clear."""
    out = []
    # (w, h, fill) for each part; an L-shape is drawn as a path from its bounding box
    parts = [(150, 90, NAVY), (90, 150, SOFT), (120, 120, OCHRE), (180, 70, SOFT), (70, 180, NAVY),
             (110, 110, SOFT), (160, 100, OCHRE), (100, 160, SOFT), (130, 80, NAVY)]

    def part(x: float, y: float, w: float, h: float, fill: str, ell: bool, turn: float = 0) -> None:
        if ell:
            d = f"M{x} {y} h{w} v{h * .45} h{-w * .55} v{h * .55} h{-w * .45} z"
        else:
            d = f"M{x} {y} h{w} v{h} h{-w} z"
        t = f' transform="rotate({turn} {x + w / 2} {y + h / 2})"' if turn else ""
        out.append(f'<path d="{d}" fill="{fill}" stroke="{INK}" stroke-width="3"{t}/>')

    r = random.Random(61)
    sx, sy, sw, sh = 110, 130, 560, 640
    out.append(f'<rect x="{sx}" y="{sy}" width="{sw}" height="{sh}" fill="none" stroke="{INK}" stroke-width="4"/>')
    cells = [(c, k) for k in range(3) for c in range(3)]
    for i, (w, h, fill) in enumerate(parts):
        c, k = cells[i]
        x = sx + 24 + c * 180 + r.uniform(0, 30)
        y = sy + 24 + k * 205 + r.uniform(0, 20)
        part(x, y, min(w, 130), min(h, 150), fill, i % 3 == 1, r.choice([-14, -8, 9, 16]))
    out.append(f'<line x1="720" y1="450" x2="870" y2="450" stroke="{RUST}" stroke-width="7"/>')
    out.append(f'<path d="M870 450 l-26 -18 v36 z" fill="{RUST}"/>')
    sx = 930
    out.append(f'<rect x="{sx}" y="{sy}" width="{sw}" height="{sh}" fill="none" stroke="{INK}" stroke-width="4"/>')
    gap, x, base = 10, sx + 14, sy + sh - 14
    rows = [[(150, 90, NAVY, False), (180, 90, SOFT, False), (190, 90, OCHRE, True)],
            [(120, 120, OCHRE, False), (110, 120, SOFT, True), (160, 120, NAVY, False), (110, 120, SOFT, False)],
            [(100, 150, SOFT, False), (130, 150, NAVY, True), (150, 150, OCHRE, False), (120, 150, SOFT, False)]]
    y = base
    for row in rows:
        h = row[0][1]
        y -= h
        x = sx + 14
        for w, hh, fill, ell in row:
            part(x, y, w, hh, fill, ell)
            x += w + gap
        y -= gap
    out.append(f'<line x1="{sx + 14}" y1="{y - 16}" x2="{sx + sw - 14}" y2="{y - 16}" stroke="{RUST}" stroke-width="3" stroke-dasharray="14 10"/>')
    return svg("".join(out))


def document_parsers() -> str:
    """Three kinds of page on the left (a two-column page, a page with a table, a page with numbered
    paragraphs) converge on one structured column on the right."""
    out = []
    pages = [(120, 90), (120, 340), (120, 590)]
    for i, (px, py) in enumerate(pages):
        out.append(f'<rect x="{px}" y="{py}" width="380" height="220" fill="{BG}" stroke="{INK}" stroke-width="4"/>')
        out.append(f'<rect x="{px + 24}" y="{py + 22}" width="150" height="18" fill="{NAVY}"/>')
        if i == 0:
            for c in range(2):
                for k in range(6):
                    out.append(f'<rect x="{px + 24 + c * 172}" y="{py + 62 + k * 24}" width="{150 - (k % 3) * 18}" height="9" rx="4.5" fill="{SOFT}"/>')
        elif i == 1:
            out.append(f'<rect x="{px + 24}" y="{py + 62}" width="104" height="26" fill="{SOFT}"/>')
            out.append(f'<rect x="{px + 134}" y="{py + 62}" width="214" height="26" fill="{OCHRE}"/>')
            for k in range(1, 4):
                for c in range(3):
                    out.append(f'<rect x="{px + 24 + c * 110}" y="{py + 62 + k * 32}" width="104" height="26" fill="{SOFT if (k + c) % 3 else INK}" opacity=".8"/>')
        else:
            for k in range(5):
                out.append(f'<circle cx="{px + 34}" cy="{py + 70 + k * 28}" r="9" fill="{OCHRE}"/>')
                out.append(f'<rect x="{px + 56}" y="{py + 65 + k * 28}" width="{280 - (k % 2) * 60}" height="10" rx="5" fill="{SOFT}"/>')
        out.append(f'<path d="M520 {py + 110} C 660 {py + 110}, 700 450, 840 450" fill="none" stroke="{RUST}" stroke-width="6"/>')
    out.append(f'<path d="M866 450 l-28 -19 v38 z" fill="{RUST}"/>')
    x, y = 930, 110
    out.append(f'<rect x="{x - 30}" y="{y - 30}" width="590" height="740" fill="{BG}" stroke="{INK}" stroke-width="4"/>')
    out.append(f'<rect x="{x}" y="{y}" width="300" height="28" fill="{NAVY}"/>')
    y += 58
    for w in (500, 440, 520, 380):
        out.append(f'<rect x="{x}" y="{y}" width="{w}" height="12" rx="6" fill="{SOFT}"/>')
        y += 30
    y += 14
    out.append(f'<rect x="{x}" y="{y}" width="170" height="30" fill="{SOFT}"/>')
    out.append(f'<rect x="{x + 178}" y="{y}" width="348" height="30" fill="{OCHRE}"/>')
    for k in range(1, 4):
        for c in range(3):
            out.append(f'<rect x="{x + c * 178}" y="{y + k * 38}" width="170" height="30" fill="{SOFT if (k + c) % 3 else INK}" opacity=".8"/>')
    y += 4 * 38 + 22
    out.append(f'<rect x="{x}" y="{y}" width="220" height="24" fill="{NAVY}"/>')
    y += 50
    for k in range(5):
        out.append(f'<circle cx="{x + 10}" cy="{y + 6}" r="10" fill="{OCHRE}"/>')
        out.append(f'<rect x="{x + 34}" y="{y}" width="{460 - (k % 2) * 90}" height="12" rx="6" fill="{SOFT}"/>')
        y += 34
    return svg("".join(out))


def lm_supply() -> str:
    """A small empty package on the left; machines of three sizes on the right, each drawing down
    a block sized to what it can hold."""
    out = []
    out.append(f'<rect x="150" y="360" width="200" height="180" fill="{BG}" stroke="{INK}" stroke-width="5"/>')
    out.append(f'<line x1="150" y1="420" x2="350" y2="420" stroke="{INK}" stroke-width="4"/>')
    out.append(f'<rect x="232" y="360" width="36" height="60" fill="{OCHRE}"/>')
    shelf_y = 150
    blocks = [(620, 300), (920, 200), (1220, 110)]
    out.append(f'<line x1="540" y1="{shelf_y}" x2="1460" y2="{shelf_y}" stroke="{INK}" stroke-width="4" stroke-dasharray="16 12"/>')
    for i, (x, size) in enumerate(blocks):
        w = 230
        top = 760 - size - 60
        out.append(f'<rect x="{x}" y="{top}" width="{w}" height="{size + 60}" fill="{BG}" stroke="{INK}" stroke-width="5"/>')
        out.append(f'<rect x="{x + 22}" y="{760 - size - 22}" width="{w - 44}" height="{size}" fill="{NAVY if i == 0 else (OCHRE if i == 1 else SOFT)}"/>')
        out.append(f'<line x1="{x + w / 2}" y1="{shelf_y}" x2="{x + w / 2}" y2="{top - 26}" stroke="{RUST}" stroke-width="6"/>')
        out.append(f'<path d="M{x + w / 2} {top - 4} l-18 -26 h36 z" fill="{RUST}"/>')
        out.append(f'<rect x="{x - 12}" y="760" width="{w + 24}" height="14" fill="{INK}"/>')
    out.append(f'<line x1="350" y1="450" x2="520" y2="450" stroke="{RUST}" stroke-width="6" stroke-dasharray="4 14" stroke-linecap="round"/>')
    return svg("".join(out))


def formdown() -> str:
    """Lines of text on a page at the left, some of them marked as fields; at the right the same rows, line
    for line, as the boxes of a form, one of them shown only because the choice above it is made."""
    out = []
    lx, rx, w, top, step = 130, 880, 590, 150, 104
    for x in (lx, rx):
        out.append(f'<rect x="{x}" y="90" width="{w}" height="720" fill="none" stroke="{INK}" stroke-width="4"/>')
    out.append(f'<rect x="{lx + 40}" y="{top - 14}" width="250" height="22" fill="{INK}"/>')
    out.append(f'<rect x="{rx + 40}" y="{top - 14}" width="250" height="22" fill="{INK}"/>')
    rows = [(150, NAVY), (110, NAVY), (190, OCHRE), (140, RUST), (170, NAVY)]
    for i, (n, col) in enumerate(rows):
        y = top + 84 + i * step
        out.append(f'<circle cx="{lx + 52}" cy="{y + 9}" r="11" fill="{col}"/>')
        out.append(f'<rect x="{lx + 78}" y="{y}" width="{n}" height="18" rx="9" fill="{col}"/>')
        bx = lx + 78 + n + 26
        out.append(f'<path d="M{bx + 14} {y - 10} h-14 v38 h14 M{bx + 76} {y - 10} h14 v38 h-14" fill="none" stroke="{INK}" stroke-width="5"/>')
        out.append(f'<line x1="{lx + w + 14}" y1="{y + 9}" x2="{rx - 14}" y2="{y + 9}" stroke="{SOFT}" stroke-width="4" stroke-dasharray="4 12" stroke-linecap="round"/>')
        out.append(f'<rect x="{rx + 40}" y="{y - 22}" width="{n * .7:.0f}" height="12" rx="6" fill="{SOFT}"/>')
        if i == 2:
            for k in range(3):
                cx = rx + 58 + k * 150
                out.append(f'<circle cx="{cx}" cy="{y + 22}" r="16" fill="none" stroke="{INK}" stroke-width="4"/>')
                out.append(f'<rect x="{cx + 28}" y="{y + 15}" width="78" height="14" rx="7" fill="{SOFT}"/>')
            out.append(f'<circle cx="{rx + 58}" cy="{y + 22}" r="8" fill="{OCHRE}"/>')
        else:
            dash = f' stroke-dasharray="14 9"' if i == 3 else ""
            out.append(f'<rect x="{rx + 40}" y="{y}" width="{w - 80}" height="46" fill="none" stroke="{RUST if i == 3 else INK}" stroke-width="4"{dash}/>')
    return svg("".join(out))


def lowline() -> str:
    """Settled forms stacked on the left, one column of them agreeing; a line from that column reaches the one
    open field of the form on the right, whose suggestion is still an outline until a person takes it."""
    out = []
    for i in range(5):
        x, y = 110 + i * 34, 130 + i * 44
        out.append(f'<rect x="{x}" y="{y}" width="400" height="460" fill="{BG}" stroke="{INK}" stroke-width="4"/>')
        out.append(f'<rect x="{x + 28}" y="{y + 12}" width="130" height="16" fill="{SOFT}"/>')
        out.append(f'<circle cx="{x + 366}" cy="{y + 21}" r="11" fill="{OCHRE}"/>')
    x, y = 110 + 4 * 34, 130 + 4 * 44
    for k, (w, col) in enumerate([(300, SOFT), (230, SOFT), (270, SOFT), (190, OCHRE)]):
        yy = y + 74 + k * 94
        out.append(f'<rect x="{x + 28}" y="{yy}" width="344" height="58" fill="none" stroke="{INK}" stroke-width="3"/>')
        out.append(f'<rect x="{x + 46}" y="{yy + 21}" width="{w}" height="16" rx="8" fill="{col}"/>')
    fx, fy = 930, 130
    out.append(f'<rect x="{fx}" y="{fy}" width="560" height="640" fill="{BG}" stroke="{INK}" stroke-width="5"/>')
    out.append(f'<rect x="{fx + 44}" y="{fy + 44}" width="240" height="24" fill="{INK}"/>')
    for k, w in enumerate((330, 250, 300)):
        yy = fy + 116 + k * 116
        out.append(f'<rect x="{fx + 44}" y="{yy}" width="472" height="76" fill="none" stroke="{INK}" stroke-width="4"/>')
        out.append(f'<rect x="{fx + 68}" y="{yy + 28}" width="{w}" height="20" rx="10" fill="{NAVY}"/>')
    yy = fy + 116 + 3 * 116
    out.append(f'<rect x="{fx + 44}" y="{yy}" width="472" height="76" fill="none" stroke="{RUST}" stroke-width="6"/>')
    out.append(f'<rect x="{fx + 68}" y="{yy + 28}" width="210" height="20" rx="10" fill="none" stroke="{OCHRE}" stroke-width="5" stroke-dasharray="12 8"/>')
    sy = y + 74 + 3 * 94 + 29
    out.append(f'<path d="M{x + 400} {sy} C 760 {sy}, 780 {yy + 38}, {fx + 14} {yy + 38}" fill="none" stroke="{RUST}" stroke-width="6"/>')
    out.append(f'<path d="M{fx + 38} {yy + 38} l-28 -18 v36 z" fill="{RUST}"/>')
    return svg("".join(out))


def formbase() -> str:
    """Records of uneven shape stacked as they came at the left; the same records as rows of one table at
    the right, where a value that did not fit is left as an open cell."""
    r = random.Random(17)
    out = []
    rows, lx, tx, top, step = 9, 110, 860, 130, 74
    cols = [150, 190, 130, 150]
    tw = sum(cols)
    empty = {(3, 2), (6, 1)}
    out.append(f'<rect x="{tx}" y="{top - 40}" width="{tw}" height="34" fill="{INK}"/>')
    for i in range(rows):
        y = top + i * step
        x = lx + r.choice([0, 18, 40, 64])
        for j in range(4):
            if (i, j) in empty:
                w, col = 96, RUST
            else:
                w, col = r.choice([44, 62, 80, 104]), (NAVY, OCHRE, NAVY, SOFT)[j]
            out.append(f'<rect x="{x}" y="{y + 18}" width="{w}" height="26" rx="13" fill="{col}"/>')
            x += w + 14
        out.append(f'<line x1="{x + 14}" y1="{y + 31}" x2="{tx - 22}" y2="{y + 31}" stroke="{SOFT}" stroke-width="4" stroke-dasharray="4 12" stroke-linecap="round"/>')
        cx = tx
        for j, cw in enumerate(cols):
            out.append(f'<rect x="{cx}" y="{y}" width="{cw}" height="{step - 12}" fill="none" stroke="{INK}" stroke-width="3"/>')
            if (i, j) in empty:
                out.append(f'<rect x="{cx + 10}" y="{y + 10}" width="{cw - 20}" height="{step - 32}" fill="none" stroke="{RUST}" stroke-width="5" stroke-dasharray="12 8"/>')
            else:
                out.append(f'<rect x="{cx + 22}" y="{y + 21}" width="{cw - 66}" height="20" rx="10" fill="{(NAVY, OCHRE, NAVY, SOFT)[j]}"/>')
            cx += cw
    return svg("".join(out))


def eyu() -> str:
    """Records from three places at the left; those that are the same thing meet in one node, and each
    relation between nodes keeps a thin line back to the record it rests on."""
    r = random.Random(23)
    out = []
    nodes = [(960, 250, NAVY), (1330, 180, OCHRE), (1200, 480, NAVY), (900, 660, OCHRE), (1400, 700, NAVY)]
    groups = [[0, 4, 8], [1], [2, 6], [3, 9], [5, 7]]
    ys = [90 + i * 74 for i in range(10)]
    for i, y in enumerate(ys):
        x = 110 + (i % 3) * 34
        g = next(k for k, m in enumerate(groups) if i in m)
        nx, ny, col = nodes[g]
        out.append(f'<path d="M{x + 372},{y + 23} C 660,{y + 23} 700,{ny} {nx},{ny}" fill="none" stroke="{col}" stroke-width="{4 if len(groups[g]) > 1 else 2.4}" opacity=".7"/>')
        out.append(f'<rect x="{x}" y="{y}" width="372" height="46" fill="#f7f3ea" stroke="{INK}" stroke-width="2.6"/>')
        out.append(f'<rect x="{x + 14}" y="{y + 14}" width="{r.choice([80, 104, 128])}" height="18" rx="9" fill="{col}"/>')
        out.append(f'<rect x="{x + 170}" y="{y + 14}" width="{r.choice([60, 90])}" height="18" rx="9" fill="{SOFT}"/>')
        out.append(f'<rect x="{x + 280}" y="{y + 14}" width="{r.choice([44, 70])}" height="18" rx="9" fill="{SOFT}"/>')
    for a, b in [(0, 1), (0, 2), (1, 2), (2, 3), (2, 4)]:
        (x1, y1, _), (x2, y2, _) = nodes[a], nodes[b]
        out.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{INK}" stroke-width="5"/>')
        out.append(f'<circle cx="{(x1 + x2) / 2:.0f}" cy="{(y1 + y2) / 2:.0f}" r="11" fill="{BG}" stroke="{INK}" stroke-width="4"/>')
    (x1, y1, _), (x2, y2, _) = nodes[3], nodes[4]
    out.append(f'<line x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}" stroke="{RUST}" stroke-width="5" stroke-dasharray="14 12"/>')
    for (x, y, col), g in zip(nodes, groups):
        out.append(f'<circle cx="{x}" cy="{y}" r="{40 + 9 * len(g)}" fill="{col}" stroke="{BG}" stroke-width="8"/>')
    return svg("".join(out))


def fluxindex() -> str:
    """The same passages searched in two ways: by nearness on the left, by shared words on the right;
    the two lists join in one ranking in the middle, and what both found stands at the top."""
    r = random.Random(41)
    out = []
    qx, qy = 330, 330
    for _ in range(150):
        x, y = r.uniform(60, 620), r.uniform(70, 830)
        near = math.hypot(x - qx, y - qy) < 150
        out.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{12 if near else 8}" fill="{NAVY if near else SOFT}"/>')
    out.append(f'<circle cx="{qx}" cy="{qy}" r="150" fill="none" stroke="{NAVY}" stroke-width="5" stroke-dasharray="16 12"/>')
    out.append(f'<circle cx="{qx}" cy="{qy}" r="22" fill="{RUST}" stroke="{BG}" stroke-width="6"/>')
    for i in range(13):
        y = 76 + i * 59
        x = 1080
        hit = i in (2, 5, 9)
        for j in range(5):
            w = r.choice([48, 66, 84, 104])
            if x + w > 1550:
                break
            mark = hit and j in (1, 3)
            out.append(f'<rect x="{x}" y="{y}" width="{w}" height="26" fill="{OCHRE if mark else SOFT}"/>')
            x += w + 14
        if hit:
            out.append(f'<path d="M1066,{y + 13} C 1010,{y + 13} 1010,{250 + i * 38} 962,{250 + i * 38}" fill="none" stroke="{OCHRE}" stroke-width="5"/>')
    for k in range(3):
        y = 250 + k * 100
        out.append(f'<path d="M{qx + 148},{qy - 20 + k * 26} C 600,{qy - 20 + k * 26} 620,{y} 678,{y}" fill="none" stroke="{NAVY}" stroke-width="5"/>')
    out.append(f'<rect x="664" y="150" width="312" height="600" fill="{BG}" stroke="{INK}" stroke-width="5"/>')
    rows = [(0.96, 0.5), (0.86, 0.62), (0.72, 0.0), (0.6, 1.0), (0.5, 0.34), (0.38, 0.0), (0.26, 1.0)]
    for i, (w, words) in enumerate(rows):
        y, full = 186 + i * 78, 252 * w
        out.append(f'<rect x="694" y="{y}" width="{full * (1 - words):.0f}" height="44" fill="{NAVY}"/>')
        out.append(f'<rect x="{694 + full * (1 - words):.0f}" y="{y}" width="{full * words:.0f}" height="44" fill="{OCHRE}"/>')
    return svg("".join(out))


def site() -> str:
    """The site itself: records on the left, the measured curve they add up to, and the level it is held against."""
    r = random.Random(3)
    out = []
    for c in range(12):
        for k in range(14):
            x, y = 130 + c * 44, 170 + k * 44
            col = NAVY if r.random() < 0.72 else SOFT
            out.append(f'<rect x="{x}" y="{y}" width="26" height="26" fill="{col}"/>')
    out.append(f'<line x1="740" y1="300" x2="1470" y2="300" stroke="{OCHRE}" stroke-width="10"/>')
    pts = [(760 + i * 62, 730 - 470 * (1 - math.exp(-i / 3.2)) + r.uniform(-16, 16)) for i in range(12)]
    out.append('<polyline points="' + " ".join(f"{x:.0f},{y:.0f}" for x, y in pts) + f'" fill="none" stroke="{INK}" stroke-width="6"/>')
    for x, y in pts:
        out.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="14" fill="{NAVY if y < 300 else RUST}"/>')
    out.append(f'<line x1="740" y1="770" x2="1470" y2="770" stroke="{INK}" stroke-width="5"/>')
    return svg("".join(out))


COVERS = {
    "site": site,
    "promotion-gate": promotion_gate,
    "verdict-dependence": verdict_dependence,
    "reviewer-record": reviewer_record,
    "code-list-revision": code_list_revision,
    "code-list-replacement": code_list_replacement,
    "kcd-revision": kcd_revision,
    "automl-search-audit": automl_search_audit,
    "legateai": legateai,
    "mloop": mloop,
    "formology": formology,
    "ironhive": ironhive,
    "honeai": honeai,
    "gil": gil,
    "u-nesting": u_nesting,
    "document-parsers": document_parsers,
    "lm-supply": lm_supply,
    "formdown": formdown,
    "lowline": lowline,
    "formbase": formbase,
    "eyu": eyu,
    "fluxindex": fluxindex,
}

if __name__ == "__main__":
    OUT.mkdir(parents=True, exist_ok=True)
    for name, fn in COVERS.items():
        (OUT / f"{name}.svg").write_text(fn(), encoding="utf-8")
        print(name)
