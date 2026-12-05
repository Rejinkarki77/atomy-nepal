"""
Atomy Essence Nepal: the cream pour for the home page intro, rendered with Blender (Cycles).

Renders the thick cream stream, its coiling and the filling jar as transparent PNG frames that the website
overlays on its 3D jar while the jar holds still during the pour (js/hero-intro.js). The jar itself is a
holdout here (an invisible cut-out with exactly the website jar's shape), so its front wall hides the cream
inside it and it still casts shadows onto the cream.

Run with Blender's Python module (pip install bpy==5.2.5) or Blender itself:
    python cream_pour.py --out frames/              (all frames)
    python cream_pour.py --out frames/ --frames 10,24,42
"""
import argparse
import math
import os
import sys

import bpy
import numpy as np

# ----------------------------------------------------------------------------------------------
# Jar measurements: identical to tools/hero-intro/hero-intro.src.js (units = photo pixels)
# ----------------------------------------------------------------------------------------------
R = 314.0
T3 = math.radians(3)
H = (1159 - 537 - 2 * R * math.sin(T3)) / math.cos(T3)
YS = (1159 - 772) / math.cos(T3)
RN = R * 0.905
RNI = R * 0.83
YN = YS + 0.58 * (H - YS)
YF = 80.0
RB = 30.0
TILT = math.radians(22)          # the jar leans 22 degrees toward the camera while it is filled

# Frames: t (seconds of the intro timeline) = T0 + i / FPS
FPS = 24
T0 = 1.80
NFRAMES = 60                      # 1.80 s .. 4.26 s; the website holds the last frame until the lid closes
# Output frame: 600 x 1110 px, 1 px per unit, covering x -300..300 and y 355..1465 around the jar axis
PX_PER_UNIT = 1.0
RES_X, RES_Y = 600, 1110
FRAME_W, FRAME_H = RES_X / PX_PER_UNIT, RES_Y / PX_PER_UNIT
FRAME_BOTTOM = 355.0
FRAME_CY = FRAME_BOTTOM + FRAME_H / 2

# Pour timeline (same windows as the website)
HEAD = (1.82, 2.12)
FILL = (2.0, 3.6)
THIN = (3.0, 3.3)
TAIL = (3.28, 3.7)
SWIRL0 = 2.85                     # rope laid after this builds the final swirl
SETTLE = (3.65, 4.2)

S = 0.01                          # Blender units per photo pixel


def clamp(v, a, b):
    return max(a, min(b, v))


def prog(t, w):
    return clamp((t - w[0]) / (w[1] - w[0]), 0.0, 1.0)


def smooth(p):
    return p * p * (3 - 2 * p)


def ease_out(p):
    return 1 - (1 - p) ** 3


def ease_in(p):
    return p * p


# ----------------------------------------------------------------------------------------------
# Physics-flavoured pour model
# ----------------------------------------------------------------------------------------------
V0 = 900.0                        # rope speed where it lands (units / s)
R_TOP = RNI * 0.30                # stream radius at the top of the frame
R_BOT = RNI * 0.205               # stream radius where it lands (it thins as it falls)
RC0 = 64.0                        # coil radius of the folding rope
L_SINK = 2 * math.pi * RC0 * 1.55 # older coils melt into the cream after ~1.5 turns
SWIRL_LEN = 600.0                 # rope length that builds the final swirl (set at start from the pour)
SWIRL_H = R * 0.3                 # swirl height above the surface


def flow(t):
    """relative flow 1 → 0.62 while the pour slows down"""
    return 1 - 0.38 * smooth(prog(t, THIN))


def fill_level(t):
    return YN - 240 + (233) * ease_out(prog(t, FILL))


def laid_length(t):
    """rope length that has landed by time t (numerical integral of the landing speed)"""
    if t <= HEAD[1]:
        return 0.0
    n = 200
    ts = np.linspace(HEAD[1], min(t, TAIL[1]), n)
    v = np.array([V0 * flow(x) for x in ts])
    return float(np.trapezoid(v, ts)) if hasattr(np, 'trapezoid') else float(np.trapz(v, ts))


def time_of_length(s, cache={}):
    key = round(s, 1)
    if key in cache:
        return cache[key]
    lo, hi = HEAD[1], TAIL[1]
    for _ in range(40):
        mid = (lo + hi) / 2
        if laid_length(mid) < s:
            lo = mid
        else:
            hi = mid
    cache[key] = (lo + hi) / 2
    return cache[key]


