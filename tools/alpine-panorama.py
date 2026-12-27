"""Sculpt and light a fictional Alpine valley for a panoramic wall print.

Blender --background --factory-startup --python tools/alpine-panorama.py -- panorama final
A draft uses less geometry and light samples. The press sheet is the only
part of the scenery exported to the room. No maps, photographs or add-ons.
"""
from pathlib import Path
import bpy
import numpy as np
from mathutils import Vector
from math import pi, radians
import sys
import json
import base64

if not bpy.app.background or bpy.data.filepath:
    raise RuntimeError("Use an empty background session with --factory-startup")
out = Path(__file__).resolve().parents[1]
work = out / ".work" / "room02"
work.mkdir(parents=True, exist_ok=True)
args = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
final = 'final' in args
name = args[0] if args else 'alpenglow'
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
rng = np.random.default_rng(61816)


def colour(a):
    return np.array(a, dtype='f') / 255


def mix(lo, hi, t):
    return lo + (hi-lo)*t


def limit(x):
    return np.clip(x, 0., 1.)


def ease(x):
    t = limit(x)
    return t*t*(3-2*t)


def noise(x, y, freq=1.0):
    """Rotated smooth value noise in world space."""
    cells = rng.uniform(-1, 1, (256, 256)).astype('f')
    t = rng.random() * pi
    sn, cs = np.sin(t)*freq, np.cos(t)*freq
    a, b = x*cs + y*sn, y*cs - x*sn
    u, v = np.floor(a).astype('i'), np.floor(b).astype('i')
    h, k = ease(a-u), ease(b-v)
    return mix(mix(cells[u % 256, v % 256], cells[(u+1) % 256, v % 256], h),
               mix(cells[u % 256, (v+1) % 256], cells[(u+1) % 256, (v+1) % 256], h), k)


def ridged(x, y):
    # Fractal alpine folds. Small scars erode the ridges without
    # changing the silhouette of a whole mountain in the distance.
    warp = noise(x, y, 1.8)
    u, v = x+.084*warp, y+.129*noise(x, y, 1.14)
    weight, result, f, strength = 1., 0., 1., .516
    for _ in range(9):
        g = 1.-np.abs(noise(u, v, f))
        ridge = g*g*weight
        weight = limit(.39+ridge*1.62)
        result += strength*ridge
        f *= 2.125
        strength *= .53
    return result


def attr(nodes, key):
    t = nodes.new("ShaderNodeAttribute")
    t.attribute_name = key
    return t.outputs["Color"]


def paint():
    m = bpy.data.materials.new("Sun and blue reflected light")
    if m.node_tree is None:
        m.use_nodes = True
    n, links = m.node_tree.nodes, m.node_tree.links
    n.clear()
    out = n.new("ShaderNodeOutputMaterial")
    glow = n.new("ShaderNodeEmission")
    light = n.new("ShaderNodeBsdfDiffuse")
    add = n.new("ShaderNodeAddShader")
    links.new(attr(n, "fresco"), light.inputs[0])
    links.new(attr(n, "ambient"), glow.inputs[0])
    links.new(light.outputs[0], add.inputs[0])
    links.new(glow.outputs[0], add.inputs[1])
    links.new(add.outputs[0], out.inputs[0])
    return m


mat = paint()


def patch(title, xyz, faces, sun, ambient):
    me = bpy.data.meshes.new(title)
    verts = np.asarray(xyz, dtype='f').reshape((-1, 3))
    indices = np.asarray(faces, dtype='i')
    h, w = indices.shape
    me.vertices.add(len(verts))
    me.vertices.foreach_set('co', verts.ravel())
    me.loops.add(indices.size)
    me.loops.foreach_set('vertex_index', indices.ravel())
    me.polygons.add(h)
    me.polygons.foreach_set('loop_start', np.arange(0, w*h, w, dtype='i'))
    me.update()
    for field, rgb in [('ambient', ambient), ('fresco', sun)]:
        attr = me.color_attributes.new(name=field, domain='POINT', type='FLOAT_COLOR')
        v = np.ones((len(verts), 4), dtype='f')
        v[:, :3] = rgb.reshape((-1, 3))
        attr.data.foreach_set('color', v.ravel())
    ob = bpy.data.objects.new(title, me)
    ob.data.materials.append(mat)
    scene.collection.objects.link(ob)
    return ob


def grid(x, y, height, sun, ambient, name):
    h, w = x.shape
    vertices = np.arange(w*h, dtype='i').reshape(h, w)[:-1, :-1].ravel()
    faces = np.stack((vertices, vertices+1, vertices+w+1, vertices+w), -1)
    return patch(name, np.stack((x, y, height), -1), faces, sun, ambient)


