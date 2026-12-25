"""Turns a photo of Nahian into 66,000 lit 3D dots: python scripts/portrait/dots.py photo.jpg public/hero/nahian.bin"""
import cv2, numpy as np, mediapipe as mp, sys
from scipy import ndimage as nd
from scipy.interpolate import griddata
rng = np.random.default_rng(7)
SRC, OUT = sys.argv[1], sys.argv[2]
img = cv2.imread(SRC)[:, :, :3]; H, W = img.shape[:2]
def landmarks(im):
    with mp.solutions.face_mesh.FaceMesh(static_image_mode=True, refine_landmarks=True) as fm:
        return fm.process(cv2.cvtColor(im, cv2.COLOR_BGR2RGB)).multi_face_landmarks[0].landmark
# level the head and make room above hair that the photo crops
q = landmarks(img); tilt = np.degrees(np.arctan2((q[263].y - q[33].y) * H, (q[263].x - q[33].x) * W)) * .8
UP = 300; big = cv2.copyMakeBorder(img, UP, 0, 0, 0, cv2.BORDER_REFLECT); c0 = ((q[1].x * W), q[152].y * H + UP)
R = cv2.getRotationMatrix2D(c0, tilt, 1); img = cv2.warpAffine(big, R, (W, H + UP), borderMode=cv2.BORDER_REPLICATE)
real = cv2.warpAffine(np.vstack([np.zeros((UP, W), np.uint8), np.ones((H, W), np.uint8)]), R, (W, H + UP), flags=cv2.INTER_NEAREST) > 0
H += UP; rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
lm = landmarks(img)
P = np.array([[p.x * W, p.y * H, -p.z * W] for p in lm])            # +z toward the viewer
with mp.solutions.selfie_segmentation.SelfieSegmentation(model_selection=0) as s:
    seg = s.process(rgb).segmentation_mask
gc = np.where(seg > .9, cv2.GC_FGD, np.where(seg > .5, cv2.GC_PR_FGD, np.where(seg > .08, cv2.GC_PR_BGD, cv2.GC_BGD))).astype(np.uint8)
cv2.grabCut(img, gc, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK)
mask = ((gc == 1) | (gc == 3)).astype(np.uint8); mask = cv2.morphologyEx(mask, cv2.MORPH_CLOSE, np.ones((9, 9))); lab, n = nd.label(mask); mask = lab == np.argmax(np.bincount(lab.ravel())[1:]) + 1; mask = nd.binary_fill_holes(mask)
# round off the crown where the photo runs out
yy, xx = np.mgrid[0:H, 0:W]; fw0 = np.linalg.norm(P[454, :2] - P[234, :2]); mid = (P[454, 0] + P[234, 0]) / 2 + fw0 * .03; hy = P[10, 1] + fw0 * .12
nz = lambda k: (lambda q: (q - q.mean()) / q.std())(nd.gaussian_filter(rng.random((H, W)), k)); rough = 1 + .016 * nz(11) + .011 * nz(26)
crown = (np.abs(xx - mid) / (fw0 * .81 * rough)) ** 2.05 + (np.abs(yy - hy) / (fw0 * .80 * rough)) ** 2.05 < 1
mask = np.where(yy < hy, crown & (mask | ~real | (np.abs(xx - mid) < fw0 * .6)), mask)
# the raised selfie arm becomes a normal shoulder: mirror the other side
c1 = int(mid); d = np.minimum(np.abs(xx - c1), c1 - 1); mirror = mask[yy, np.clip(c1 - d, 0, W - 1)]
mask = np.where((yy > P[152, 1] - fw0 * .35) & (xx > c1 + fw0 * .48), mirror, mask)
# widen the picture so the shoulders carry on past the photo's edge
PAD = 330; w2 = W + 2 * PAD
M = np.zeros((H, w2), bool); M[:, PAD:PAD + W] = mask
def edge(col): return np.argmax(mask[:, col]) if mask[:, col].any() else H
for side in (0, 1):
    y0 = edge(6 if side == 0 else W - 7); y1 = edge(90 if side == 0 else W - 91); slope = max(.25, (y0 - y1) / 84)
    for k in range(PAD):
        y = int(y0 + slope * k + (k / 150) ** 2 * 95); c = PAD - 1 - k if side == 0 else PAD + W + k
        if y < H and mask[:, 6 if side == 0 else W - 7].any(): M[y:, c] = True
