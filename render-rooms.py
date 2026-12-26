import bpy,sys,math,random
from mathutils import Vector
bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; random.seed(3)
def mat(n,col,rough=.5,metal=0,noise=None,col2=None,stretch=(1,1,1),bump=0,emit=0):
    m=bpy.data.materials.new(n);m.use_nodes=True;N=m.node_tree.nodes;L=m.node_tree.links;b=N['Principled BSDF']
    b.inputs['Base Color'].default_value=(*col,1);b.inputs['Roughness'].default_value=rough;b.inputs['Metallic'].default_value=metal
    if emit: b.inputs['Emission Color'].default_value=(*col,1);b.inputs['Emission Strength'].default_value=emit
    if noise:
        tc=N.new('ShaderNodeTexCoord');mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=stretch
        t=N.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=noise;t.inputs['Detail'].default_value=9;t.inputs['Distortion'].default_value=.6
        r=N.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.42;r.color_ramp.elements[1].position=.62
        r.color_ramp.elements[0].color=(*col,1);r.color_ramp.elements[1].color=(*col2,1)
        L.new(tc.outputs['Object'],mp.inputs[0]);L.new(mp.outputs[0],t.inputs['Vector']);L.new(t.outputs['Fac'],r.inputs[0]);L.new(r.outputs[0],b.inputs['Base Color'])
        if bump:
            bp=N.new('ShaderNodeBump');bp.inputs['Strength'].default_value=bump;bp.inputs['Distance'].default_value=.02;L.new(t.outputs['Fac'],bp.inputs['Height']);L.new(bp.outputs[0],b.inputs['Normal'])
    return m
wood=mat('wood',(.105,.043,.022),.42,noise=3,col2=(.19,.085,.042),stretch=(14,14,1),bump=.25)
steel=mat('steel',(.012,.012,.012),.32,.8); plaster=mat('plaster',(.76,.70,.61),.85,noise=40,col2=(.78,.72,.63),bump=.15)
trim=mat('trim',(.83,.80,.74),.45); marble=mat('marble',(.72,.68,.62),.09,noise=1.1,col2=(.5,.45,.38),stretch=(1,2.5,1))
brass=mat('brass',(.55,.36,.14),.25,1); rug=mat('rug',(.42,.30,.2),.95,noise=60,col2=(.55,.43,.3),bump=.8)
green=mat('green',(.05,.11,.025),.6); pot=mat('pot',(.62,.55,.45),.35); glow=mat('glow',(1,.72,.42),.5,emit=9)
mirror=mat('mirror',(.85,.85,.85),.02,1)
def link(o,m):
    o.data.materials.append(m);return o
def box(x,y,z,w,d,h,m,bev=.006):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z));o=bpy.context.object;o.scale=(w,d,h);bpy.ops.object.transform_apply(location=False,rotation=False,scale=True)
    if bev: md=o.modifiers.new('b','BEVEL');md.width=bev;md.segments=2
    return link(o,m)
def cyl(x,y,z,r,h,m,rot=(0,0,0),v=48):
    bpy.ops.mesh.primitive_cylinder_add(vertices=v,radius=r,depth=h,location=(x,y,z),rotation=rot);return link(bpy.context.object,m)

leafmesh=None
def leaves(x,y,z,rx,ry,rz,n,size=.05):
    global leafmesh
    if leafmesh is None:
        bpy.ops.mesh.primitive_uv_sphere_add(segments=8,ring_count=5,radius=1);o=bpy.context.object;o.data.materials.append(green);leafmesh=o.data;bpy.data.objects.remove(o)
    for k in range(n):
        o=bpy.data.objects.new('f',leafmesh);S.collection.objects.link(o)
        o.location=(x+random.uniform(-1,1)*rx,y+random.uniform(-1,1)*ry,z+random.uniform(-1,1)*rz);o.scale=(size,size*.45,size*.12);o.rotation_euler=[random.uniform(-1.5,1.5) for _ in range(3)]
def door(x,w,h,m,y=-.03):
    box(x,y,h/2,w+.14,.06,h+.07,trim,.01);box(x,y-.04,h/2,w,.04,h,m,.01);box(x+w*.35,y-.08,h*.45,.04,.05,.2,brass)