S_SWIRL = None   # rope length when the swirl phase starts (computed at start)


def _rc_swirl(u):
    """coil radius while the swirl builds: a wide flat first ring, then it tightens to a soft tip"""
    widen = 1 + 0.45 * smooth(min(1.0, u / 0.16))
    return RC0 * widen * (1 - u) ** 0.8 + 3 * smooth(min(1.0, u / 0.2))


def laid_point(s, t, s_now):
    """position (jar-local, Blender axes: x, y horizontal, z up) and radius of the rope laid at length s"""
    tau = time_of_length(s)                        # when this bit landed
    r = R_BOT * math.sqrt(flow(tau))
    surf = fill_level(t)
    # older coils melt into the cream; once the swirl starts, everything before it settles under the surface
    melt = max(0.0, s_now - s) / L_SINK
    if s < S_SWIRL:
        melt += smooth(prog(t, (SWIRL0 + 0.08, TAIL[1] + 0.25)))
    sink = min(1.0, melt) * (2.5 * r)
    if s < S_SWIRL:
        ang = s / RC0
        rc = RC0
        z = surf + 0.62 * r - sink
    else:
        u = clamp((s - S_SWIRL) / SWIRL_LEN, 0, 1)
        rc = _rc_swirl(u)
        ang = S_SWIRL / RC0 + _swirl_angle(u)
        fade = 1 - smooth(min(1.0, u / 0.14))           # leaves the melting coil quickly, then lies flat
        z = surf + 0.56 * r + SWIRL_H * (u ** 1.45) - sink * fade
        st = smooth(prog(t, SETTLE))
        z -= st * 0.07 * SWIRL_H * (u ** 1.45)        # settles a little
        rc *= 1 + 0.05 * st
        r *= 1 + 0.06 * st
    return np.array([rc * math.cos(ang), rc * math.sin(ang), z]), r


def _swirl_angle(u, n=120):
    if u <= 0:
        return 0.0
    us = np.linspace(0, u, n)
    rc = np.array([_rc_swirl(x) for x in us])
    return float(np.trapezoid(1 / rc, us) * SWIRL_LEN)


def to_world(p):
    """jar-local → world (jar tilted toward the camera, which looks along +Y)"""
    c, s = math.cos(TILT), math.sin(TILT)
    x, y, z = p
    return np.array([x, y * c - z * s, y * s + z * c])


def rope_path(t):
    """polyline (world) and radii of the whole visible rope at time t, or None"""
    if t < HEAD[0] or t >= TAIL[1] + 0.001 and laid_length(t) <= 0:
        return None
    top = FRAME_BOTTOM + FRAME_H + 40                # above the frame
    s_now = laid_length(t)
    pts, rad = [], []
    falling = t < TAIL[1]
    # ---- the falling column
    if falling:
        if t < HEAD[1]:
            head_p = ease_in(prog(t, HEAD))
            imp_world = to_world(np.array([0.0, 0.0, fill_level(t)]))
            bottom = top + (imp_world[2] - top) * head_p
            imp = None
        else:
            imp_local, r_imp = laid_point(s_now, t, s_now)
            imp = to_world(imp_local)
            bottom = imp[2]
        tail_p = prog(t, TAIL) ** 2.4
        z_top = top + (bottom - top) * tail_p
        n = 70
        x_axis = 0.0
        y_axis = to_world(np.array([0.0, 0.0, fill_level(t)]))[1]
        for i in range(n):
            q = i / (n - 1)
            z = z_top + (bottom - z_top) * q
            # thins as it accelerates; gentle flow bulges travel down
            fall = clamp((top - z) / (top - bottom + 1e-6), 0, 1)
            r = (R_TOP + (R_BOT - R_TOP) * math.sqrt(fall)) * math.sqrt(flow(t))
            r *= 1 + 0.03 * math.sin(2 * math.pi * (z / 260.0 + 2.1 * t)) + 0.015 * math.sin(2 * math.pi * (z / 97.0 + 3.3 * t) + 1.3)
            sway = 6 * math.sin(2 * math.pi * (z / 900.0 - 0.6 * t)) * fall
            p = np.array([x_axis + sway, y_axis, z])
            if imp is not None:
                # the last part bends smoothly into the coil
                bend = smooth(clamp((q - 0.78) / 0.22, 0, 1))
                p = p * (1 - bend) + np.array([imp[0], imp[1], z]) * bend
            pts.append(p)
            rad.append(r)
        if t >= HEAD[1]:
            # rounded thread where the tail detaches
            if tail_p > 0:
                for i in range(len(rad)):
                    q2 = i / max(1, len(rad) - 1)
                    rad[i] *= 0.1 + 0.9 * smooth(clamp((q2 - 0.15) / 0.75, 0, 1)) ** 1.6   # thin thread, never zero
        else:
            # rounded head while it falls
            for i in range(1, 6):
                rad[-i] *= math.sqrt(max(0.0, 1 - ((6 - i) / 6) ** 2)) if i < 6 else 1
    # ---- the laid rope (newest first), from the landing point back into the cream
    if s_now > 0:
        s_old = 0.0 if s_now >= S_SWIRL + 1 else max(0.0, s_now - (L_SINK + 60))
        if s_now > S_SWIRL:
            s_old = max(0.0, S_SWIRL - (L_SINK + 60))
        ns = max(2, int((s_now - s_old) / 9))
        lp, lr = [], []
        for i in range(ns):
            s = s_now - (s_now - s_old) * i / (ns - 1)
            p, r = laid_point(s, t, s_now)
            lp.append(to_world(p))
            lr.append(r)
        if falling and t >= HEAD[1]:
            pts += lp[1:]
            rad += lr[1:]
        else:
            # pour has ended: the swirl's top end gets a soft curled tip
            lr[0] *= 0.55
            pts = lp
            rad = lr
    if len(pts) < 2:
        return None
    return np.array(pts), np.array(rad)


