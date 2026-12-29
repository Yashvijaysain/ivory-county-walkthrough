"""Build the 2,727 sq. ft. page using the walkthrough's shared renderer and furnishings."""
from pathlib import Path
import base64
import io
import json
import re
import numpy as np
from PIL import Image


def read(path):
    return Path(path).read_text(encoding='utf-8-sig')


def write(path, content):
    Path(path).write_text(content, encoding='utf-8')


def between(source, first, last):
    return source[source.index(first):source.index(last, source.index(first))]


def axis_grid(dimensions, origin):
    # Minimise local distortion of the drawing while fitting the printed clear
    # distances. The same continuous mapping applies to rooms and wall openings.
    knots = np.array(sorted({origin, *(p for a,b,_ in dimensions for p in (a,b))}))
    lengths = np.diff(knots) / 61
    spans = np.array([(knots[:-1]>=a) & (knots[1:]<=b) for a,b,_ in dimensions])
    weights = np.diag(1 / np.sqrt(lengths))
    distances = np.array([d for _,_,d in dimensions])
    matrix=np.vstack((spans*80,weights))
    target=np.r_[distances*80,weights@lengths]
    intervals=lengths.copy()
    free=np.ones(len(lengths),dtype=bool)
    while np.any(free):
        intervals[free]=np.linalg.lstsq(matrix[:,free],target-matrix[:,~free]@intervals[~free],rcond=None)[0]
        ratio=intervals/lengths
        outside=free & ((ratio<.88)|(ratio>1.12))
        if not outside.any():
            break
        index=np.argmax(np.where(outside,np.abs(ratio-1),0))
        intervals[index]=lengths[index]*np.clip(ratio[index],.88,1.12)
        free[index]=False
    return json.dumps([[int(k),round(v*60,5)] for k,v in zip(knots,np.r_[0,np.cumsum(intervals)])])


xgrid=axis_grid([(134,338,3.4),(345,720,6.175),(698,900,3.35),(915,1229,5.175),
                 (735,994,4.275),(443,720,4.565),(345,437,1.525),(452,579,2.035),
                 (581,692,1.825),(915,1053,2.275),(1000,1110,1.825),
                 (584,674,1.525),(579,903,5.465),(345,566,3.75),(132,294,2.74),
                 (1068,1229,2.73),(843,1004,2.79)],120)
zgrid=axis_grid([(533,762,3.65),(440,781,5.475),(248,571,5.195),(441,643,3.35),
                 (650,853,3.35),(787,935,2.45),(781,938,2.54),(945,1073,2.19),
                 (298,518,3.65),(249,434,3.095),(769,935,2.725),(998,1073,1.23),
                 (134,242,1.825),(305,433,2.125),(418,526,1.825),(318,430,1.825),
                 (867,975,1.825),(578,643,1.10)],110)
base=read('scene-b.js')
scene=base[base.index('globalThis.buildFlat'):base.index('  // Coordinates follow')].replace('1 / 45','1 / 60')
scene+=between(base,'  const coordinate =','  const horizontal =')
scene+=f'  const horizontal={xgrid}, vertical={zgrid};\n'
scene+=between(base,'  const X =','  const room =')
scene+="""
  const layout=APARTMENT_2727;
  const rooms={};
  for(const [key,[n,,finish,areas]] of Object.entries(layout.rooms)){
    rooms[key]={n,r:areas.map(a=>rect(...a)),out:finish==='deck',wet:finish==='stone'};
  }
"""
scene+=between(base,'  const roomAt =','  // External walls')
scene+='  for(const [a,b,c,d,openings] of layout.walls) W(a,b,c,d,openings);\n'
scene+=between(base,'  const inSolid =','  fl(1880')
scene+="""
  for(const [room,[,,finish,areas]] of Object.entries(layout.rooms)){
    for(const area of areas) fl(...area,finish,room,rooms[room].out?null:'ceil');
  }
"""
scene+=between(base,'  // ---------- mesh helpers','  const DX=')
scene+=between(base,'  const DR=','  const doorX=')
scene+=read('furnish-2727.js.inc')+'\n};\n'
write('scene-2727.js',scene)