glass=mat('glass',(.25,.38,.42),.05,.7); doorwood=mat('dw',(.19,.1,.05),.4,noise=3,col2=(.3,.17,.09),stretch=(9,9,1))
# room: back wall at y=0 with an arched opening
import os
OPEN=os.environ.get('OPEN')=='1'
def C(n,c,r=.6): return bpy.data.materials.get(n) or mat(n,c,r)
def items(kind,x,y,w,h):
    cols=[C('c1',(.55,.45,.33)),C('c2',(.75,.73,.68)),C('c3',(.08,.14,.25)),C('c4',(.3,.06,.04))]
    def towels(cx,z,n):
        for i in range(n): box(cx,y,z+.035+i*.065,.3,.28,.06,cols[(i+1)%3],.025)
    def basket(cx,z): box(cx,y,z+.11,.34,.3,.22,C('bk',(.33,.2,.09),.9),.04); box(cx,y,z+.23,.3,.26,.05,cols[1],.02)
    def shoes(cx,z):
        for d in (-.07,.07): box(cx+d,y-.03,z+.04,.11,.27,.07,cols[2],.04); box(cx+d,y+.04,z+.09,.1,.11,.06,cols[2],.03)
    if kind=='hall':
        for z in (.5,1.05,1.6): box(x,y,z,w-.08,.42,.025,trim)
        shoes(x-.25,.11);shoes(x+.25,.11);shoes(x-.25,.51);shoes(x+.22,.51);basket(x-.23,1.06);towels(x+.25,1.06,5);towels(x-.25,1.61,4);basket(x+.23,1.61)
    if kind=='books':
        box(x,y,.45,w-.08,.42,.025,trim)
        px=x-w/2+.1
        for i in range(12): box(px+i*.045,y,.6+(i%3)*.012,.035,.26,.26+(i%3)*.025,cols[i%4],.004)
        basket(x+.3,.11);towels(x-.3,.11,4);basket(x+.3,.47)
    if kind=='water':
        blue=C('water',(.12,.42,.75),.08)
        for d in (-.22,.22): cyl(x+d,y,.33,.16,.42,blue);cyl(x+d,y,.57,.06,.07,blue);cyl(x+d,y,.62,.035,.04,cols[1])
    if kind=='bin':
        for d in ((-w/4,w/4) if w>1 else (0,)):
            col=C('binc'+str(d>0),(.02,.16,.08) if d<=0 else (.03,.09,.28),.4)
            box(x+d,y,h*.42,min(w/2,w)-.14,.36,h*.62,col,.05);box(x+d,y,h*.76,min(w/2,w)-.1,.4,.06,col,.02)
def cabinet(x,w,h,d,y=-.36,kind=None,sticker=False):
    base=.09
    box(x,y+d/2-.04,base+h/2,w-.04,.02,h,C('liner',(.42,.3,.2),.7))
    box(x,y,base+.01,w-.04,d-.06,.02,trim)
    if not OPEN: box(x,y+.02,base+h/2,w-.04,d-.06,h,steel)
    elif kind: items(kind,x,y,w,h)
    for s in (-1,1):
        n=int(d/.055)
        for i in range(n): box(x+s*(w/2-.012),y-d/2+.04+i*(d-.08)/max(n-1,1),base+h/2,.022,.032,h-.05,wood,.004)
        e0=bpy.data.objects.new('hinge',None);S.collection.objects.link(e0);e0.location=(x+s*w/2,y-d/2,0);bpy.context.view_layer.update()
        dw=w/2-.012;cx=x+s*w/4;n=int((dw-.06)/.052);parts=[]
        for i in range(n): parts.append(box(cx-(dw-.08)/2+i*(dw-.08)/(n-1),y-d/2-.004,base+h/2,.032,.03,h-.07,wood,.004))
        for e in (-1,1): parts.append(box(cx+e*(dw/2-.012),y-d/2-.008,base+h/2,.03,.042,h-.01,steel))
        for z in (base+.02,base+h-.02): parts.append(box(cx,y-d/2-.008,z,dw,.042,.038,steel))
        parts.append(box(x+s*.045,y-d/2-.05,base+h*.52,.018,.02,.16,steel))
        if sticker: parts.append(box(cx,y-d/2-.035,h*.68,.15,.01,.17,yellow))
        for o in parts: o.parent=e0;o.matrix_parent_inverse=e0.matrix_world.inverted()
        if OPEN: e0.rotation_euler=(0,0,s*math.radians(108))
    box(x,y-.005,base+h+.025,w+.07,d+.08,.05,steel,.008);box(x,y,base/2+.01,w,d,base-.02,steel)