lum = cv2.cvtColor(img, cv2.COLOR_BGR2LAB)[:, :, 0].astype(np.uint8)
loc = cv2.createCLAHE(3.0, (10, 10)).apply(lum).astype(float) / 255; L = lum.astype(float) / 255
yy, xx = np.mgrid[0:H, 0:W]
suit = np.clip((yy - (P[152, 1] + 40)) / 90, 0, 1) * (L < .28)
hair = (L < .33) & (yy < P[1, 1]) & (yy < H)
fine = cv2.createCLAHE(1.6, (6, 6)).apply(lum).astype(float) / 255
g1 = cv2.GaussianBlur(L, (0, 0), 1.2); detail = g1 - cv2.GaussianBlur(L, (0, 0), 7)
curls = np.clip((L - cv2.GaussianBlur(L, (0, 0), 14)) * 5 + .30, .10, 1)
skin_t = np.clip(fine * .92 + detail * 1.5, 0, 1)
soft = cv2.GaussianBlur((hair & (yy < P[33, 1] + 40)).astype(float), (0, 0), 3); suit = cv2.GaussianBlur(suit.astype(float), (0, 0), 3)
brow = np.zeros((H, W), np.uint8)
for ids in ((70, 63, 105, 66, 107, 55, 65, 52, 53, 46), (300, 293, 334, 296, 336, 285, 295, 282, 283, 276), (33, 246, 161, 160, 159, 158, 157, 173, 133, 155, 154, 153, 145, 144, 163, 7), (263, 466, 388, 387, 386, 385, 384, 398, 362, 382, 381, 380, 374, 373, 390, 249)):
    cv2.fillPoly(brow, [cv2.convexHull(np.round(P[list(ids), :2]).astype(np.int32))], 1)