# ----------------------------------------------------------------------------------------------
# Geometry builders
# ----------------------------------------------------------------------------------------------
def tube_mesh(P, Rr, M=28):
    """tube along polyline P (n x 3) with radii Rr, parallel-transport frames, rounded ends"""
    P = np.asarray(P, float)
    Rr = np.maximum(np.asarray(Rr, float), 0.5)
    keep = np.concatenate([[True], np.linalg.norm(np.diff(P, axis=0), axis=1) > 1e-4])
    P, Rr = P[keep], Rr[keep]
    # rounded caps: extend both ends along the tangent with a quarter-circle radius profile
    def cap(end_p, tan, r, k=5):
        ps, rs = [], []
        for j in range(1, k + 1):
            a = (j / k) * math.pi / 2
            ps.append(end_p + tan * r * math.sin(a))
            rs.append(r * math.cos(a) + 1e-3)
        return ps, rs
    t0 = P[0] - P[1]; t0 /= np.linalg.norm(t0) + 1e-9
    t1 = P[-1] - P[-2]; t1 /= np.linalg.norm(t1) + 1e-9
    c0p, c0r = cap(P[0], t0, Rr[0])
    c1p, c1r = cap(P[-1], t1, Rr[-1])
    P = np.vstack([np.array(c0p[::-1]), P, np.array(c1p)])
    Rr = np.concatenate([np.array(c0r[::-1]), Rr, np.array(c1r)])
    n = len(P)
    T = np.gradient(P, axis=0)
    T /= np.linalg.norm(T, axis=1)[:, None] + 1e-9
    ref = np.array([0.0, 0.0, 1.0]) if abs(T[0][2]) < 0.9 else np.array([1.0, 0.0, 0.0])
    N = np.cross(T[0], ref); N /= np.linalg.norm(N)
    normals = [N]
    for i in range(1, n):
        v = np.cross(T[i - 1], T[i])
        sv = np.linalg.norm(v)
        if sv > 1e-8:
            v /= sv
            ang = math.acos(clamp(float(np.dot(T[i - 1], T[i])), -1, 1))
            Nn = normals[-1]
            Nn = Nn * math.cos(ang) + np.cross(v, Nn) * math.sin(ang) + v * np.dot(v, Nn) * (1 - math.cos(ang))
            normals.append(Nn / (np.linalg.norm(Nn) + 1e-9))
        else:
            normals.append(normals[-1])
    Nm = np.array(normals)
    B = np.cross(T, Nm)
    a = np.linspace(0, 2 * math.pi, M, endpoint=False)
    ca, sa = np.cos(a), np.sin(a)
    verts = (P[:, None, :] + Rr[:, None, None] * (ca[None, :, None] * Nm[:, None, :] + sa[None, :, None] * B[:, None, :])).reshape(-1, 3)
    faces = []
    for i in range(n - 1):
        for j in range(M):
            a0 = i * M + j; a1 = i * M + (j + 1) % M
            b0 = a0 + M; b1 = a1 + M
            faces.append((a0, a1, b1, b0))
    # close the ends
    faces.append(tuple(range(M))[::-1])
    faces.append(tuple(range((n - 1) * M, n * M)))
    return verts, faces


