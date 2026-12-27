"""Passenger patterns for tools/alpine-foundry.py. Dimensions are normalized.
Paint the creases on the castings before instancing, in two channels. Build
the distance index from a subset of the same rings, with no new vertices.
"""
import math

tau = math.tau
sin, cos = math.sin, math.cos


def fade(x):
    return math.exp(-x*x)


def bell(u, v, a, b, w, h):
    return fade((u-a)/w) * fade((v-b)/h)


def stroke(v, warmth=0):
    return min(255, round(max(0, v)*204)), min(255, round(max(0, warmth)*255))


def sculpt(name, rings, count, profile, far, step, colour):
    p, faces, paint, distant = [], [], [], []
    for spec in rings:
        for i in range(count):
            x, y, z, wash = profile(spec, i*tau/count)
            p.append((x, -z, y))
            paint.append(wash)
    for j in range(len(rings)-1):
        for i in range(count):
            a, b = j*count+i, j*count+(i+1) % count
            faces.append((a, b, b+count, a+count))
    faces.append(tuple(reversed(range(count))))
    faces.append(tuple(range(len(p)-count, len(p))))
    for u, v in zip(far, far[1:]):
        for i in range(0, count, step):
            a, b, c = u*count+i, u*count+(i+step) % count, (v-u)*count
            distant.extend((a,b,b+c, b+c,a+c,a))
    foot, top = far[0]*count, far[-1]*count
    for i in range(step, count-step, step):
        distant.extend((foot, foot+i+step, foot+i, top, top+i, top+i+step))
    export(mesh(name, p, faces), 92, colour, 0, paint, distant)


# Front, jaw, cheeks and occiput have independent profiles. The front
# meridian has a higher density than the nape for the bridge of the nose.
head = [
    (-.475, .068, .227, .092), (-.452, .152, .299, .054),
    (-.406, .215, .339, -.029), (-.365, .282, .343, -.128),
    (-.323, .317, .34, -.194), (-.293, .342, .357, -.227),
    (-.274, .368, .365, -.237), (-.259, .373, .357, -.245),
    (-.241, .38, .365, -.256),  (-.197, .405, .355, -.298),
    (-.166, .429, .352, -.331), (-.139, .443, .35, -.357),
    (-.104, .452, .351, -.38), (-.066, .458, .353, -.404),
    (-.029, .461, .35, -.42),  (.003, .463, .341, -.431),
    (.023, .464, .342, -.439),  (.056, .466, .343, -.448),
    (.085, .468, .348, -.453), (.119, .469, .355, -.457),
    (.16, .47, .355, -.461), (.234, .453, .339, -.453),
    (.32, .403, .302, -.41), (.398, .336, .232, -.337),
    (.46, .21, .116, -.255), (.491, .09, -.009, -.142)
]


def face(spec, a):
    y, w, front, back = spec
    a -= .34*sin(a)
    u, v = sin(a), cos(a)
    x = w*u
    z = (front+back)*.5+(front-back)*.5*math.copysign(abs(v)**.79, v)
    tone, rose = 1-.193*fade((y+.4)/.089)*(1-v), .019
    if v > 0:
        q = abs(x)
        socket = bell(q, y, .192, .024, .133, .069)
        cheek = bell(q, y, .22, -.094, .123, .082)
        lip = bell(q, y+.046*q, .035, -.258, .102, .025)
        chin = bell(q, y, 0, -.383, .167, .064)
        arch = bell(q, y-.018*fade((q-.219)/.15), .176, .082, .129, .026)
        lids = bell(q, y+.081*(.19-q), .184, .016, .091, .022)
        z -= .043*socket
        z += cheek*.019+lip*.013+.013*chin+.012*arch+.015*lids
        nose = bell(x, y, 0, -.109, .061, .06)
        wing = bell(q, y, .061, -.139, .04, .028)
        z += .073*nose+.04*wing+.051*bell(x,y,0,-.027,.053,.135)
        tone -= .102*socket+.135*arch+.162*lids
        tone -= .343*lip+.241*bell(q,y,.036,-.161,.064,.016)
        tone += .073*cheek+.084*nose+.03*chin-.169*fade((y-.382)/.14)
        rose += .251*cheek+.222*wing+.664*lip+.095*nose
    return x, y, z, stroke(tone, rose)


sculpt("portrait", head, 36, face, [0, 3, 10, 15, 20, 22, 25], 3, (.73,.471,.279))


def hair(short):
    def sweep(t, a):
        # Side part, high at the forehead, around ears to the nape.
        u, v = sin(a), cos(a)
        fringe = fade((u+.36)/.432)*(v>0)
        part = fade((u-.43)/.131)*(v>0)
        side = fade((v-.19)/.16)
        edge = -.24+.494*max(0, v)**.51-.098*fringe+.048*part
        if short:
            edge += .199*fade((v+.095)/.184)-.038*side+.021*cos(a*6)
        else:
            edge = max(-.5,-.491+.752*min(1, max(0, v-.204)*1.8)**1.21+.087*part-.061*fringe)
        height = .474+.013*(1-max(0,t))*sin(a-.729)
        y = edge + t*(height-edge)
        r = .493*math.sqrt(max(.00051, 1-(max(0, y-.071)/(height-.071))**2))
        if short:
            r *= 1-.231*fade((y+.329)/.212)
        else:
            r *= .968+.045*fade((y+.184)/.209)
        lock = sin(23*a-4.37*y+sin(7*a))+.5*sin(13*a-2.96*y)
        r *= 1-.045*part+.018*lock+.034*fringe-.061*fade(t/.063)
        x = min(.499, max(-.499, u*r-.036*t))
        z = -.043+v*r*(.834+.088*fringe+.098*(v<0))
        if not short:
            z -= max(0, -.081-y)*.144
        z = max(-.499,z)
        if t<0:
            # Undercut the pointed ends and keep lower cap behind the jaw.
            y = edge + .021
            x *= .75
            z = -.106+.73*z
        return x, y, z, stroke(.94+.159*lock-.241*part+.12*y-.092*fade(t/.061))
    return sweep