app=read('app-b.js')
app=app[:app.index('  const INFO={')]+"""
  const INFO=Object.fromEntries(Object.entries(APARTMENT_2727.rooms).map(
    ([key,[name,size,,,view]])=>[key,I(name,size,...view)]));
  const SEG=[{doll:1,d:5},...APARTMENT_2727.tour.map(path=>({
    k:path.map(([x,z,yaw,pitch,time])=>[F.X(x),F.Z(z),yaw,pitch,time])
  }))];
"""+app[app.index('  let T = 0;'):]
app=app.replace('PLAN_B_LIGHT','PLAN_2727_LIGHT').replace('345 * S, .4, 340 * S','F.X(685)*S, .4, F.Z(610)*S')
app=app.replace("mode === 'tour' ? 21 : 20 * orb.r","mode === 'tour' ? 26 : 25 * orb.r")
app=app.replace('x = 28, z = 521','x = F.X(390), z = F.Z(910)')
app=re.sub(r"const roomOf = .*?; \};","const roomOf = F.roomAt;",app)
app=app.replace("go(r === 'living' && p.x > 225 ? 'dining' : r)","go(r)")
app=app.replace('0 0 690 690','0 0 1125 985').replace('stroke-width="14"','stroke-width="10"')
app=app.replace("M0-88 L56 56 L0 26 L-56 56Z","M0-23 L14 15 L0 8 L-14 15Z")
app=app.replace('Carpet area 1,396 sq. ft., balconies 410 sq. ft.','2,727 sq. ft. · Four bedrooms and six balconies')
app=app.replace("const te = EXP", "const te = EXP")
app=app.replace('/.22','/.155').replace("pit = r === 'utility' ? -23 : -6", "pit = ['utility','ut','tg','tk','tm','tp'].includes(r) ? -19 : -10")
# Sample the original wood swatch from the supplied furniture atlas into
# staggered boards. Embed it so local file launches work offline.
with Image.open(next(Path('interior-20').rglob('2.png'))) as atlas:
    swatch=atlas.crop((12,786,718,2025)).convert('RGB')
    swatch.thumbnail((512,896))
    output=io.BytesIO()
    swatch.save(output,'WEBP',quality=89)
wood=base64.b64encode(output.getvalue()).decode()
app=app.replace('  const TX = {',f"""  const timber=new Image();
  timber.src='data:image/webp;base64,{wood}';
  await timber.decode();
  const floorboards=(ctx,w,h)=>{{
    const columns=8,board=w/columns,length=h/2;
    for(let col=0;col<columns;col++){{
      const stagger=col%3*length/3;
      for(let row=-1;row<3;row++){{
        const x=col*board,y=row*length+stagger;
        const sx=(col*43+(row+1)*67)%315;
        ctx.drawImage(timber,sx,0,130,timber.height,x,y,board,length);
        ctx.fillStyle='rgba(60,39,21,.24)';
        ctx.fillRect(x,y,1.4,length);ctx.fillRect(x,y,board,1.2);
      }}
    }}
  }};
  const TX = {{""")
app=app.replace('  const tex = {}, aniso',"""  TX.plank=[1.52,3.28,1024,1024,floorboards];
  TX.grain=[.72,1.45,512,896,(g,w,h)=>g.drawImage(timber,0,0,w,h)];
  const tex = {}, aniso""")
write('app-2727.js',app)

page=read('plan-b.html')
page=re.sub(r'<title>.*?</title>','<title>Ivory County | 2,727 sq. ft. walkthrough</title>',page)
page=re.sub(r'<meta name="claude:search"[^>]+>','<meta name="description" content="Explore the furnished four-bedroom, 2,727 sq. ft. apartment in 3D.">',page)
page=re.sub(r'<h1>Ivory County, 3 BHK</h1>.*?</p><a class="plan-switch"', '<h1>Ivory County, 4 BHK</h1><p>2,727 sq. ft. · Four-bedroom residence</p><a class="plan-switch"',page)
page=page.replace('Illustrative Plan B interior. Room sizes from the brochure.','Illustrative finishes. Dimensions from the supplied floor plan.')
page=page.replace('3 bedrooms, 3 toilets, 4 balconies and utility with toilet','4 bedrooms · 6 balconies · Utility room with toilet')
page=page.replace('lighting-b.js','lighting-2727.js').replace('scene-b.js','layout-2727.js"></script><script src="scene-2727.js').replace('app-b.js','app-2727.js')
write('plan-2727.html',page)