def surface_mesh(t, impact_xy):
    """cream surface inside the jar (jar-local, Blender axes), rings x segments"""
    rings, segs = 40, 96
    lev = fill_level(t)
    verts = [(0.0, 0.0, 0.0)]
    rmax = RNI - 1.0
    pour = 1.0 if HEAD[1] < t < TAIL[1] else max(0.0, 1 - (t - TAIL[1]) / 0.5)
    for i in range(1, rings + 1):
        r = rmax * (i / rings) ** 0.8
        for j in range(segs):
            a = 2 * math.pi * j / segs
            x, y = r * math.cos(a), r * math.sin(a)
            rn = r / RNI
            h = 0.012 * R * rn ** 6                                       # meniscus at the wall
            if impact_xy is not None:
                d = math.hypot(x - impact_xy[0], y - impact_xy[1]) / RNI
                h += R * 0.035 * math.exp(-(d / 0.32) ** 2) * pour       # cream piling where it lands
                h += R * 0.009 * math.sin(13 * d - 8 * t) * math.exp(-d * 2.0) * pour   # soft rings
                h += R * 0.004 * math.sin(5 * math.atan2(y - impact_xy[1], x - impact_xy[0]) + 7 * d - 3 * t) * math.exp(-d * 1.6) * pour   # folds
            verts.append((x, y, h))
    verts = np.array(verts)
    verts[:, 2] += lev
    faces = []
    for j in range(segs):
        faces.append((0, 1 + j, 1 + (j + 1) % segs))
    for i in range(rings - 1):
        for j in range(segs):
            a0 = 1 + i * segs + j; a1 = 1 + i * segs + (j + 1) % segs
            b0 = a0 + segs; b1 = a1 + segs
            faces.append((a0, b0, b1, a1))
    return verts, faces


def lathe(profile, segs=128):
    verts, faces = [], []
    m = len(profile)
    for j in range(segs):
        a = 2 * math.pi * j / segs
        for (r, y) in profile:
            verts.append((r * math.cos(a), r * math.sin(a), y))
    for j in range(segs):
        j2 = (j + 1) % segs
        for i in range(m - 1):
            faces.append((j * m + i, j2 * m + i, j2 * m + i + 1, j * m + i + 1))
    return np.array(verts), faces


def arc(cx, cy, r, a0, a1, n):
    return [(cx + r * math.cos(a0 + (a1 - a0) * i / n), cy + r * math.sin(a0 + (a1 - a0) * i / n)) for i in range(n + 1)]


# ----------------------------------------------------------------------------------------------
# Scene
# ----------------------------------------------------------------------------------------------
def make_mesh_obj(name, verts, faces, mat=None, parent=None):
    me = bpy.data.meshes.new(name)
    me.from_pydata([tuple(v * S) for v in np.asarray(verts)], [], faces)
    me.update()
    me.shade_smooth()
    ob = bpy.data.objects.new(name, me)
    bpy.context.scene.collection.objects.link(ob)
    if mat:
        ob.data.materials.append(mat)
    if parent:
        ob.parent = parent
    return ob


def replace_mesh(ob, verts, faces):
    old = ob.data
    me = bpy.data.meshes.new(ob.name)
    me.from_pydata([tuple(v * S) for v in np.asarray(verts)], [], faces)
    me.update()
    me.shade_smooth()
    for m in old.materials:
        me.materials.append(m)
    ob.data = me
    bpy.data.meshes.remove(old)


