"""Draw the original Setsen landscapes and collection illustrations."""

from pathlib import Path
from math import cos, sin, tau
from random import Random

from PIL import Image, ImageDraw


OUT = Path(__file__).resolve().parents[1] / 'public' / 'art'
RED, GOLD, BLUE, TEAL, PINK, CREAM = '#e94b35', '#f5b82e', '#3769b0', '#238c83', '#e77aa6', '#f3e5c8'
INK, WHITE, GREEN = '#252d45', '#fffbef', '#80b358'


class Canvas:
    def __init__(self, width, height, background=None):
        self.width = width
        self.height = height
        self.image = Image.new('RGBA', (width * 2, height * 2), background or '#00000000')
        self.draw = ImageDraw.Draw(self.image)

    def polygon(self, points, fill):
        self.draw.polygon([(round(x * 2), round(y * 2)) for x, y in points], fill)

    def line(self, points, fill, width=3):
        self.draw.line([(round(x * 2), round(y * 2)) for x, y in points], fill, width=round(width * 2), joint='curve')

    def box(self, bounds, fill, radius=0):
        self.draw.rounded_rectangle(tuple(round(i * 2) for i in bounds), radius=round(radius * 2), fill=fill)

    def ellipse(self, bounds, fill):
        self.draw.ellipse(tuple(round(i * 2) for i in bounds), fill)

    def path(self, start, curves, fill):
        points = [start]
        for ax, ay, bx, by, dx, dy in curves:
            sx, sy = points[-1]
            for index in range(1, 21):
                t = index / 20
                u = 1 - t
                points.append((u ** 3 * sx + 3 * u * u * t * ax + 3 * u * t * t * bx + t ** 3 * dx,
                               u ** 3 * sy + 3 * u * u * t * ay + 3 * u * t * t * by + t ** 3 * dy))
        self.polygon(points, fill)

    def save(self, name):
        output = self.image.resize((self.width, self.height), Image.Resampling.LANCZOS)
        output.save(OUT / f'{name}.webp', quality=89, method=5)


def shape(canvas, points, x, y, scale, fill):
    canvas.polygon([(x + a * scale, y + b * scale) for a, b in points], fill)


def mark(canvas, x, y, size, outer, inner):
    shape(canvas, [(0, -1), (.31, -.31), (1, 0), (.31, .31), (0, 1), (-.31, .31), (-1, 0), (-.31, -.31)], x, y, size, outer)
    shape(canvas, [(0, -.33), (.33, 0), (0, .33), (-.33, 0)], x, y, size, inner)


def flower(canvas, x, y, radius, petal, center):
    for index in range(6):
        angle = tau * index / 6
        px, py = x + cos(angle) * radius * .62, y + sin(angle) * radius * .62
        r = radius * .42
        canvas.ellipse((px - r, py - r, px + r, py + r), petal)
    r = radius * .35
    canvas.ellipse((x - r, y - r, x + r, y + r), center)


def cloud(canvas, x, y, scale, color):
    canvas.box((x, y + 23 * scale, x + 150 * scale, y + 65 * scale), color, 19 * scale)
    for left, top, size in [(14, 11, 48), (48, 0, 63), (92, 12, 45)]:
        canvas.ellipse((x + left * scale, y + top * scale,
                        x + (left + size) * scale, y + (top + size) * scale), color)


