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
    if kind=='gas':
        for d in (-.19,.19):
            g=C('gas',(.32,.37,.42),.3);cyl(x+d,y,.53,.16,.8,g)
            bpy.ops.mesh.primitive_uv_sphere_add(radius=.16,location=(x+d,y,.93));o=bpy.context.object;o.scale=(1,1,.6);link(o,g);cyl(x+d,y,1.06,.05,.09,brass)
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

P=sys.argv[-1];yellow=C('yellow',(.8,.45,.01),.4)
back=mat('back',(.72,.66,.57),.8)
box(0,.6,3,14,.1,7,back,0);box(0,-3,-.05,14,8,.1,back,0)
if P=='barrada':
    w,h=.95,2.02;cabinet(0,.95,.85,.5,y=0,kind='water')
    box(0,.22,1.3,.9,.05,.75,mat('s2',(.6,.62,.64),.2,1))
    for d in (-1,1): box(d*.46,0,1.32,.05,.5,.78,steel)
    box(0,0,1.98,1.02,.55,.55,steel)
    for i in range(16): box(-.43+i*.058,-.285,1.98,.034,.03,.5,wood,.004)
    for d in (-.14,.14): cyl(d,.06,1.35,.02,.2,brass,(math.pi/2,0,0))
if P=='cylinder': w,h=.95,1.4;cabinet(0,.95,1.3,.55,y=0,kind='gas')
if P=='container': w,h=1.5,1.1;cabinet(0,1.5,1.0,.6,y=0,kind='bin',sticker=True)
if P=='storage': w,h=1.15,2.15;cabinet(0,1.15,2.05,.5,y=0,kind='hall')
if P=='flower':
    w,h=1.5,.95
    for i in range(25): box(-.72+i*.06,-.25,.31,.036,.025,.5,wood,.004)
    box(0,0,.3,1.48,.46,.52,steel);box(0,0,.6,1.58,.56,.06,steel)
    leaves(0,0,.82,.62,.16,.17,520,.055)
    if OPEN:
        f=mat('fl',(.65,.05,.14),.5);f2=mat('fl2',(.9,.86,.75),.5)
        for i in range(90): box(random.uniform(-.65,.65),random.uniform(-.2,.1),random.uniform(.84,1.08),.045,.045,.04,f if i%3 else f2,.015)
def light(kind,loc,e,col,rot=(0,0,0),size=1):
    l=bpy.data.lights.new('l',kind);l.energy=e;l.color=col
    if kind=='AREA': l.size=size
    o=bpy.data.objects.new('l',l);S.collection.objects.link(o);o.location=loc;o.rotation_euler=rot
light('SUN',(0,0,0),2.2,(1,.88,.7),(math.radians(48),math.radians(-35),0))
light('AREA',(2.5,-3,2.5),60,(1,.95,.9),(math.radians(70),math.radians(40),0),2)
wd=bpy.data.worlds.new('w');S.world=wd;wd.use_nodes=True;bg=wd.node_tree.nodes['Background'];bg.inputs[0].default_value=(.8,.78,.75,1);bg.inputs[1].default_value=.55
H=max(h*1.45,(w+.55)*1.3);cam=bpy.data.cameras.new('c');cam.lens=70;c=bpy.data.objects.new('c',cam);S.collection.objects.link(c);S.camera=c
c.location=(0,-H*70/36,h*.5+.18);c.rotation_euler=(math.radians(90),0,0)
S.render.engine='CYCLES';S.cycles.samples=14;S.cycles.use_denoising=True;S.cycles.max_bounces=5
S.render.resolution_x=800;S.render.resolution_y=1000;S.view_settings.view_transform='AgX';S.view_settings.look='AgX - Medium High Contrast'
S.render.image_settings.file_format='JPEG';S.render.image_settings.quality=90
S.render.filepath=f"/tmp/r/cat_{P}{'_open' if OPEN else ''}.jpg";bpy.ops.render.render(write_still=True)
