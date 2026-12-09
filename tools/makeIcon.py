# Draws build/icon.png (1024x1024): a 2x2 multiviewer in the app's colors.
# Plain Python, no libraries. Run: python3 tools/makeIcon.py
import struct, zlib, os

S = 1024
def hx(h): return tuple(int(h[i:i+2], 16) for i in (1, 3, 5))
BG, PANEL = hx('#121417'), hx('#1b1e23')
BOXES = [hx('#c8322f'), hx('#2f9e44'), hx('#2f6fc8'), hx('#2f6fc8')]

def in_round(x, y, x0, y0, x1, y1, r):
    if x < x0 or x >= x1 or y < y0 or y >= y1: return False
    cx = min(max(x, x0 + r), x1 - r - 1); cy = min(max(y, y0 + r), y1 - r - 1)
    return (x - cx) ** 2 + (y - cy) ** 2 <= r * r

M, R = 100, 180               # outer margin, corner radius (macOS-style tile)
G, P = 36, 190                # gap between boxes, padding inside tile
cell = (S - 2 * P - G) // 2
rects = [(P + c * (cell + G), P + r * (cell + G)) for r in range(2) for c in range(2)]

rows = bytearray()
for y in range(S):
    rows.append(0)
    for x in range(S):
        px = (0, 0, 0, 0)
        if in_round(x, y, M, M, S - M, S - M, R):
            px = BG + (255,)
            for (bx, by), col in zip(rects, BOXES):
                if in_round(x, y, bx, by, bx + cell, by + cell, 28):
                    px = col + (255,)
        rows += bytes(px)

def chunk(t, d): return struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d) & 0xffffffff)
out = os.path.join(os.path.dirname(__file__), '..', 'build', 'icon.png')
with open(out, 'wb') as f:
    f.write(b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', S, S, 8, 6, 0, 0, 0))
            + chunk(b'IDAT', zlib.compress(bytes(rows), 9)) + chunk(b'IEND', b''))
print('Wrote', os.path.normpath(out))
