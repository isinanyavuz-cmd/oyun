# Üç yeni oyunun kapaklarını çizen Blender sahnesi (kapak-35..37).
# Kurulum: pip install bpy   (ayrı bir sanal ortamda)
# Çalıştırma: python arac/gezegen-kapak-sahnesi.py <devre|piramit|kim> <genişlik> <örnek sayısı> <çıktı klasörü>
# Kapak boyutu 828x462'dir; çıkan PNG webp'ye çevrilip gezegen/assets/kapak-N.webp olarak konur.
import bpy,math,sys,os
from mathutils import Vector
which=sys.argv[1];W=int(sys.argv[2]);S=int(sys.argv[3]);OUT=os.path.abspath(sys.argv[4])
bpy.ops.wm.read_factory_settings(use_empty=True)
sc=bpy.context.scene
sc.render.engine='CYCLES';sc.cycles.samples=S;sc.cycles.use_denoising=True;sc.render.threads_mode='FIXED';sc.render.threads=4
sc.render.resolution_x=W;sc.render.resolution_y=round(W*462/828)
sc.view_settings.view_transform='Standard'
def lin(h):
    c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple(x/12.92 if x<.04045 else ((x+.055)/1.055)**2.4 for x in c)+(1,)
def mat(h,rough=.2,metal=0,emit=0,trans=0):
    m=bpy.data.materials.new('m');m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];i=b.inputs
    i['Base Color'].default_value=lin(h);i['Roughness'].default_value=rough;i['Metallic'].default_value=metal
    i['Coat Weight'].default_value=.6;i['Coat Roughness'].default_value=.08
    if emit:i['Emission Color'].default_value=lin(h);i['Emission Strength'].default_value=emit
    if trans:i['Transmission Weight'].default_value=trans
    return m
def fin(o,m,bev=0,sub=0):
    o.data.materials.append(m)
    if bev:
        b=o.modifiers.new('b','BEVEL');b.width=bev;b.segments=8;b.limit_method='ANGLE'
    if sub:
        s=o.modifiers.new('s','SUBSURF');s.levels=s.render_levels=sub
    for p in o.data.polygons:p.use_smooth=True
    return o
def box(loc,size,m,rot=(0,0,0),bev=.16):
    bpy.ops.mesh.primitive_cube_add(size=1,location=loc,rotation=rot);o=bpy.context.object;o.scale=size;bpy.ops.object.transform_apply(location=False,rotation=False,scale=True);return fin(o,m,bev)
def cyl(loc,r,d,m,rot=(0,0,0),bev=.1):
    bpy.ops.mesh.primitive_cylinder_add(radius=r,depth=d,location=loc,rotation=rot,vertices=96);return fin(bpy.context.object,m,bev)