SC=sys.argv[-3]
if SC=='hall':
    cabinet(-1.55,1.15,2.05,.5,kind='hall'); cabinet(1.7,1.25,.75,.5,kind='books')
    floor=box(0,-1.9,-.05,9,9.2,.1,marble,0)
    for i in range(-4,5): box(i*.9,-2.5,.0005,.006,8,.001,trim,0)
    for x in (-2.75,2.75): box(x,.15,1.7,3.6,.3,3.4,plaster,0)
    box(0,.15,3.05,1.9,.3,.7,plaster,0)
    # arch surround
    for s in (-1,1): box(s*.98,-.04,1.1,.11,.1,2.2,trim,.02)
    def arch(cx,y,half,spring,rise):
        pts=[(cx+half*math.cos(math.pi*i/32),spring+rise*math.sin(math.pi*i/32)) for i in range(33)]
        cu=bpy.data.curves.new('a','CURVE');cu.dimensions='3D';cu.bevel_depth=.055;sp=cu.splines.new('POLY');sp.points.add(32)
        for p,(x,z) in zip(sp.points,pts): p.co=(x,y,z,1)
        o=bpy.data.objects.new('a',cu);S.collection.objects.link(o);cu.materials.append(trim)
        V=[(x,y+.05,z) for x,z in pts]+[(x,y+.05,spring+rise+.08) for x,z in pts]
        me=bpy.data.meshes.new('s');me.from_pydata(V,[],[(i,i+1,i+34,i+33) for i in range(32)]);o=bpy.data.objects.new('s',me);S.collection.objects.link(o);me.materials.append(plaster)
    arch(0,-.04,.95,2.15,.5)
    # room beyond the arch
    box(0,2.6,1.6,4,.1,3.4,plaster,0);box(-.25,2.3,.45,1.5,.5,.9,trim,.02);box(-.25,2.28,.93,1.6,.56,.05,steel)
    cyl(-.25,2.2,1.9,.14,.16,glow)
    for x in (-2.75,2.75):
        for dx in (-1.25,1.25): box(x+dx*.95,-.005,1.75,.03,.025,2.5,trim)
        for z in (.5,3.0): box(x,-.005,z,2.4,.025,.03,trim)
        box(x,-.02,.07,3.6,.04,.14,trim)
    # mirror, lamp, vase
    cyl(1.7,-.03,1.78,.47,.04,brass,(math.pi/2,0,0),96);cyl(1.7,-.055,1.78,.43,.02,mirror,(math.pi/2,0,0),96)
    cyl(-2.75,-.45,.22,.2,.44,pot);cyl(-2.75,-.45,.8,.025,.9,doorwood);leaves(-2.75,-.45,1.45,.36,.25,.42,420,.055)
    box(2.95,-.02,1.75,.55,.03,.75,brass);box(2.95,-.04,1.75,.49,.02,.69,plaster);box(2.9,-.055,1.68,.22,.01,.3,rug)
    cyl(2.05,-.38,.98,.1,.2,pot);cyl(1.3,-.38,.93,.07,.1,brass)
    for k in range(230):
        a=random.random()*6.28;t=random.random()
        bpy.ops.mesh.primitive_uv_sphere_add(segments=8,ring_count=5,radius=.04,location=(2.05+math.cos(a)*.22*t,-.38+math.sin(a)*.16*t,1.12+random.random()*.45))
        o=bpy.context.object;o.scale=(1,.45,.18);o.rotation_euler=(random.random()*3,random.random()*3,a);link(o,green)
    cyl(-.05,-1.2,3.1,.006,.7,steel);cyl(-.05,-1.2,2.72,.19,.06,brass);cyl(-.05,-1.2,2.685,.15,.015,glow)
    box(0,-1.75,.012,2.6,1.7,.02,rug,.008)
    # enclosure so light bounces
    box(-4.3,-2.5,3.0,.1,8,1.0,plaster,0);box(-4.3,-5.6,1.3,.1,1.8,2.6,plaster,0);box(-4.3,-1.0,1.3,.1,2.0,2.6,plaster,0)
    box(4.3,-2.5,1.75,.1,8,3.5,plaster,0);box(0,-2.5,3.45,9,8,.1,trim,0);box(0,-6.6,1.7,9,.1,3.5,plaster,0)