keep = cv2.GaussianBlur(cv2.dilate(brow, np.ones((15, 15))).astype(float), (0, 0), 4); soft *= 1 - keep
tone = skin_t * (1 - soft) + curls * soft
tone = tone * (1 - suit) + suit * np.clip(.13 + (loc - .3) * .55, .05, .5)
T = np.full((H, w2), .16); T[:, PAD:PAD + W] = tone; T[:, :PAD] = T[:, PAD:PAD + 1] * .5 + .08; T[:, PAD + W:] = T[:, PAD + W - 1:PAD + W] * .5 + .08
T = cv2.GaussianBlur(T, (0, 0), .8); T = np.clip(T + np.exp(-nd.distance_transform_edt(M) / 4) * .16 * M * (T < .4), 0, 1)
# depth: face mesh inside its oval, rounded head, neck and shoulders around it
oval = P[[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109]]
Y, X = np.mgrid[0:H, 0:w2]; X = X - PAD
face = griddata(P[:468, :2], P[:468, 2], (X, Y), method='linear')
fw = P[454, 0] - P[234, 0]; cx = (P[454, 0] + P[234, 0]) / 2; top = np.argmax(mask.any(1)); chin = P[152, 1]
cy = (top + chin) / 2; rx, ry = fw * .72, (chin - top) / 2 * 1.06
rim = np.mean(oval[:, 2])
e = 1 - ((X - cx) / rx) ** 2 - ((Y - cy) / ry) ** 2
head = rim - fw * .30 + np.sqrt(np.clip(e, 0, None)) * fw * .72
neck = rim - fw * .42 + np.sqrt(np.clip(1 - ((X - cx) / (fw * .47)) ** 2, 0, None)) * fw * .34
sh = rim - fw * .62 + np.sqrt(np.clip(1 - ((X - cx) / (fw * 1.9)) ** 2, 0, None)) * fw * .52 + np.clip((Y - chin) / (H - chin), 0, 1) * fw * .28
body = np.where(Y > chin - 10, np.maximum(neck * 1.0, sh), head); body = np.where((e <= 0) & (Y <= chin - 10), rim - fw * .36, body); body = np.where((Y > chin - fw * .45) & (np.abs(X - cx) < fw * .47), np.maximum(body, neck), body)
inside = np.zeros((H, w2), np.uint8); cv2.fillPoly(inside, [np.round(oval[:, :2] + [PAD, 0]).astype(np.int32)], 1)
a = np.clip(nd.distance_transform_edt(inside) / 26, 0, 1)
# above the jaw, stretch one skin from the face mesh out to the edge of the head
edgepx = np.argwhere(mask ^ nd.binary_erosion(mask)); away = nd.distance_transform_edt(1 - inside)[:, PAD:PAD + W]; edgepx = edgepx[(edgepx[:, 0] < P[152, 1] - fw * .45) & (away[edgepx[:, 0], edgepx[:, 1]] > 34)][::12]
pts = np.vstack([P[:468, :2], edgepx[:, ::-1]]); zs = np.r_[P[:468, 2], np.full(len(edgepx), rim - fw * .36)]
skin = griddata(pts, zs, (X, Y), method='linear'); hairpad = np.zeros((H, w2)); hairpad[:, PAD:PAD + W] = hair & mask; hairpad = cv2.GaussianBlur(hairpad, (0, 0), 14) * fw * .07
up = np.isfinite(skin) & ((inside > 0) | (Y < P[152, 1] - fw * .45)); D = np.where(up, np.nan_to_num(skin) + hairpad, body); D = cv2.GaussianBlur(D, (0, 0), 4)
rimw = (1 - np.clip(nd.distance_transform_edt(inside) / 26, 0, 1)) * (Y < P[152, 1] - fw * .12) * M; Mf = M.astype(float); Ds = cv2.GaussianBlur(D * Mf, (0, 0), 15) / np.maximum(cv2.GaussianBlur(Mf, (0, 0), 15), 1e-3); D = D * (1 - rimw) + Ds * rimw
D += (T - cv2.GaussianBlur(T, (0, 0), 9)) * fw * .10 * (1 - a) * (Y < chin)      # curls stand out
S = 4.6 / (H - top); ux = lambda x: (x - cx) * S; uy = lambda y: 1.95 - (y - top) * S; uz = lambda z: (z - rim) * S * .72
gx = nd.gaussian_filter(D, 2, order=(0, 1)); gy = nd.gaussian_filter(D, 2, order=(1, 0)); nrm = np.dstack([-gx, gy, np.ones_like(D)]); nrm /= np.linalg.norm(nrm, axis=2, keepdims=True)
# glasses: a curved band in front of the eyes
ey = (P[33, 1] + P[263, 1]) / 2; g = []; half = fw * .485; wrap = .34 / half
zf = max(P[33, 2], P[263, 2], P[168, 2]) + fw * .085
def band(x, y, lift, part): z = zf - wrap * x * x * 1.0 + lift; nx = 2 * wrap * x; l = np.hypot(nx, 1); g.append([ux(cx + x) + rng.normal() * .003, uy(y), uz(z) + rng.normal() * .003, nx / l, 0, 1 / l, part])
hi = lambda x: ey - fw * .15 + fw * .04 * (x / half) ** 2; lo = lambda x: ey + fw * .15 - fw * .10 * np.exp(-(x / (fw * .07)) ** 2) - fw * .05 * (x / half) ** 4
for i in range(1080): x = rng.uniform(-half, half); band(x, hi(x) + rng.random() ** 2 * fw * .028, 2, 3)
for i in range(560): x = rng.uniform(-half, half); band(x, lo(x), 1, 3)
for x in (-half, half):
    for i in range(80): band(x, rng.uniform(hi(x), lo(x)), 0, 3)
