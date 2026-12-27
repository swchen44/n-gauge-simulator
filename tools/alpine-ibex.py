"""Bronze ibex for the well in Falkental. Called by alpine-foundry.py.

The reference for the animal's mass and horn contours is a live Alpine
ibex. Hind feet stand on the slab and forefeet climb two different ledges.
Blender Z up, measurements on the model in mm. The turned capital and
granite outcrop stay separate in the diorama.
"""
import math
import bpy
import bmesh
from mathutils import Vector, Matrix

bm = bmesh.new()

def mass(x, y, z, rx, ry, rz, tilt=0, turn=0):
    tr = (Matrix.Translation((x, y, z)) @ Matrix.Rotation(turn, 4, "Z")
          @ Matrix.Rotation(tilt, 4, "Y") @ Matrix.Diagonal(Vector((rx, ry, rz, 1))))
    bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1, matrix=tr)


def limb(a, b, w, d):
    v, u = Vector(a), Vector(b)
    q = (v + u) / 2
    tr = (Matrix.Translation(q) @ (u-v).to_track_quat("Z", "Y").to_matrix().to_4x4()
          @ Matrix.Diagonal(Vector((w, d, (u-v).length*.622, 1))))
    bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1, matrix=tr)


# Ribcage, tucked belly, haunches, croup, tail and broad withers.
mass(-.703, 0, 3.425, 2.745, 1.031, 1.263, -.156)
mass(.538, 0, 3.686, 1.524, .951, 1.204, -.174)
mass(-2.256, 0, 3.462, 1.432, 1.026, 1.167, -.013)
mass(-1.286, 0, 4.231, 1.773, .77, .483, -.146)
limb((-3.347, 0, 3.722), (-4.034, 0, 3.312), .227, .213)
mass(-4.03, 0, 3.207, .18, .143, .24, .437)
mass(1.162, 0, 3.975, 1.29, 1.062, 1.42, -.329)
# Thick neck into the cheek, fluted forehead and muzzle.
mass(1.912, 0, 4.834, 1.033, .82, 1.61, .463)
mass(2.178, 0, 5.558, .877, .741, 1.209, .291)
mass(2.658, -.046, 6.079, .943, .648, .784, .121)
mass(3.058, -.103, 6.106, .707, .526, .588, .633, -.14)
mass(3.609, -.14, 5.722, .81, .424, .405, .436, -.14)
mass(4.061, -.226, 5.529, .368, .404, .227, .301, -.16)
mass(3.52, -.147, 5.387, .794, .351, .267, .242, -.16)
mass(3.273, -.144, 5.128, .244, .248, .286, .466)
for side in (-1, 1):
    limb((2.591, side*.501, 6.287), (2.342, side*1.094, 6.633), .151, .269)
    mass(3.219, -.105+side*.482, 6.206, .262, .149, .119, -.114, -.083)
    mass(3.211, -.104+side*.493, 6.095, .149, .089, .117)
    mass(4.147, -.205+side*.287, 5.626, .164, .122, .102)
    # Hind legs flex at the hock. Front right hoof on the higher rock.
    hx = -3.328 if side < 0 else -2.71
    fx = 2.404 if side < 0 else 1.752
    floor = 1.146 if side < 0 else .666
    q = side*.605
    mass(-2.742, q, 2.955, .921, .553, 1.339, -.184)
    limb((-2.568, q, 2.729), (hx, side*.753, 1.586), .382, .307)
    mass(hx, side*.754, 1.513, .265, .273, .36, .196)
    limb((hx, side*.759, 1.568), (hx+.172, side*.742, .414), .178, .159)
    mass(hx+.163, side*.746, .377, .173, .184, .216)
    mass(1.451, q, 3.877, .684, .494, 1.252, -.231)
    limb((1.651, q, 3.512), (fx-.291, side*.733, floor+1.311), .307, .265)
    mass(fx-.311, side*.739, floor+1.321, .236, .231, .269)
    limb((fx-.342, side*.739, floor+1.364), (fx-.221, side*.744, floor+.323), .164, .154)
    mass(fx-.202, side*.74, floor+.357, .184, .17, .227)
    for toe in (-1, 1):
        mass(hx+.24, side*.744+toe*.091, .155, .323, .117, .19, .176)
        mass(fx-.108, side*.741+toe*.093, floor+.168, .295, .121, .216, .171)

buck = mesh("ibex", [], [])
bm.to_mesh(buck.data)
bm.free()
bpy.context.view_layer.objects.active = buck
buck.select_set(True)
buck.data.remesh_voxel_size = .043
bpy.ops.object.voxel_remesh()
for kind, fields in (("SMOOTH", dict(factor=.66, iterations=3)), ("DECIMATE", dict(ratio=.022))):
    mod = buck.modifiers.new(name=kind, type=kind)
    for key, value in fields.items():
        setattr(mod, key, value)
    bpy.ops.object.modifier_apply(modifier=mod.name)

# A swept pair of horns. Each knob sits on the leading side of the arc,
# with a smooth inner curve tapering to the point behind the ear.
bm = bmesh.new()
bm.from_mesh(buck.data)
for s in (-1, 1):
    def path(t):
        u = 1.0 - t
        return Vector((2.82*u**3 + 2.036*3*u*u*t + .873*3*u*t*t - .489*t**3,
                       -.062+s*(.343+1.027*t+.291*math.sin(t*math.pi)),
                       6.48*u**3 + 9.073*3*u*u*t + 9.891*3*u*t*t + 8.083*t**3))

    last = []
    for i in range(46):
        t = i/45
        p, along = path(t), (path(t+.01) - path(t-.01)).normalized()
        front = Vector((0, 1, 0)).cross(along).normalized()
        across = along.cross(front)
        diameter = .327*(1-.954*t**1.35)
        ring = []
        for j in range(11):
            a = math.tau*j/11
            knob = (1.317 if i % 4 == 1 and i < 36 else 1.07 if i % 4 == 0 else 1)
            h = 1+(knob-1)*max(0, math.cos(a)+.075)
            ring.append(bm.verts.new(p + front*(math.cos(a)*h*diameter)
                                     + across*(math.sin(a)*diameter*.835)))
        if last:
            for k in range(len(ring)):
                bm.faces.new([last[k-1], last[k], ring[k], ring[k-1]])
        else:
            bm.faces.new(ring)
        last = ring
    bm.faces.new(last)

for v in bm.verts:
    v.co = (v.co.x / 10, v.co.y / 4, (v.co.z-4.76)/10)

bm.to_mesh(buck.data)
bm.free()
export(buck, 50, (.203, .336, .245), .79)