if SC=='kitchen':
    box(0,-1.9,-.05,9,9.2,.1,marble,0);box(0,.15,1.7,9,.3,3.4,plaster,0)
    for x in (-2.0,):
        box(x,-.35,.46,2.2,.62,.86,trim,.012);box(x,-.36,.91,2.28,.68,.05,steel);box(x,-.2,2.35,2.2,.36,.8,trim,.012)
        for i in range(4): box(x-.83+i*.55,-.68,.46,.012,.01,.8,steel,0);box(x-.83+i*.55,-.39,2.35,.012,.01,.74,steel,0)
        box(x,-.01,1.45,2.2,.02,1.0,marble,0)
    cabinet(.05,.95,.85,.5,kind='water')
    box(.05,-.14,1.3,.9,.05,.75,mat('steelw',(.6,.62,.64),.2,1));cabinet(.05,.95,.5,.5) if False else None
    for s in (-1,1): box(.05+s*.46,-.36,1.32,.05,.5,.78,steel)
    box(.05,-.36,1.98,1.02,.55,.55,steel)
    for i in range(16): box(-.38+i*.058,-.645,1.98,.034,.03,.5,wood,.004)
    for s in (-.14,.14): cyl(.05+s,-.3,1.35,.02,.2,brass,(math.pi/2,0,0))
    for i in range(4): cyl(-.22+i*.1,-.45,1.02,.032,.1,pot)
    door(1.45,.9,2.3,doorwood);door(2.75,.9,2.3,glass)
    cyl(-1.5,-.4,1.05,.11,.22,pot);leaves(-1.5,-.4,1.3,.2,.15,.18,90)
    cyl(-2.4,-.4,1.0,.16,.1,brass)
    box(4.3,-2.5,1.75,.1,8,3.5,plaster,0);box(-4.3,-1,1.75,.1,3,3.5,plaster,0);box(0,-2.5,3.45,9,8,.1,trim,0)
    for x in (-1.5,1.5): cyl(x,-1.2,3.39,.1,.02,glow)
if SC=='garden':
    w=None
    lawn=mat('lawn',(.045,.12,.02),.95,noise=45,col2=(.1,.22,.04),bump=1)
    paving=mat('pave',(.3,.26,.22),.85,noise=5,col2=(.42,.37,.3),bump=.3)
    yellow=mat('yellow',(.8,.45,.01),.4)
    def tiles():
        for i in range(-9,10): box(i*.5,-2.5,.001,.008,6,.001,steel,0)
        for j in range(12): box(0,-5.4+j*.5,.001,10,.008,.001,steel,0)
    box(0,-2,-.05,14,10,.1,lawn,0);box(0,-1.1,.003,12,2.0,.01,paving,0);tiles() if False else None
    box(-2.3,.35,1.6,2.8,.3,3.2,plaster,0);box(-2.3,.3,3.25,3.0,.4,.14,trim);door(-2.5,1.0,2.35,doorwood,.17)
    box(1.7,.35,.55,5.4,.3,1.1,plaster,0);box(1.7,.33,1.14,5.5,.38,.08,trim)
    leaves(1.4,.75,1.55,2.6,.25,.45,2600,.07)
    door(3.0,.85,1.9,steel,.15)
    for i in range(7): box(2.66+i*.11,.08,.98,.025,.03,1.75,brass,0)
    cyl(.2,.9,1.6,.11,3.2,doorwood)
    for a in range(12):
        for i in range(1,12):
            t=a*math.pi/6;leaves(.2+math.cos(t)*i*.11,.9+math.sin(t)*i*.11,3.2-i*i*.004,.04,.04,.02,5,.11)
    flower=mat('flower',(.6,.04,.12),.5);white2=mat('white2',(.85,.8,.7),.5)
    leaves(2.0,.05,.12,.5,.14,.1,260,.05);leaves(-1.75,.02,.14,.28,.12,.12,160,.05)
    for i in range(46): box(2.0+random.uniform(-.48,.48),random.uniform(-.1,.14),.16+random.random()*.12,.035,.035,.03,flower if i%2 else white2,.012)
    for x in (-1.45,-3.3): box(x,.15,1.95,.12,.12,.26,steel);box(x,.08,1.95,.07,.02,.16,glow)
    def binbox(x,w,h): cabinet(x,w,h,.55,kind='bin',sticker=True)
    binbox(-.55,1.35,.95);binbox(.95,.6,.8)
