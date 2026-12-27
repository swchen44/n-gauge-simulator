"""Rebuild the small original lost-wax patterns for Falkental.

Run Blender --background --factory-startup --python tools/alpine-foundry.py
from the project root. The player uses the packed corner normals and indexed
meshes. Blender is only required when changing the patterns. The full local
workbench is saved separately for inspection and does not ship in the game.
"""
import math
import struct
import base64
import json
from pathlib import Path

import bpy
import bmesh
from mathutils import Vector, Matrix

# A dedicated factory-startup process, never an open interactive project.
if not bpy.app.background or bpy.data.filepath:
    raise RuntimeError("Use an empty background session with --factory-startup")
out = Path(__file__).resolve().parents[1]
work = out / ".work" / "room02"
work.mkdir(exist_ok=True, parents=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
patterns = {}
mats = {}


def export(obj, sharp=43, tint=(0.17, 0.38, 0.32), metal=0.52, strokes=None, reduced=None):
    me = obj.data
    bm = bmesh.new()
    bm.from_mesh(me)
    if not strokes:
        bmesh.ops.remove_doubles(bm, verts=list(bm.verts), dist=0.00003)
    bmesh.ops.recalc_face_normals(bm, faces=list(bm.faces))
    for face in bm.faces:
        face.smooth = True
    for edge in bm.edges:
        edge.smooth = edge.calc_face_angle(0) < math.radians(sharp)
    bm.to_mesh(me)
    bm.free()
    me.update()
    me.calc_loop_triangles()
    colors = (*tint, metal)
    if colors not in mats:
        mat = bpy.data.materials.new(obj.name + " alloy")
        mat.diffuse_color = (*tint, 1)
        mat.metallic = metal
        mat.roughness = 0.43
        mats[colors] = mat
    obj.data.materials.append(mats[colors])
    # Orthogonal change of basis from Z up to Y up. Retain split normals
    # at machined edges and on either side of a standing copper seam.
    coords, normals, indices, table = [], [], [], {}
    paint, lookup = [], {}
    for tri in me.loop_triangles:
        for li in tri.loops:
            k = me.loops[li].vertex_index
            p = me.vertices[k].co
            n = me.corner_normals[li].vector
            if max(abs(a) for a in p) > 0.5001:
                raise ValueError((obj.name, tuple(p)))
            pt = tuple(round(v*32760) for v in (p.x, p.z, -p.y))
            normal = tuple(round(v*127) for v in (n.x, n.z, -n.y))
            colour = tuple(strokes[k]) if strokes else ()
            tag = pt + normal + colour
            if tag not in table:
                table[tag] = len(table)
                coords.extend(pt)
                normals.extend(normal)
                paint.extend(colour)
                lookup[k] = table[tag]
            indices.append(table[tag])
    def block(fmt, data):
        return base64.b64encode(struct.pack("<" + str(len(data)) + fmt, *data)).decode("ascii")
    patterns[obj.name] = [block("h", coords), block("b", normals), block("H", indices)]
    if strokes:
        patterns[obj.name].append(block("B", paint))
    if reduced:
        patterns[obj.name].append(block("H", [lookup[i] for i in reduced]))
    print(obj.name, len(table), "vertices", len(indices)//3, "triangles")
    obj.location = (len(patterns) * 1.48, 0, 0.5)
    return obj


def mesh(name, verts, faces):
    data = bpy.data.meshes.new(name)
    data.from_pydata(verts, [], faces)
    obj = bpy.data.objects.new(name, data)
    bpy.context.scene.collection.objects.link(obj)
    return obj


def turn(name, profile, sectors=32, seam=0, sharp=43,
         tint=(0.17, 0.38, 0.32), metal=0.52):
    # r, height above the foot, in units of the finished casting.
    cross = [(0, 0)] if not seam else [(-0.034, 0), (-0.014, 1),
                                      (0.014, 1), (0.034, 0), (0.5, -0.86)]
    verts, faces = [], []
    for r, h in profile:
        for i in range(sectors):
            for x, lift in cross:
                scale = r * (1 + seam * lift)
                a = math.tau * (i + x) / sectors
                verts.append((math.cos(a)*scale, math.sin(a)*scale, h - 0.5))
    n = sectors * len(cross)
    for k in range(len(profile)-1):
        for i in range(n):
            a = k*n + i
            b = k*n + (i+1) % n
            faces.append((a, b, b+n, a+n))
    export(mesh(name, verts, faces), sharp, tint, metal)


def cushion(name, rings, exponent=.39):
    # Rounded section and rolled welt. x faces the passenger, the last
    # column of each ring controls the lateral bolsters on the front.
    edges = 28 if name == "bolster" else 20
    verts, faces = [], []
    for h, front, rear, width, bolsters in rings:
        for i in range(edges):
            phase = math.tau * i / edges
            a, b = math.cos(phase), math.sin(phase)
            u = math.copysign(abs(a)**exponent, a)
            v = math.copysign(abs(b)**exponent, b)
            x = (front+rear)/2 + (front-rear)*u/2
            x += bolsters * v*v*max(0, u)
            verts.append((x, v*width, h-.5))
    for k in range(len(rings)-1):
        for j in range(edges):
            a, b = edges*k+j, edges*k+(j+1) % edges
            faces.append((a, b, b+edges, a+edges))
    faces.append(tuple(range(edges-1, -1, -1)))
    faces.append(tuple(range(len(verts)-edges, len(verts))))
    export(mesh(name, verts, faces), 71, (.175, .116, .085), 0)


# Shape the foam and headrest independently. The table and window lighting
# use the lower, flatter pattern for their rounded woodwork too.
cushion("seatPad", [
    (0, .413, -.428, .417, 0), (.08, .476, -.475, .47, 0),
    (.23, .499, -.497, .493, 0), (.62, .496, -.499, .5, 0),
    (.84, .485, -.48, .484, 0), (.971, .431, -.408, .423, 0),
    (1, .284, -.291, .279, 0)
])
cushion("recline", [
    (0, .302, -.405, .444, .015), (.034, .392, -.49, .495, .02),
    (.161, .418, -.5, .498, .089), (.319, .356, -.5, .5, .149),
    (.758, .286, -.482, .48, .15), (.929, .381, -.451, .465, .085),
    (.98, .319, -.389, .433, .037), (1, .203, -.23, .369, .01)
])
cushion("bolster", [
    (0, .199, -.219, .387, 0), (.021, .315, -.333, .43, .019),
    (.066, .385, -.419, .463, .029), (.127, .42, -.465, .48, .053),
    (.249, .448, -.491, .496, .07), (.437, .451, -.499, .5, .064),
    (.599, .438, -.492, .495, .061), (.719, .423, -.48, .49, .06),
    (.819, .398, -.454, .475, .06), (.91, .343, -.387, .455, .041),
    (.959, .277, -.312, .426, .028), (.986, .191, -.217, .389, .02),
    (1, .097, -.114, .35, .018)
], .48)

# The historic souvenir cup has a short stem. Tilt the bowl on the foot in
# the live model, which can then face either direction on the dining table.
turn("goblet", [
    (0, 0), (.123, 0), (.144, .13), (.234, .179),
    (.369, .286), (.463, .451), (.5, .639), (.496, .974),
    (.49, 1), (.465, 1), (.464, .687), (.44, .521), (.373, .36),
    (.216, .212), (.104, .182), (0, .182)
], sectors=18, sharp=57, tint=(.66, .71, .72), metal=.06)


bronze = (0.57, 0.29, 0.085)
cast = (0.064, 0.062, 0.053)
nickel = (0.46, 0.47, 0.48)
turn("onion", [
    (0, 0), (.475, 0), (.489, .017), (.489, .042), (.46, .048),
    (.396, .089), (.351, .138), (.342, .195), (.395, .282),
    (.423, .375), (.418, .451), (.395, .524), (.333, .61),
    (.229, .717), (.155, .806), (.115, .899), (.109, .945),
    (.138, .958), (.138, 1), (0, 1)
], sectors=12, seam=.021, sharp=35)
turn("bell", [
    (.018, .799), (.152, .795), (.245, .722), (.264, .502),
    (.318, .269), (.393, .095), (.436, .028), (.455, 0),
    (.493, .018), (.5, .037), (.479, .055), (.465, .098),
    (.449, .12), (.445, .144), (.421, .153), (.39, .22),
    (.347, .35), (.317, .529), (.308, .675), (.315, .692),
    (.308, .712), (.307, .741), (.288, .787), (.249, .827),
    (.169, .864), (.139, .868), (.122, .894), (.126, .927),
    (.089, .999), (.018, 1), (.018, .799)
], sectors=28, sharp=44, tint=bronze)
turn("finial", [
    (0, 0), (.44, 0), (.456, .041), (.449, .079), (.321, .105),
    (.33, .268), (.463, .35), (.5, .417), (.469, .49),
    (.41, .527), (.199, .594), (.081, .788), (.057, .977), (0, 1)
], sectors=16, sharp=47, tint=bronze)
turn("chimney", [
    (0, 0), (.489, 0), (.5, .041), (.459, .089), (.342, .123),
    (.293, .187), (.31, .572), (.368, .772), (.462, .814),
    (.49, .832), (.49, .869), (.426, .89), (.419, .96),
    (.461, .974), (.461, 1), (.332, 1), (.27, .85), (.24, .476), (0, .476)
], sectors=22, sharp=47, tint=cast)
turn("regulator", [
    (0, 0), (.5, 0), (.5, .102), (.422, .189), (.408, .622),
    (.418, .697), (.468, .731), (.468, .774), (.404, .805),
    (.36, .87), (.278, .946), (.162, .98), (0, 1)
], sectors=22, sharp=39, tint=bronze)
turn("tyre", [
    (.361, 0), (.475, 0), (.499, .057), (.5, .124),
    (.472, .199), (.435, .291), (.431, .859), (.421, .972),
    (.405, 1), (.379, 1), (.356, .925), (.361, 0)
], sectors=28, sharp=42, tint=nickel)

# Forged tapered spokes and rounded central boss. Bevel only the spoke
# corners. A separate nickel tyre is shared across wheel sizes in the game.
bm = bmesh.new()
bmesh.ops.create_cone(bm, cap_ends=True, segments=24, radius1=.117, radius2=.106, depth=.78)
for i in range(12):
    mat = Matrix.Rotation(math.tau*i/12, 4, "Z")
    spoke = [bm.verts.new(mat @ Vector((x, y, z)))
             for z in (-.238, .264) for x, y in
             ((.08, -.025), (.411, -.018), (.411, .018), (.08, .025))]
    for face in ((0, 1, 2, 3), (4, 5, 6, 7), (0, 4, 5, 1),
                 (1, 5, 6, 2), (2, 6, 7, 3), (3, 7, 4, 0)):
        bm.faces.new([spoke[j] for j in face])
bmesh.ops.bevel(bm, geom=list(bm.edges), offset=.0074, segments=1, affect="EDGES")
obj = mesh("spoked", [], [])
bm.to_mesh(obj.data)
bm.free()
export(obj, 34, cast)

# Separate radii for leather and timber under brass corner guards.
for name, radius, finish in (("valise", .047, (.405, .183, .096)),
                             ("boxLid", .018, (.52, .376, .19))):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.bevel(bm, geom=list(bm.edges), offset=radius, segments=3, affect="EDGES")
    obj = mesh(name, [], [])
    bm.to_mesh(obj.data)
    bm.free()
    export(obj, 29, finish, .0)

# Solid rubber tyre on the station cart. The inner cylindrical surface
# ends on a pressed hub, painted separately. Twin grooves on the tread.
tyre_profile = [(.302, -.413), (.329, -.471), (.368, -.493), (.384, -.5),
                  (.393, -.49), (.403, -.5), (.438, -.461), (.482, -.383),
                  (.499, -.293), (.5, -.151), (.474, -.12), (.499, -.083),
                  (.499, .083), (.474, .12), (.5, .151), (.499, .293),
                  (.482, .383), (.438, .461), (.403, .5), (.393, .49), (.384, .5),
                  (.368, .493), (.329, .471), (.302, .413), (.302, -.413)]
turn("cartTyre", [(r, z + .5) for r, z in tyre_profile], 24, sharp=49, tint=(.044, .043, .038), metal=0)

# Alpine brown cow, head down. Blend anatomical masses into a single
# smooth continuous skin, then collapse redundant polygons for the flock.
bm = bmesh.new()
def mass(x, y, z, rx, ry, rz, pitch=0):
    mat = (Matrix.Translation((x, y, z)) @ Matrix.Rotation(pitch, 4, "Y") @
           Matrix.Diagonal(Vector((rx, ry, rz, 1))))
    bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1, matrix=mat)

mass(-.09, 0, .09, .322, .43, .238)
mass(-.259, 0, .112, .178, .441, .216)
mass(.114, 0, .142, .153, .38, .223)
mass(.254, 0, .083, .209, .292, .145, .64)
mass(.377, 0, -.059, .087, .208, .137, -.17)
mass(.411, 0, -.181, .067, .144, .098, -.35)
for side in (-1, 1):
    mass(-.275, side*.231, -.032, .108, .151, .254, -.076)
    mass(-.316, side*.241, -.309, .035, .081, .156, .094)
    mass(.11, side*.204, -.046, .086, .136, .251, .03)
    mass(.103, side*.236, -.318, .031, .073, .159, .034)
    mass(.331, side*.219, .037, .043, .14, .036, .2)
cow = mesh("braunvieh", [], [])
bm.to_mesh(cow.data)
bm.free()
bpy.context.view_layer.objects.active = cow
cow.select_set(True)
cow.data.remesh_voxel_size = .016
bpy.ops.object.voxel_remesh()
for kind, fields in (("SMOOTH", dict(factor=.81, iterations=4)),
                     ("DECIMATE", dict(ratio=.043))):
    mod = cow.modifiers.new(name=kind, type=kind)
    for key, value in fields.items():
        setattr(mod, key, value)
    bpy.ops.object.modifier_apply(modifier=mod.name)
export(cow, 61, (.38, .169, .067), 0)
import runpy
runpy.run_path(str(out / "tools/alpine-figures.py"),
               init_globals={"mesh": mesh, "export": export})
runpy.run_path(str(out / "tools/alpine-ibex.py"),
               init_globals={"mesh": mesh, "export": export})
data = json.dumps(patterns, separators=(",", ":"))
(out / "src/rooms/02/castings.generated.json").write_text(data + chr(10), encoding="utf8")
bpy.ops.wm.save_as_mainfile(filepath=str(work / "Falkental.blend"), compress=True)
