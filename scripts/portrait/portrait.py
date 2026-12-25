"""Puts Nahian's portrait on pure black and works out its depth: python scripts/portrait/portrait.py photo.png public/hero"""
import cv2, numpy as np, mediapipe as mp, sys
from scipy import ndimage as nd
from scipy.interpolate import griddata
img = cv2.imread(sys.argv[1])[:, :, :3]; H, W = img.shape[:2]; rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB); OUT = sys.argv[2]
with mp.solutions.face_mesh.FaceMesh(static_image_mode=True, refine_landmarks=True) as fm: P = np.array([[p.x * W, p.y * H, -p.z * W] for p in fm.process(rgb).multi_face_landmarks[0].landmark])
with mp.solutions.selfie_segmentation.SelfieSegmentation(model_selection=0) as s: seg = s.process(rgb).segmentation_mask
gc = np.where(seg > .9, 1, np.where(seg > .5, 3, np.where(seg > .08, 2, 0))).astype(np.uint8)
cv2.grabCut(img, gc, None, np.zeros((1, 65)), np.zeros((1, 65)), 4, cv2.GC_INIT_WITH_MASK)
m = ((gc == 1) | (gc == 3)); lab, _ = nd.label(m); m = nd.binary_fill_holes(lab == np.argmax(np.bincount(lab.ravel())[1:]) + 1)
soft = np.clip(cv2.GaussianBlur(m.astype(np.float32), (0, 0), 4) * 2 - 1, 0, 1); soft = cv2.GaussianBlur(soft, (0, 0), 1.2)
Y, X = np.mgrid[0:H, 0:W].astype(np.float32)
fade = np.clip(X / 210, 0, 1) * np.clip((W - X) / 210, 0, 1) * np.clip((H - Y) / 230, 0, 1); fade = fade * fade * (3 - 2 * fade)
back = np.array([50, 42, 36], np.float32)
rim_ = np.clip(1 - nd.distance_transform_edt(m) / 14, 0, 1)[:, :, None]; dark = img.max(2, keepdims=True) < 110      # take the grey backdrop out of the hair's edge
out = np.clip(img.astype(np.float32) - back * rim_ * dark, 0, 255) * (soft * fade)[:, :, None]
cv2.imwrite(OUT + '/nahian.webp', np.clip(out, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90])
fw = P[454, 0] - P[234, 0]; rim = P[[10, 234, 454, 152], 2].mean(); e = np.argwhere(m ^ nd.binary_erosion(m)); chin = P[152, 1]
oval = P[[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109], :2]
ins = np.zeros((H, W), np.uint8); cv2.fillPoly(ins, [oval.astype(np.int32)], 1); away = nd.distance_transform_edt(1 - ins)
e = e[(away[e[:, 0], e[:, 1]] > 34)][::10]; z = np.where(e[:, 0] > chin, rim - fw * .2, rim - fw * .36)
D = griddata(np.vstack([P[:468, :2], e[:, ::-1]]), np.r_[P[:468, 2], z], (X, Y), method='linear'); D = np.where(np.isfinite(D) & m, np.nan_to_num(D), rim - fw * .4)
D = cv2.GaussianBlur(D.astype(np.float32), (0, 0), 9); D = (D - D.min()) / np.ptp(D)
cv2.imwrite(OUT + '/depth.webp', cv2.resize((D * 255).astype(np.uint8), (W // 2, H // 2)), [cv2.IMWRITE_WEBP_QUALITY, 90]); print(W, H)