if SC=='front':
    w=None
    lawn=mat('lawn',(.045,.12,.02),.95,noise=45,col2=(.1,.22,.04),bump=1)
    paving=mat('pave',(.3,.26,.22),.85,noise=5,col2=(.42,.37,.3),bump=.3)
    yellow=mat('yellow',(.8,.45,.01),.4)
    def tiles():
        for i in range(-9,10): box(i*.5,-2.5,.001,.008,6,.001,steel,0)
        for j in range(12): box(0,-5.4+j*.5,.001,10,.008,.001,steel,0)
    white=mat('stucco',(.66,.65,.62),.95,noise=55,col2=(.76,.75,.72),bump=1)
    box(0,-2.5,-.05,11,6.4,.1,paving,0);tiles();box(0,.25,1.7,10,.3,3.4,white,0);box(0,.05,3.3,10,.3,.16,steel)
    BEFORE=os.environ.get('BEFORE')=='1'
    if BEFORE:
        grime=mat('gw',(.42,.37,.29),.95,noise=3.2,col2=(.7,.68,.63),bump=1,stretch=(1.2,1,.7))
        for o in S.collection.all_objects:
            if o.type=='MESH' and o.data.materials and o.data.materials[0]==white: o.data.materials[0]=grime
        rust=mat('rust',(.09,.03,.012),.7,.5,noise=34,col2=(.3,.15,.07),bump=.6)
        old=mat('old',(.33,.31,.24),.6,noise=5,col2=(.62,.6,.5),bump=.3)
        dirt=mat('dirt',(.05,.035,.02),.95);face=mat('face',(.85,.83,.72),.25)
        red=mat('red',(.35,.02,.01),.4);blk=mat('blk',(.012,.012,.012),.55);blue=mat('blu',(.02,.07,.25),.5);ylw=mat('ylw',(.6,.4,.02),.5)
        def tube(pts,r,m,smooth=False):
            cu=bpy.data.curves.new('t','CURVE');cu.dimensions='3D';cu.bevel_depth=r;cu.bevel_resolution=4
            sp=cu.splines.new('BEZIER' if smooth else 'POLY')
            P=sp.bezier_points if smooth else sp.points;P.add(len(pts)-1)
            for p,c in zip(P,pts):
                if smooth: p.co=c;p.handle_left_type=p.handle_right_type='AUTO'
                else: p.co=(*c,1)
            o=bpy.data.objects.new('t',cu);S.collection.objects.link(o);cu.materials.append(m)
        box(-1.5,-.02,1.62,1.25,.04,1.45,rust)
        for dx in (-.3,.3):
            x=-1.5+dx
            box(x,-.1,1.9,.42,.14,.56,old,.035)
            cyl(x,-.18,2.0,.13,.03,steel,(math.pi/2,0,0));cyl(x,-.2,2.0,.112,.012,face,(math.pi/2,0,0))
            for k in range(9):
                t=math.radians(-130+k*32.5);box(x+.088*math.sin(t),-.209,2.0+.088*math.cos(t),.008,.003,.018,blk,0)
            box(x+.025,-.212,2.02,.008,.003,.085,red,0).rotation_euler=(0,.6,0)
            box(x,-.173,1.77,.2,.008,.065,blk,.002)
            for k in range(5): box(x-.072+k*.036,-.18,1.77,.024,.002,.044,face,0)
            box(x-.09,-.173,1.68,.1,.006,.04,ylw,0)
            for ex in (-.17,.17):
                for ez in (1.68,2.13): cyl(x+ex,-.175,ez,.014,.012,rust,(math.pi/2,0,0))
            tube([(x,-.1,1.62),(x,-.1,1.28),(x+.14,-.1,1.2),(x+.14,-.1,.55),(x+.14,-.04,.02)],.034,rust)
            for z in (1.45,.8): cyl(x if z>1.3 else x+.14,-.1,z,.048,.09,old)
            cyl(x,-.14,1.45,.025,.09,steel,(math.pi/2,0,0));cyl(x,-.19,1.45,.075,.018,red,(math.pi/2,0,0))
        tube([(-2.6,-.08,1.12),(-2.0,-.08,1.12),(-1.0,-.08,1.12),(-.55,-.08,1.12),(-.55,-.08,2.6),(-.55,-.02,3.2)],.028,rust)
        box(-.25,-.07,1.75,.36,.1,.46,old,.015)
        for i in range(5): box(-.36+i*.055,-.13,1.76,.032,.02,.09,blk,.004)
        box(.03,-.13,1.75,.3,.015,.46,old,.01).rotation_euler=(0,0,-.9)
        for i in range(16):
            m=(blk,blk,blk,red,blue,ylw)[i%6];x0=random.uniform(-2.1,-.3);x1=x0+random.uniform(-.7,.9);z0=random.uniform(1.25,2.3)
            tube([(x0,-.16,z0),((x0+x1)/2+random.uniform(-.2,.2),-.2-random.random()*.12,random.uniform(.55,1.3)),(x1,-.1,random.uniform(.9,2.5))],.007+random.random()*.006,m,True)
        tube([(-.25,-.1,1.5),(.15,-.2,.5),(-.3,-.4,.04),(-1.0,-.7,.03),(-.6,-.9,.03),(-.3,-.6,.05),(-.9,-.45,.03)],.013,blk,True)
        tube([(-3.6,-.03,2.75),(-2.3,-.06,2.4),(-1.2,-.06,2.55),(.4,-.06,2.3),(2.1,-.03,2.7)],.011,blk,True)
        for x,c in ((.0,rust),(.52,mat('cr',(.22,.04,.02),.55,.4,noise=26,col2=(.3,.09,.04),bump=.3)),(1.02,mat('cg',(.16,.19,.2),.5,.4,noise=24,col2=(.32,.34,.34),bump=.3))):
            cyl(x,-.45,.45,.19,.88,c);cyl(x,-.45,.03,.17,.07,steel)
            bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=24,radius=.19,location=(x,-.45,.89));o=bpy.context.object;o.scale=(1,1,.6);bpy.ops.object.shade_smooth();link(o,c)
            cyl(x,-.45,1.02,.085,.1,steel);cyl(x,-.45,1.09,.035,.1,brass)
            tube([(x,-.45,1.1),(x-.15,-.3,1.35),(x-.4,-.12,1.15),(-.55,-.08,1.12)],.016,blk,True)
        cyl(1.55,-.75,.17,.17,.7,rust,(0,math.pi/2,.35))
        box(1.75,-.35,.2,.5,.3,.4,mat('card',(.25,.14,.06),.95,noise=8,col2=(.38,.24,.12)),.02).rotation_euler=(0,.12,.2)
        for i in range(46):
            x=random.uniform(-2.6,2.0);y=random.uniform(-1.5,-.1)
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1,radius=random.uniform(.018,.055),location=(x,y,.025));o=bpy.context.object;o.scale=(1,1,.4);link(o,(face,dirt,old,dirt,blue)[i%5])
        for i in range(22): cyl(random.uniform(-2.4,1.6),random.uniform(-1.3,-.1),.002+i*.00005,random.uniform(.04,.16),.002,dirt,v=10)
        for i in range(70):
            x=-1.5+random.choice((-.16,.44,.3))+random.uniform(-.05,.05)
            box(x,.092,random.uniform(.1,1.0),random.uniform(.006,.018),.002,random.uniform(.05,.35),dirt,0)
    else:
        box(-1.5,-.005,1.62,1.1,.03,1.36,steel)
        if OPEN:
            box(-1.5,-.03,1.62,1.0,.02,1.24,C('panel',(.45,.46,.45),.5))
            for dx in (-.24,.24):
                box(-1.5+dx,-.07,1.85,.34,.08,.42,C('mbox',(.7,.72,.7),.4),.02);cyl(-1.5+dx,-.12,1.9,.1,.02,C('dial',(.9,.9,.86),.2),(math.pi/2,0,0));box(-1.5+dx,-.135,1.92,.008,.005,.08,steel,0)
                cyl(-1.5+dx,-.08,1.36,.022,.58,brass);cyl(-1.5+dx,-.1,1.3,.06,.04,C('valve',(.5,.03,.02),.35),(math.pi/2,0,0))
            cyl(-1.5,-.08,1.12,.025,.62,brass,(0,math.pi/2,0))
        for s in (-1,1):
            e0=bpy.data.objects.new('hinge',None);S.collection.objects.link(e0);e0.location=(-1.5+s*.54,-.11,0);bpy.context.view_layer.update();parts=[]
            for i in range(8): parts.append(box(-1.5+s*.265-.22+i*.063,-.11,1.6,.04,.03,.9,wood,.004))
            for z in (1.08,2.16): parts.append(box(-1.5+s*.265,-.11,z,.5,.02,.13,C('mesh',(.04,.04,.04),.5)))
            for dx in (-.25,.25): parts.append(box(-1.5+s*.265+dx,-.12,1.62,.025,.04,1.3,steel))
            if s<0: parts.append(box(-1.72,-.135,1.75,.14,.005,.12,yellow))
            for o in parts: o.parent=e0;o.matrix_parent_inverse=e0.matrix_world.inverted()
            if OPEN: e0.rotation_euler=(0,0,s*math.radians(108))
        y=-.85
        box(.55,y,.3,1.95,.5,.52,steel)
        for i in range(32): box(-.38+i*.06,y-.26,.31,.036,.025,.5,wood,.004)
        box(.55,y,.6,2.05,.58,.06,steel)
        for x in (-.1,.35,.85,1.3): leaves(x,y,.82,.17,.14,.18,110,.055)
    door(2.8,1.0,2.3,glass,.08)
    cyl(-2.7,-.05,2.6,.07,.2,steel)