def horse(canvas, x, y, scale):
    def piece(points, color):
        shape(canvas, points, x, y, scale, color)

    piece([(34, 178), (59, 169), (313, 169), (326, 148), (343, 153), (324, 196),
           (88, 199), (53, 192)], '#993e32')
    piece([(80, 144), (88, 178), (112, 181), (125, 141), (248, 140), (256, 179),
           (279, 177), (293, 133), (275, 96), (69, 92)], '#d48949')
    piece([(81, 117), (63, 117), (31, 134), (10, 126), (25, 108), (63, 87),
           (103, 91), (155, 94), (197, 86), (218, 48), (221, 12), (244, 30),
           (263, 16), (275, 43), (322, 63), (309, 83), (273, 85), (260, 121),
           (245, 144), (142, 149), (83, 139)], '#e4a95c')
    piece([(244, 30), (221, 12), (218, 48), (198, 83), (211, 97), (233, 67)], '#854f38')
    piece([(122, 91), (191, 93), (193, 128), (175, 140), (136, 136), (115, 123)], RED)
    piece([(125, 96), (187, 98), (187, 108), (124, 107)], GOLD)
    mark(canvas, x + 156 * scale, y + 121 * scale, 12 * scale, CREAM, TEAL)
    piece([(275, 49), (269, 80), (311, 81), (315, 73), (280, 71), (286, 53)], RED)
    canvas.ellipse((x + 263 * scale, y + 44 * scale, x + 273 * scale, y + 54 * scale), INK)
    canvas.ellipse((x + 309 * scale, y + 65 * scale, x + 313 * scale, y + 69 * scale), INK)
    for left in [108, 252]:
        canvas.line([(x + left * scale, y + 158 * scale), (x + (left + 14) * scale, y + 157 * scale)], '#8d4e33', 4 * scale)


def ger(canvas, x, y, scale):
    def piece(points, color):
        shape(canvas, points, x, y, scale, color)

    canvas.ellipse((x - 18 * scale, y + 150 * scale, x + 285 * scale, y + 204 * scale), '#3e8170')
    canvas.box((x, y + 84 * scale, x + 265 * scale, y + 181 * scale), '#f8e6bb', 23 * scale)
    piece([(0, 99), (18, 75), (129, 25), (149, 23), (243, 70), (265, 99)], WHITE)
    piece([(0, 98), (264, 98), (264, 109), (0, 109)], '#296d76')
    piece([(1, 125), (265, 125), (265, 134), (1, 134)], RED)
    piece([(8, 151), (257, 150), (257, 157), (8, 157)], GOLD)
    for left in range(20, 250, 30):
        mark(canvas, x + left * scale, y + 120 * scale, 8 * scale, RED, WHITE)
    for dx in [38, 77, 120, 158, 191, 222]:
        canvas.line([(x + 136 * scale, y + 30 * scale), (x + dx * scale, y + 88 * scale)], '#dfb58a', 2 * scale)
    canvas.ellipse((x + 116 * scale, y + 17 * scale, x + 158 * scale, y + 39 * scale), RED)
    canvas.ellipse((x + 121 * scale, y + 17 * scale, x + 153 * scale, y + 29 * scale), '#774a49')
    canvas.box((x + 104 * scale, y + 107 * scale, x + 162 * scale, y + 180 * scale), '#4a7c91', 4 * scale)
    canvas.box((x + 111 * scale, y + 114 * scale, x + 154 * scale, y + 180 * scale), RED, 4 * scale)
    mark(canvas, x + 132 * scale, y + 142 * scale, 14 * scale, GOLD, '#884439')