for i in range(1500): x = rng.uniform(-half, half); band(x, rng.uniform(hi(x), lo(x)), 0, 4)
for s in (-1, 1):
    for i in range(90): k = rng.random(); x = s * (half + fw * .02 * k); g.append([ux(cx + x), uy(hi(half) + fw * .03), uz(zf - wrap * half ** 2 - fw * .42 * k), s, 0, .2, 3])
g = np.array(g); N = 66000 - len(g)
# where the dots go: denser on bright skin, edges and eyes
ed = np.hypot(nd.gaussian_filter(T, 1.4, order=(0, 1)), nd.gaussian_filter(T, 1.4, order=(1, 0)))
near = np.zeros((H, w2)); near[:, :] = np.exp(-(((X - cx) / (fw * .70)) ** 2 + ((Y - (ey + chin) / 2) / (fw * .85)) ** 2) * 1.0)
hw = np.zeros((H, w2)); hw[:, PAD:PAD + W] = hair & mask; hw = cv2.GaussianBlur(hw, (0, 0), 4)
print('top', np.argmax(mask.any(1)), 'chin', P[152, 1], 'fw', fw)
w = (.05 + T ** 1.05) * (.42 + .35 * np.pad(soft, ((0, 0), (PAD, PAD))) + 1.9 * near) * M
for k in (33, 133, 263, 362): w *= 1 + .8 * np.exp(-((X - P[k, 0]) ** 2 + (Y - P[k, 1]) ** 2) / (fw * .07) ** 2)
fade = np.clip((X + PAD) / 190, 0, 1) * np.clip((W + PAD - X) / 190, 0, 1) * np.clip((H - Y) / 60, 0, 1) ** .6; w *= fade
def diffuse(w, n):
    d = np.pad(w / w.sum() * n, 1); hits = []
    for y in range(1, d.shape[0] - 1):
        go = range(1, d.shape[1] - 1) if y % 2 else range(d.shape[1] - 2, 0, -1); f = 1 if y % 2 else -1; row, nxt = d[y].tolist(), d[y + 1].tolist()
        if d[y].max() < 1e-9: continue
        for x in go:
            v = row[x]; hit = v > .5 + (rng.random() - .5) * .25 if v > .2 else False; e = v - hit
            if hit: hits.append((y - 1, x - 1))
            if e: row[x + f] += e * .4375; nxt[x - f] += e * .1875; nxt[x] += e * .3125; nxt[x + f] += e * .0625
        d[y + 1] = nxt
    return np.array(hits)
K = 2                                                   # finer grid than the photo, so dense areas don't line up
wk = np.clip(cv2.resize(w, None, fx=K, fy=K, interpolation=cv2.INTER_LINEAR), 0, None)
hit = diffuse(wk, N); hit = hit[rng.permutation(len(hit))]
if len(hit) < N: hit = np.vstack([hit, hit[:N - len(hit)] + 1])
hit = np.clip(hit[:N], 0, [H * K - 1, w2 * K - 1]); fy, fx = (hit[:, 0] + rng.random(N)) / K, (hit[:, 1] + rng.random(N)) / K
iy, ix = np.minimum(fy.astype(int), H - 1), np.minimum(fx.astype(int), w2 - 1); px, py = fx - PAD, fy
xyz = np.column_stack([ux(px), uy(py), uz(D[iy, ix])]); nn = nrm[iy, ix]; tn = np.clip(.30 + T[iy, ix] * .72, 0, 1)
part = np.ones(N); allp = np.vstack([xyz, g[:, :3]]); alln = np.vstack([nn, g[:, 3:6]]); part = np.r_[part, g[:, 6]]; tn = np.r_[tn, np.full(len(g), .7)]
o = rng.permutation(66000); allp, alln, part, tn = allp[o], alln[o], part[o], tn[o]
print('range', allp.min(0), allp.max(0), 'glasses', len(g))
with open(OUT, 'wb') as f:
    f.write(np.round(allp / 5 * 32767).astype('<i2').tobytes()); f.write(np.round(alln * 127).astype('i1').tobytes()); f.write(np.round(np.clip(tn, 0, 1) * 255).astype('u1').tobytes()); f.write(part.astype('u1').tobytes())