def light(kind,loc,e,col,rot=(0,0,0),size=1):
    l=bpy.data.lights.new('l',kind);l.energy=e;l.color=col
    if kind=='AREA': l.size=size
    if kind=='SUN': l.angle=.02
    o=bpy.data.objects.new('l',l);S.collection.objects.link(o);o.location=loc;o.rotation_euler=rot;return o

if SC in ('garden','front'):
    w=bpy.data.worlds.new('w');S.world=w;w.use_nodes=True;bg=w.node_tree.nodes['Background'];bg.inputs[0].default_value=(.32,.52,.85,1);bg.inputs[1].default_value=.85
    N=w.node_tree.nodes;tc=N.new('ShaderNodeTexCoord');mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(1,1,3.5);t=N.new('ShaderNodeTexNoise');t.inputs['Scale'].default_value=2.6;t.inputs['Detail'].default_value=10;t.inputs['Roughness'].default_value=.62
    r=N.new('ShaderNodeValToRGB');r.color_ramp.elements[0].position=.46;r.color_ramp.elements[1].position=.72;r.color_ramp.elements[0].color=(.22,.42,.82,1);r.color_ramp.elements[1].color=(.95,.93,.9,1)
    L=w.node_tree.links;L.new(tc.outputs['Generated'],mp.inputs[0]);L.new(mp.outputs[0],t.inputs['Vector']);L.new(t.outputs['Fac'],r.inputs[0]);L.new(r.outputs[0],bg.inputs[0])
    light('SUN',(0,0,0),3.6,(1,.9,.74),(math.radians(48),math.radians(-28),0))