def build_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    sc.cycles.device = 'CPU'
    sc.cycles.samples = 128
    sc.cycles.use_adaptive_sampling = True
    sc.cycles.adaptive_threshold = 0.008
    sc.cycles.use_denoising = True
    sc.cycles.max_bounces = 8
    sc.cycles.diffuse_bounces = 3
    sc.cycles.glossy_bounces = 3
    sc.cycles.transmission_bounces = 2
    sc.cycles.volume_bounces = 0
    sc.render.film_transparent = True
    sc.render.resolution_x, sc.render.resolution_y = RES_X, RES_Y
    sc.render.resolution_percentage = 100
    sc.render.image_settings.file_format = 'PNG'
    sc.render.image_settings.color_mode = 'RGBA'
    sc.view_settings.view_transform = 'Standard'
    sc.view_settings.look = 'None'
    sc.view_settings.exposure = 0.25

    # world: soft daylight with a cool sky tint (matches the hero's aqua scene)
    world = bpy.data.worlds.new('World')
    sc.world = world
    world.use_nodes = True
    nt = world.node_tree
    bg = nt.nodes.get('Background')
    grad = nt.nodes.new('ShaderNodeTexGradient')
    ramp = nt.nodes.new('ShaderNodeValToRGB')
    coord = nt.nodes.new('ShaderNodeTexCoord')
    mapn = nt.nodes.new('ShaderNodeMapping')
    mapn.inputs['Rotation'].default_value = (0, math.radians(-90), 0)
    nt.links.new(coord.outputs['Generated'], mapn.inputs['Vector'])
    nt.links.new(mapn.outputs['Vector'], grad.inputs['Vector'])
    nt.links.new(grad.outputs['Fac'], ramp.inputs['Fac'])
    ramp.color_ramp.elements[0].color = (0.62, 0.72, 0.82, 1)
    ramp.color_ramp.elements[1].color = (1.0, 1.0, 1.0, 1)
    nt.links.new(ramp.outputs['Color'], bg.inputs['Color'])
    bg.inputs['Strength'].default_value = 0.5

    # key light from the upper left, like the website's 3D scene
    def add_light(name, kind, energy, loc, target, size=None, angle=None, color=(1, 1, 1)):
        ld = bpy.data.lights.new(name, kind)
        ld.energy = energy
        ld.color = color
        if size is not None:
            ld.size = size
        if angle is not None:
            ld.angle = angle
        ob = bpy.data.objects.new(name, ld)
        ob.location = loc
        sc.collection.objects.link(ob)
        d = np.array(target, float) - np.array(loc, float)
        d /= np.linalg.norm(d)
        # point the light's -Z axis along d
        rot = _look_rotation(d)
        ob.rotation_euler = rot
        return ob
    add_light('Key', 'SUN', 2.05, (-8, -7, 12), (0, 0, 4.5), angle=math.radians(12))
    add_light('Rim', 'AREA', 260, (7, 6, 10), (0, 0, 6), size=4, color=(0.92, 0.96, 1.0))
    add_light('Fill', 'AREA', 130, (6, -9, 6), (0, 0, 5), size=8, color=(0.95, 0.98, 1.0))
    add_light('Top', 'AREA', 140, (-1.5, -3, 16), (0, 0, 5), size=3, color=(1.0, 1.0, 1.0))   # glossy streak along the swirl

    # camera: orthographic, looking along +Y, matching the website's view of the tilted jar
    cam = bpy.data.cameras.new('Cam')
    cam.type = 'ORTHO'
    cam.sensor_fit = 'VERTICAL'
    cam.ortho_scale = FRAME_H * S
    cam.clip_start = 0.1
    cam.clip_end = 400
    co = bpy.data.objects.new('Cam', cam)
    co.location = (0, -150, FRAME_CY * S)
    co.rotation_euler = (math.radians(90), 0, 0)
    sc.collection.objects.link(co)
    sc.camera = co

    # materials
    cream = bpy.data.materials.new('Cream')
    cream.use_nodes = True
    p = cream.node_tree.nodes['Principled BSDF']
    p.inputs['Base Color'].default_value = (0.86, 0.83, 0.78, 1)
    p.inputs['Roughness'].default_value = 0.3
    p.inputs['Subsurface Weight'].default_value = 0.55
    p.inputs['Subsurface Radius'].default_value = (1.0, 0.85, 0.7)
    p.inputs['Subsurface Scale'].default_value = 0.09
    p.inputs['Coat Weight'].default_value = 0.35
    p.inputs['Coat Roughness'].default_value = 0.07
    p.inputs['Specular IOR Level'].default_value = 0.55
    nt = cream.node_tree
    tc = nt.nodes.new('ShaderNodeTexCoord')
    mp = nt.nodes.new('ShaderNodeMapping')
    mp.name = 'FlowMapping'
    mp.inputs['Scale'].default_value = (9.0, 9.0, 1.6)          # stretched along the stream: soft streaks
    nz = nt.nodes.new('ShaderNodeTexNoise')
    nz.inputs['Scale'].default_value = 2.2
    nz.inputs['Detail'].default_value = 3.0
    nz.inputs['Roughness'].default_value = 0.45
    bump = nt.nodes.new('ShaderNodeBump')
    bump.inputs['Strength'].default_value = 0.06
    bump.inputs['Distance'].default_value = 0.02
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector'])
    nt.links.new(mp.outputs['Vector'], nz.inputs['Vector'])
    nt.links.new(nz.outputs['Fac'], bump.inputs['Height'])
    nt.links.new(bump.outputs['Normal'], p.inputs['Normal'])

    jar_empty = bpy.data.objects.new('JarTilt', None)
    sc.collection.objects.link(jar_empty)
    jar_empty.rotation_euler = (TILT, 0, 0)

    # the jar: holdout (invisible to the camera, still blocks light and hides cream behind it)
    body = [(0.01, 0), (R - RB, 0)] + arc(R - RB, RB, RB, -math.pi / 2, 0, 10)[1:] + [(R, YS - 3), (R - 3, YS)]
    neck = [(RN, YS + 2), (RN, YS + 26), (RN + 4, YS + 34), (RN, YS + 42), (RN, YS + 64), (RN + 4, YS + 72), (RN, YS + 80),
            (RN, YN - 5), (RN - 4, YN), (RNI + 4, YN), (RNI, YN - 5), (RNI, YF), (0.01, YF)]
    v, f = lathe(body + neck)
    jar = make_mesh_obj('Jar', v, f, parent=jar_empty)
    jar.is_holdout = True

    surf = make_mesh_obj('Surface', *surface_mesh(T0, None), mat=cream, parent=jar_empty)
    rope = make_mesh_obj('Rope', np.zeros((3, 3)), [(0, 1, 2)], mat=cream)
    return sc, surf, rope