def landscape(name, evening=False):
    art = Canvas(1060, 790, '#b8dce2' if not evening else '#a2d5ce')
    sky = '#fcf2d2'
    art.ellipse((685, 53, 881, 249), GOLD)
    art.ellipse((710, 78, 856, 224), '#ffcd52')
    for index in range(12):
        angle = tau * index / 12
        art.line([(783 + cos(angle) * 112, 151 + sin(angle) * 112),
                  (783 + cos(angle) * 128, 151 + sin(angle) * 128)], '#f9e992', 6)
    cloud(art, 80, 70, 1, sky)
    cloud(art, 381, 130, .67, sky)
    cloud(art, 887, 213, .69, sky)
    art.polygon([(0, 423), (199, 205), (329, 328), (487, 214), (638, 355), (801, 238), (1060, 442), (1060, 550), (0, 550)], '#699ab9')
    art.polygon([(142, 266), (199, 205), (248, 252), (221, 247), (209, 269), (190, 258), (178, 271)], '#f8eed7')
    art.polygon([(437, 264), (487, 214), (540, 264), (508, 250), (490, 269), (473, 252)], '#f8eed7')
    art.path((0, 432), [(217, 282, 293, 421, 469, 387), (677, 342, 862, 295, 1060, 405),
                       (1060, 490, 1060, 530, 1060, 590), (710, 620, 280, 601, 0, 602)], '#4b9d88')
    art.path((0, 499), [(135, 393, 369, 464, 521, 424), (751, 373, 884, 503, 1060, 453),
                       (1060, 575, 1060, 696, 1060, 789), (690, 790, 270, 790, 0, 789)], '#81ab61')
    art.path((0, 650), [(144, 495, 351, 528, 509, 584), (670, 643, 884, 530, 1060, 539),
                       (1060, 671, 1060, 743, 1060, 790), (750, 790, 390, 790, 0, 790)], '#d5ba69')
    art.path((0, 745), [(154, 640, 396, 736, 629, 677), (760, 639, 1017, 657, 1060, 615),
                       (1060, 684, 1060, 752, 1060, 790), (750, 790, 320, 790, 0, 790)], '#f2d88f')
    mark(art, 364, 111, 28, RED, CREAM)
    mark(art, 605, 174, 18, TEAL, CREAM)
    mark(art, 963, 105, 22, PINK, CREAM)
    for x, y, r in [(101, 333, 13), (573, 316, 12), (944, 369, 10), (275, 380, 13), (427, 310, 9)]:
        mark(art, x, y, r, '#f9f1d8', GOLD)
    ger(art, 548, 332 if not evening else 309, 1.47)
    art.ellipse((113, 619, 630, 719), '#a7814e')
    horse(art, 150, 378, 1.44)
    if evening:
        for x, y, s, color in [(825, 622, 52, RED), (893, 665, 41, BLUE), (946, 610, 28, TEAL)]:
            mark(art, x, y, s, color, CREAM)
    else:
        art.box((829, 581, 931, 665), '#e77aa6', 13)
        art.box((844, 594, 916, 653), '#ca5c87', 9)
        mark(art, 880, 623, 20, CREAM, RED)
        art.polygon([(910, 630), (964, 550), (1016, 630)], BLUE)
        art.polygon([(911, 630), (1016, 630), (1006, 641), (926, 642)], '#24558b')
    for index in range(10):
        x = 59 + 105 * index
        y = 732 + (index % 2) * 15
        flower(art, x, y, 13 + index % 3 * 3, [RED, PINK, TEAL, BLUE][index % 4], WHITE)
    rng = Random(28)
    for _ in range(3850):
        x, y = rng.randrange(0, 1060), rng.randrange(0, 790)
        backdrop = art.image.getpixel((x * 2, y * 2))
        amount = rng.choice([-10, -6, 8, 13])
        dot = tuple(max(0, min(255, v + amount)) for v in backdrop[:3])
        art.ellipse((x, y, x + .85, y + .85), dot)
    art.save(name)