def sph(loc,r,m,scale=(1,1,1),rot=(0,0,0)):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=loc,rotation=rot,segments=64,ring_count=32);o=bpy.context.object;o.scale=scale;return fin(o,m)
def tor(loc,R,r,m,rot=(math.pi/2,0,0)):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r,location=loc,rotation=rot,major_segments=96,minor_segments=32);return fin(bpy.context.object,m)
def tube(pts,r,m):
    c=bpy.data.curves.new('c','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=10;c.resolution_u=32;c.use_fill_caps=True
    s=c.splines.new('BEZIER');s.bezier_points.add(len(pts)-1)
    for p,q in zip(s.bezier_points,pts):p.co=q;p.handle_left_type=p.handle_right_type='AUTO'
    o=bpy.data.objects.new('t',c);sc.collection.objects.link(o);c.materials.append(m);return o
GOLD=mat('ffc31a',.2,.12)
def star(x,z,s,rz=0,y=.4):
    v=[];n=5
    for k in range(10):
        a=math.pi/2+k*math.pi/5;r=1 if k%2==0 else .56;v.append((r*math.cos(a),0,r*math.sin(a)))
    v=[(a,-.0,c) for a,_,c in v]
    me=bpy.data.meshes.new('s');vv=[(a,-.16,c) for a,_,c in v]+[(a,.16,c) for a,_,c in v]+[(0,-.36,0),(0,.36,0)]
    f=[]
    for k in range(10):
        j=(k+1)%10;f+=[(k,j,20),(j+10,k+10,21),(j,k,k+10,j+10)]
    me.from_pydata(vv,[],f);me.update();o=bpy.data.objects.new('s',me);sc.collection.objects.link(o)
    bpy.context.view_layer.objects.active=o
    fin(o,GOLD);b=o.modifiers.new('b','BEVEL');b.width=.13;b.segments=6;b.limit_method='NONE'
    o.scale=(s*1.25,)*3;o.location=(x,y,z);o.rotation_euler=(.1,rz,.35)
def spark(x,z,s):
    m=mat('ffffff',emit=1.3)
    me=bpy.data.meshes.new('k');v=[]
    for k in range(8):
        a=k*math.pi/4;r=1 if k%2==0 else .2;v.append((r*math.cos(a),0,r*math.sin(a)))
    me.from_pydata(v,[],[tuple(range(8))]);o=bpy.data.objects.new('k',me);sc.collection.objects.link(o);me.materials.append(m);o.location=(x,.9,z);o.scale=(s,)*3;o.visible_shadow=False
def studio(col,edge):
    # tek parça kıvrımlı fon
    prof=[(-7,0)]+[(3+2.5*math.sin(t*math.pi/24),2.5-2.5*math.cos(t*math.pi/24)) for t in range(13)]+[(5.5,14)]
    v=[];f=[]
    for y,z in prof:v+=[(-20,y,z),(20,y,z)]
    for k in range(len(prof)-1):f.append((2*k,2*k+1,2*k+3,2*k+2))
    me=bpy.data.meshes.new('bg');me.from_pydata(v,[],f);me.update();o=bpy.data.objects.new('bg',me);sc.collection.objects.link(o)
    m=mat(col,.75);m.node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value=0;fin(o,m)
    w=bpy.data.worlds.new('w');sc.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(1,1,1,1);w.node_tree.nodes['Background'].inputs[1].default_value=.62
def area(loc,size,e,target=(0,0,1.4),col=(1,1,1)):
    l=bpy.data.lights.new('l','AREA');l.size=size;l.energy=e;l.color=col;o=bpy.data.objects.new('l',l);sc.collection.objects.link(o);o.location=loc;o.rotation_euler=(Vector(target)-Vector(loc)).to_track_quat('-Z','Y').to_euler()
area((-4,-5,7),3,330);area((5,-4,4),2.5,120);area((0,-7,1.5),4,60);area((0,1.2,7.5),2.5,170,(0,5.2,3.6))
cam=bpy.data.cameras.new('c');co=bpy.data.objects.new('c',cam);sc.collection.objects.link(co);sc.camera=co;cam.lens=52
co.location=(0,-10.6,2.7);co.rotation_euler=(Vector((0,0,1.72))-co.location).to_track_quat('-Z','Y').to_euler()
def stars(L):
    for a in L:star(*a)
GS=mat('ffb914',.18,.2)
def face(x,y,z,s):
    k=mat('2a1238',.12);w=mat('ffffff',emit=.6);p=mat('ff7d9c',.4)
    for d in(-1,1):
        sph((x+d*.27*s,y,z),.105*s,k,(1,.5,1.25));sph((x+d*.27*s-.03*s,y-.055*s,z+.045*s),.034*s,w)
        sph((x+d*.45*s,y+.05*s,z-.13*s),.085*s,p,(1,.35,.65))
    tube([(x-.11*s,y-.01,z-.1*s),(x,y-.03,z-.19*s),(x+.11*s,y-.01,z-.1*s)],.026*s,k)
if which=='devre':
    studio('4fe0d2','')
    P=mat('7a2df0');B=mat('ff3d62');C=mat('1b8dff');GR=mat('a9b6da',.2,.7)
    # pil
    cyl((-2.05,0,1.5),.72,1.75,P,bev=.12);cyl((-2.05,0,2.43),.74,.42,GS,bev=.12);cyl((-2.05,0,.5),.74,.34,GS,bev=.12);cyl((-2.05,0,2.74),.26,.3,GS,bev=.08)
    zz=mat('ffe23d',.2,emit=.15)
    me=bpy.data.meshes.new('z');pts=[(.12,.5),(-.32,-.08),(-.03,-.08),(-.14,-.5),(.32,.1),(.03,.1)]
    me.from_pydata([(a,-.07,c) for a,c in pts]+[(a,.07,c) for a,c in pts],[],[tuple(range(6)),tuple(range(11,5,-1))]+[((k+1)%6,k,k+6,(k+1)%6+6) for k in range(6)])
    o=bpy.data.objects.new('z',me);sc.collection.objects.link(o);fin(o,zz,.03);o.location=(-2.05,-.74,1.5)
    # ampul
    x=1.95;Y=mat('ffd21f',.12,emit=.55)
    prof=[(0,.98)]+[(math.sin(a)*.98,math.cos(a)*.98) for a in [i*math.pi/20 for i in range(1,14)]]+[(.62,-.86),(.46,-1.12),(.4,-1.3)]
    me=bpy.data.meshes.new('g');n=96;v=[];f=[]
    for r,z in prof:v+=[(r*math.cos(2*math.pi*k/n),r*math.sin(2*math.pi*k/n),z) for k in range(n)]
    for i in range(len(prof)-1):f+=[(i*n+k,(i+1)*n+k,(i+1)*n+(k+1)%n,i*n+(k+1)%n) for k in range(n)]
    me.from_pydata(v,[],f);me.update();o=bpy.data.objects.new('g',me);sc.collection.objects.link(o);fin(o,Y,0,1);o.location=(x,0,2.13)
    for i,(r,z) in enumerate([(.45,.8),(.43,.62),(.39,.44)]):cyl((x,0,z),r,.19,GR,bev=.07)
    cyl((x,0,.27),.24,.2,mat('5a6799'),bev=.07)
    face(x,-.95,2.12,1.15)
    # iki kablo, kapalı devre
    tube([(-2.05,0,2.85),(-1.75,-.05,3.25),(-1.0,-.1,3.0),(-.35,-.2,2.1),(.35,-.25,1.35),(1.0,-.2,.95),(1.55,0,.72)],.11,B)
    tube([(-1.4,-.2,.45),(-.7,-.55,.22),(.1,-.75,.14),(1.0,-.65,.13),(1.6,-.35,.16),(1.95,-.1,.25)],.11,C)
    stars([(-3.45,2.75,.25,-.25),(.25,3.05,.24,.3),(3.45,2.95,.22,.2),(3.4,.95,.24,-.3)])
    for a in[(-3.3,1.1,.1),(-.6,.95,.09),(3.05,1.9,.08),(1.0,2.5,.07)]:sph((a[0],.3,a[1]),a[2],GS)
    for a in[(-2.95,2.0,.13),(-.5,2.65,.12),(.75,2.0,.1),(3.75,2.1,.12)]:spark(*a)
elif which=='piramit':
    studio('ffd64a','')
    c=['9637f5','11c4c8','ff7a1f','ff4a86','37c94f','1f95ff']
    s=1.02
    k=0
    for r,(cnt) in enumerate([3,2,1]):
        for i in range(cnt):
            box(((i-(cnt-1)/2)*1.09-.85,0,.53+r*1.06),(s,s,s),mat(c[k]),(0,0,0),.17);k+=1
    P=mat('7a2df0')
    # yanda iri artı
    for sz in((1.7,.56,.56),(.55,.55,1.7)):box((2.2,-.1,1.75),sz,P,(0,.18,-.2),.15)
    stars([(-3.25,2.75,.26,-.25),(-2.75,1.55,.16,.3),(1.15,3.05,.24,.25),(3.5,2.85,.22,.2),(3.35,.5,.2,-.3)])
    for a in[(-3.45,1.9,.09),(-2.2,2.6,.1),(1.35,2.2,.08),(3.5,1.7,.09)]:sph((a[0],.3,a[1]),a[2],GS)
    for a in[(-2.6,3.15,.13),(-3.0,.9,.1),(2.3,2.8,.12),(1.3,.8,.1)]:spark(*a)
else:
    studio('b79bff','')
    P=mat('7430ee');D=mat('ff4a86');G=mat('ffb914',.16,.25);I=mat('c8f4ff',.3)
    b=sph((0,.35,1.55),1,P,(2.75,.95,1.18))
    box((0,.35,2.85),(1.15,.75,.6),P,bev=.25);tube([(.1,.35,3.0),(.1,.35,3.3),(.2,.3,3.42),(.5,.2,3.42)],.12,G)
    for z in(1.05,2.05):sph((-2.78,.4,z),.5,D,(.75,.35,1),(0,(.5 if z>1.5 else -.5),0))
    root=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../gezegen/assets/deniz/')
    for i,(xx,im) in enumerate([(-1.5,'1'),(0,'2'),(1.5,'0')]):
        yy=-.62 if i==1 else -.5
        cyl((xx,yy+.02,1.52),.6,.14,I,(math.pi/2,0,0),.03);tor((xx,yy-.05,1.52),.63,.115,G)
        bpy.ops.mesh.primitive_plane_add(size=1.08,location=(xx,yy-.12,1.52),rotation=(math.pi/2,0,0));o=bpy.context.object
        m=bpy.data.materials.new('i');m.use_nodes=True;t=m.node_tree;n=t.nodes.new('ShaderNodeTexImage');n.image=bpy.data.images.load(os.path.normpath(root+im+'.webp'));pb=t.nodes['Principled BSDF']
        t.links.new(n.outputs['Color'],pb.inputs['Base Color']);t.links.new(n.outputs['Alpha'],pb.inputs['Alpha']);pb.inputs['Roughness'].default_value=.6;o.data.materials.append(m)
    # büyüteç
    tor((2.3,-1.5,.98),.56,.1,G);tube([(2.7,-1.5,.56),(3.12,-1.5,.16)],.14,D)
    gl=cyl((2.3,-1.5,.98),.52,.05,mat('dff6ff',.02,trans=1),(math.pi/2,0,0),.02)
    stars([(-3.3,2.85,.25,-.25),(-1.75,3.15,.18,.3),(2.1,3.1,.24,.25),(3.5,2.5,.2,.2),(-3.4,.45,.2,-.3)])
    for a in[(-2.5,2.7,.09),(1.4,2.95,.08),(3.3,1.8,.09)]:sph((a[0],.3,a[1]),a[2],GS)
    for a in[(-2.5,3.3,.12),(1.2,3.45,.1),(2.95,3.1,.12),(-3.65,1.6,.1)]:spark(*a)
sc.render.filepath=os.path.join(OUT,which+'.png');bpy.ops.render.render(write_still=True)