def _look_rotation(d):
    from mathutils import Vector
    return Vector((-d[0], -d[1], -d[2])).to_track_quat('Z', 'Y').to_euler()


# ----------------------------------------------------------------------------------------------
def main():
    global S_SWIRL
    argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else sys.argv[1:]
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', required=True)
    ap.add_argument('--frames', default='')
    ap.add_argument('--samples', type=int, default=0)
    ap.add_argument('--preview', action='store_true', help='half resolution, few samples')
    a = ap.parse_args(argv)
    os.makedirs(a.out, exist_ok=True)
    global SWIRL_LEN
    S_SWIRL = laid_length(SWIRL0)
    SWIRL_LEN = laid_length(TAIL[1]) - S_SWIRL
    print(f'swirl: {SWIRL_LEN:.0f} units of rope', flush=True)
    sc, surf, rope = build_scene()
    if a.samples:
        sc.cycles.samples = a.samples
    if a.preview:
        sc.render.resolution_percentage = 50
        sc.cycles.samples = 24
    frames = [int(x) for x in a.frames.split(',') if x.strip()] or list(range(NFRAMES))
    for i in frames:
        t = T0 + i / FPS
        path = rope_path(t)
        s_now = laid_length(t)
        imp_xy = None
        if s_now > 0 and t < TAIL[1]:
            p, _ = laid_point(s_now, t, s_now)
            imp_xy = (p[0], p[1])
        replace_mesh(surf, *surface_mesh(t, imp_xy))
        surf.hide_render = t < HEAD[1] - 0.02
        if path is None:
            rope.hide_render = True
        else:
            rope.hide_render = False
            replace_mesh(rope, *tube_mesh(path[0], path[1]))
        fm = bpy.data.materials['Cream'].node_tree.nodes['FlowMapping']
        fm.inputs['Location'].default_value = (0.0, 0.0, V0 * S * t * 0.55)
        sc.render.filepath = os.path.join(a.out, f'f{i:03d}.png')
        bpy.ops.render.render(write_still=True)
        print(f'frame {i} t={t:.2f}s done', flush=True)


if __name__ == '__main__':
    main()