def collection(symbol):
    c = Canvas(192, 154)
    c.ellipse((29, 122, 166, 145), '#39466628')
    if symbol in ('montessori', 'baby'):
        c.box((89, 29, 103, 126), '#a36145', 7)
        c.ellipse((83, 19, 110, 47), RED)
        for y, width, color in [(105, 125, BLUE), (84, 105, TEAL), (65, 87, GOLD), (47, 66, PINK)]:
            c.box((96 - width / 2, y, 96 + width / 2, y + 24), color, 12)
            c.line([(105, y + 6), (86 + width / 2, y + 6)], '#fff7de8b', 3)
    elif symbol == 'wood':
        horse(c, 9, 20, .5)
    elif symbol in ('thinking', 'school'):
        c.box((30, 30, 161, 133), BLUE, 13)
        c.box((40, 40, 151, 124), '#fff4d8', 9)
        for x, y, color in [(66, 64, RED), (120, 64, GOLD), (66, 103, TEAL), (120, 103, PINK)]:
            mark(c, x, y, 15, color, WHITE)
        if symbol == 'school':
            c.line([(48, 117), (145, 44)], '#bf643d', 9)
            c.ellipse((141, 37, 154, 49), GOLD)
    elif symbol in ('building', 'preschool'):
        for x, y, color in [(40, 93, RED), (96, 93, TEAL), (67, 53, GOLD), (123, 53, BLUE)]:
            c.box((x, y, x + 51, y + 36), color, 6)
            c.box((x + 7, y + 3, x + 25, y + 9), '#fff8e4a9', 3)
        c.polygon([(63, 51), (93, 18), (123, 51)], PINK)
    elif symbol == 'language':
        c.polygon([(40, 47), (86, 45), (107, 60), (138, 44), (166, 55), (162, 119), (116, 117), (100, 130), (41, 119)], BLUE)
        c.polygon([(47, 40), (87, 43), (106, 55), (129, 41), (158, 43), (157, 111), (125, 109), (105, 120), (47, 110)], WHITE)
        c.line([(106, 58), (105, 119)], '#c9b894')
        mark(c, 76, 80, 17, RED, GOLD)
        c.line([(123, 70), (145, 68), (145, 87), (123, 90)], TEAL, 4)
    elif symbol == 'math':
        c.box((34, 24, 156, 133), '#97583e', 13)
        c.box((43, 35, 147, 121), CREAM, 5)
        for y, color in [(55, RED), (77, TEAL), (99, BLUE)]:
            c.line([(44, y), (144, y)], '#694c4a', 3)
            for x in [57, 78, 101, 122]:
                c.box((x - 7, y - 8, x + 7, y + 8), color, 5)
    elif symbol == 'movement':
        c.ellipse((50, 37, 149, 135), BLUE)
        c.path((53, 83), [(59, 42, 116, 22, 139, 59), (91, 57, 100, 79, 62, 100)], PINK)
        c.path((77, 130), [(92, 69, 138, 68, 148, 77), (152, 108, 123, 147, 77, 130)], RED)
        c.line([(24, 88), (44, 80)], TEAL, 5)
        c.line([(30, 105), (48, 100)], TEAL, 5)
        mark(c, 159, 45, 14, GOLD, RED)
    elif symbol == 'art':
        c.ellipse((32, 41, 148, 127), '#e7aa65')
        c.ellipse((110, 89, 133, 111), '#714f53')
        for x, y, color in [(50, 77, TEAL), (68, 61, GOLD), (94, 59, RED), (115, 69, BLUE), (59, 102, PINK)]:
            c.ellipse((x - 8, y - 8, x + 8, y + 8), color)
        c.line([(132, 87), (159, 30)], RED, 10)
        c.polygon([(128, 82), (138, 88), (126, 112), (116, 116), (115, 104)], INK)
    elif symbol == 'heritage':
        ger(c, 27, 21, .53)
        mark(c, 155, 40, 16, RED, GOLD)
    else:
        c.box((38, 62, 151, 126), TEAL, 11)
        c.box((32, 57, 156, 77), BLUE, 8)
        c.box((68, 35, 82, 61), PINK, 3)
        c.box((92, 28, 106, 62), RED, 3)
        c.box((116, 22, 131, 61), GOLD, 3)
        mark(c, 95, 101, 22, CREAM, RED)
    c.save(symbol)


if __name__ == '__main__':
    OUT.mkdir(parents=True, exist_ok=True)
    landscape('steppe')
    landscape('heritage-landscape', evening=True)
    for icon in ('montessori', 'wood', 'thinking', 'building', 'language', 'math', 'movement',
                 'art', 'heritage', 'learning', 'baby', 'preschool', 'school'):
        collection(icon)