def colourize(x, y, h, dx, dy, mist):
    # Exposed slopes retain less snow, while shaded faces keep snow at
    # lower elevations. A forest line gives way to alpine meadow.
    extent = max(1, round(.013 / dx))
    relief = (h*2 + np.roll(h, extent, 0) + np.roll(h, -extent, 0)
              + np.roll(h, extent, 1)+np.roll(h, -extent, 1))/6
    v, u = np.gradient(relief, dy, dx)
    slope = np.sqrt(u*u+v*v)
    rough = noise(x, y, 86)
    fine = noise(x, y, 220)
    sunward = (.86*u+.26*v)/np.sqrt(1+slope*slope)
    snow = ease((h-1.17-.14*sunward-.31*slope+.14*rough+.057*fine)*7.4)
    grove = ease((1.-h+.11*rough-.18*slope-.12*sunward)*6.)
    meadow = ease(1.3-(h*.77+.6*slope+.08*fine))
    rock = mix(colour((72, 81, 90)), colour((151, 144, 132)), (rough*.35+fine*.22+.5)[...,None])
    turf = mix(colour((171, 161, 91)), colour((48, 83, 68)), grove[...,None])
    turf *= (1+.12*rough+.16*fine)[...,None]
    pigments = mix(mix(rock, turf, meadow[...,None]), colour((245, 247, 241)), snow[...,None])
    rgb = np.maximum(pigments, .011)**2.22
    ambient = rgb*colour((53, 88, 144))
    veil = colour((154, 189, 215))**2.22
    haze = np.clip(mist+.08*(.83-h), .015, .72)[...,None]
    return rgb*(1-haze), mix(ambient, veil, haze)

def mountain(title, y0, scale, peaks, mist, hills=False):
    count = 1857 if final else 892
    px, py = np.linspace(-5.8, 5.8, count), np.linspace(y0-2*scale, y0+1.7*scale, int(count*.32))
    x, y = np.meshgrid(px, py)
    u, v = x+.112*noise(x, y, 2.5), y+.132*noise(x, y, 2.)
    h = np.zeros_like(x)
    for a, b, top, steep in peaks:
        distance = np.hypot((u-a)*(.91+.1*noise(x, y, 1.4)), .89*(v-b))
        h = np.maximum(h, top-steep*distance)
    terrain = ridged(x/scale, y/scale)
    if hills:
        h = .21+.08*noise(x, y)+.06*terrain+.82*h
    else:
        h += terrain*(.23+.36*limit(.81*h))-.095
        h += .008*noise(x, y, 190)
    fade = ease(np.minimum(y-py[0], py[-1]-y)*3.1)
    if title=='Near bank':
        h = h*fade+.26*(1-fade)
    else:
        h = h*fade-.31*(1-fade)
    sun, ambient = colourize(x, y, h, px[1]-px[0], py[1]-py[0], mist)
    grid(x, y, h, sun, ambient, title)
    return x, y, h


def peaks(start, count, y, h, steep):
    return [(start+12*i/count, y+rng.uniform(-.65, .71), rng.uniform(h*.51, h),
             steep*rng.uniform(.72, 1.23)) for i in range(count)]


def sky():
    x, z = np.meshgrid(np.linspace(-5.72, 5.72, 780), np.linspace(-1, 3, 187))
    pink = colour((250, 223, 190))
    azure = colour((91, 148, 193))
    base = mix(pink, azure, ease((z-.13)/2.37)[...,None])
    clouds, strength = 0, .61
    for i in range(7):
        clouds += strength*noise(x*.62, z*1.48, 1.81*2.12**i)
        strength *= .63
    layer = ease((clouds+.112)*2.1)*(.31+.36*ease(z-.6))
    sky = mix(base, colour((247, 245, 232)), layer[...,None])**2.2
    grid(x, np.full_like(x, 7.4), z, np.zeros_like(sky), sky, "Afternoon sky")


sky()
mountain('Pale eastern chain', 5.1, 1.07, peaks(-5.8, 15, 5.15, 1.58, .81), .53)
mountain('Hanging glaciers', 2.84, 1.27, [
    (-5.2, 3.1, 1.78, 1.11), (-4.1, 2.22, 1.34, .97),
    (-3.15, 3.3, 1.46, .9), (-2.33, 2.91, 1.96, .94),
    (-1.74, 2.75, 2.19, 1.2), (-.95, 3., 1.68, .81),
    (-.07, 3.1, 1.32, .74), (1.19, 2.98, 1.46, .72),
    (2.23, 2.45, 1.9, 1.15), (3.0, 2.63, 1.97, .82),
    (4.31, 2.24, 1.31, .83), (5.2, 3.04, 1.52, .92)
], .227)
mountain('Glacier tongues', 1.14, .86, peaks(-5.77, 10, 1.1, 1.22, .8), .174)
x, y, h = mountain('Valley below the fir line', -.54, .79, [
    (-5.56, -.3, 1.15, .63), (-3.63, .11, .89, .49), (-2.93, .23, .61, .49),
    (.96, -.19, .45, .34), (1.61, .1, .94, .55), (4.23, -.24, 1.25, .53)
], .064, True)
fx, fy, fh = mountain('Near bank', -2.51, 1., [
    (-4.89, -2.54, .78, .29), (-.95, -2.33, .34, .21),
    (.5, -2.21, .45, .29), (5.21, -2.6, 1.09, .42)
], .031, True)