else:
    light('SUN',(0,0,0),2.6,(1,.84,.62),(math.radians(24),math.radians(-62),0))
    light('AREA',(-4.1,-3.3,1.8),130,(1,.93,.83),(0,-math.pi/2,0),2.4);light('AREA',(0,-3,3.35),55,(1,.95,.88),size=2.5);light('AREA',(0,1.3,3.0),40,(1,.82,.6),size=1.2)
cam=bpy.data.cameras.new('c');cam.lens=29;cam.shift_y=-.03;c=bpy.data.objects.new('c',cam);S.collection.objects.link(c);S.camera=c
c.location=(0,-5.3,1.45);c.rotation_euler=(math.radians(90),0,0)
W,n=int(sys.argv[-2]),int(sys.argv[-1])
S.render.engine='CYCLES';S.cycles.samples=n;S.cycles.use_denoising=True;S.cycles.max_bounces=6
S.render.resolution_x=W;S.render.resolution_y=W*9//16;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast';S.view_settings.exposure=.15
S.render.image_settings.file_format='JPEG';S.render.image_settings.quality=93;T=os.environ.get('TILE')
if T is not None:
    k=int(T);S.render.use_border=True;S.render.use_crop_to_border=True;S.render.border_min_x=k/3;S.render.border_max_x=(k+1)/3;S.render.border_min_y=0;S.render.border_max_y=1
S.render.filepath=f"/tmp/r/{SC}{'_open' if OPEN else ''}{'_before' if os.environ.get('BEFORE') else ''}{'_t'+os.environ['TILE'] if os.environ.get('TILE') else ''}.jpg";bpy.ops.render.render(write_still=True)