for cropped in (True, False):
    sculpt("quiff" if cropped else "bob", [-.01,0,.058,.145,.262,.443,.6,.73,.837,.913,.96,.985,.999],
           44, hair(cropped), [0,1,4,6,8,11,12], 4, (.132,.084,.051))

def jacket(spec, a):
    y, width, depth, centre = spec
    u, v = sin(a), cos(a)
    # Fold the fabric toward the forward shoulder. Leave a different
    # number of creases on the two sides of the waist.
    front = max(0, v)
    line = y + .139*u + .11*v*v
    seam = fade(u/.07)*front
    fold = sin(30*line+u*3+cos(a*3))*.59+sin(43*line+4*u)*.41
    fold *= fade((y+.19)/.224)*(.42+abs(u)*.46)
    drape = .034*fold-.038*seam+.017*sin(13*a+7*y)
    x = width*(1+drape)*math.copysign(abs(u)**.84,u)
    z = centre+depth*(1+drape)*math.copysign(abs(v)**.82,v)
    y = y+.021*sin(3*a+.49)*fade((y+.483)/.123)+.016*sin(2*a)*fade((y-.301)/.108)
    tone = .985+.113*fold-.21*seam-.213*fade((y+.462)/.034)
    tone -= .145*fade((abs(u)-.89)/.079)*fade((y-.13)/.239)
    return x, y, z, stroke(tone)


sculpt("anorak", [
    (-.474,.375,.387,-.014), (-.458,.432,.426,-.012), (-.421,.437,.451,-.011),
    (-.385,.423,.452,-.013), (-.318,.424,.457,-.009), (-.279,.419,.44,-.019),
    (-.243,.42,.446,-.014), (-.191,.416,.442,-.014), (-.138,.404,.431,-.017),
    (-.073,.388,.408,-.004), (.019,.379,.412,-.002), (.098,.396,.432,.009),
    (.185,.419,.45,.019), (.267,.449,.447,.008), (.316,.469,.416,-.031),
    (.362,.451,.373,-.036), (.412,.377,.302,-.041), (.456,.214,.244,-.032),
    (.471,.153,.215,-.031)
], 28, jacket, [0,2,9,12,14,16,18], 4, (.542,.173,.061))


def drape(spec, a):
    y, width = spec
    crease = cos(12*a+2*y)
    r = width*(1+.045*crease)
    return r*sin(a), y+.024*cos(a*3+.13), r*cos(a), stroke(.94+.114*crease)


sculpt("pleats", [(-.467,.454),(-.431,.472),(-.37,.461),(-.22,.435),
                   (.13,.392),(.394,.372),(.457,.323)],24,drape,[0,1,4,6],3,(.163,.127,.106))


def tailored(leg):
    def taper(spec, a):
        # Local -Y meets the shoulder or hip. Pinch the cloth at wrists
        # and ankles with a faint shade beneath each fold.
        y, r, tint = spec
        fold = sin(5*a-2*y)+.28*sin(3*a+17*y)+.67*sin(a*2+y*3)
        r *= .989+.028*fold
        x, z = r*sin(a), r*cos(a)
        y += (.014 if leg else .019)*sin(3*a+13*y)*fade(y/.46)
        return x,y,z,stroke(tint+.046*fold)
    return taper


sculpt("sleeve", [
    (-.488,.32,.91),(-.398,.422,1),(-.302,.458,1.08),(-.186,.423,.919),
    (-.112,.426,.986),(.008,.393,1.059),(.183,.37,.92),(.209,.351,.87),
    (.275,.375,1.09),(.397,.313,.817),(.412,.329,.91),(.489,.299,.98)
],12,tailored(False),[0,2,6,9,11],2,(.542,.173,.061))
sculpt("trouser", [
    (-.487,.397,.831),(-.444,.428,.947),(-.296,.409,.91),(-.207,.421,1.06),
    (-.006,.409,1),(.213,.413,1.091),(.256,.397,.819),(.307,.456,.969),
    (.353,.467,1.09),(.398,.397,.79),(.421,.462,1.069),(.486,.456,.934)
],12,tailored(True),[0,1,4,8,11],2,(.129,.15,.204))


def shoe(spec, a):
    y, w, front, back = spec
    u,v=sin(a), cos(a)
    z = (front+back)*.5 + (front-back)*.5*math.copysign(abs(v)**.792,v)
    return w*u,y,z,stroke(.721+.31*fade(y/.28))


sculpt("loafer", [
    (-.483,.418,.473,-.452),(-.349,.477,.49,-.489),(-.08,.46,.47,-.471),
    (.031,.441,.423,-.443),(.078,.404,.25,-.416),(.32,.373,.104,-.409),
    (.476,.337,.045,-.367)
],14,shoe,[0,1,3,6],2,(.108,.075,.05))