def camera():
    c = bpy.data.cameras.new('Plate camera')
    ob = bpy.data.objects.new('Plate camera', c)
    scene.collection.objects.link(ob)
    ob.location = (0., -8, 2.122)
    ob.rotation_euler = (Vector((0., 0., 1.382))-ob.location).to_track_quat('-Z', 'Y').to_euler()
    c.type = 'ORTHO'
    c.ortho_scale = 10.4
    scene.camera = ob
    lamp = bpy.data.lights.new('Side light', type='SUN')
    lamp.energy = 2.92
    lamp.angle = radians(1.6)
    lamp.color = (1., .905, .753)
    light = bpy.data.objects.new('Side light', lamp)
    scene.collection.objects.link(light)
    light.rotation_euler = Vector((.92, .23, -.67)).to_track_quat('-Z', 'Y').to_euler()


def woods(u, v, h, height, density, title):
    a = rng.integers(1, h.shape[1]-1, density)
    b = rng.integers(1, h.shape[0]-1, density)
    x, y, z = u[b, a], v[b, a], h[b, a]
    wave = noise(x, y, 2.9) + .27*noise(x, y, 11.)
    grove = (z>.231) & (z<.93) & (wave>-.19)
    x, y, z = x[grove], y[grove], z[grove]
    n = len(z)
    x = x + rng.uniform(-.009, .009, n)
    y = y + rng.uniform(-.009, .009, n)
    size = height * rng.uniform(.44, 1.3, n)
    count = 6
    vertices = np.empty((n, count+1, 3), 'f')
    index = np.arange(n, dtype='i')*(count+1)
    tris = np.zeros((n, count, 3), 'i')
    for i in range(count):
        r = size*rng.uniform(.141, .26, n)
        a = 2*pi*i/count
        vertices[:,i] = np.stack((x+r*np.cos(a), y+r*np.sin(a), z-size*.23), -1)
        tris[:,i] = np.stack((index+i, index+(i+1)%count, index+count), -1)
    vertices[:,count] = np.stack((x, y, z+size), -1)
    pine = mix(colour((32, 63, 56)), colour((79, 108, 74)), rng.random((n,1)))
    larch = mix(colour((123, 113, 57)), colour((189, 140, 60)), rng.random((n,1)))
    amber = (noise(x, y, 3.27)>.64) & (rng.random(n)<.54)
    base = np.where(amber[:,None], larch, pine)**2.2
    leaves = np.repeat(base[:, None], count+1, 1)
    leaves[:,count] *= 1.44
    shade = leaves*colour((57, 80, 121)) + (.017 if height<.125 else .006)*colour((125, 171, 182))
    patch(title, vertices, tris.reshape(-1, 3), leaves, shade)


woods(x,y,h,.075,40652,"Spruce forest")
woods(fx,fy,fh,.147,25131,"A few yellow larches")
camera()
scene.render.engine = 'CYCLES'
scene.cycles.samples = 20 if final else 5
scene.cycles.max_bounces = 0
scene.cycles.use_denoising = False
scene.cycles.use_adaptive_sampling = False
scene.render.resolution_x = 2304 if final else 1440
scene.render.resolution_y = 648 if final else 405
scene.render.resolution_percentage = 100
scene.render.image_settings.file_format = 'WEBP' if final else 'PNG'
scene.render.image_settings.color_mode = 'RGB'
scene.render.image_settings.quality = 92
scene.view_settings.view_transform = 'Standard'
file = work / (name + ('.webp' if final else '.png'))
scene.render.filepath = str(file)
if final:
    bpy.ops.wm.save_as_mainfile(filepath=str(work / "Falkental landscape.blend"), compress=True)
bpy.ops.render.render(write_still=True)
if final:
    src = out / "src" / "rooms" / "02" / "landscape.generated.json"
    inline = 'data:image/webp;base64,' + base64.b64encode(file.read_bytes()).decode('ascii')
    src.write_text(json.dumps(inline) + chr(10), encoding='utf8')
