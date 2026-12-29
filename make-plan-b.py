from pathlib import Path
src = Path("scene.js").read_text(encoding="utf-8")
def part(a,b):
    return src[src.index(a):src.index(b,src.index(a))]
head = src[:src.index("  const rooms =")]
head = head.replace("const S = 0.0075", "const S = 1 / 45")
geometry = """
  // Coordinates follow the Plan B brochure drawing. One drawing pixel is 1/45 m.
  // Register the traced wall faces to the printed clear dimensions.
  // Coordinates are in 1/45-metre units. Interpolate shared grid lines so
  // doors, furniture anchors, room polygons and tour positions stay aligned.
  const coordinate = (input, grid) => {
    const next = grid.findIndex(([drawing]) => drawing >= input);
    const end = next < 0 ? grid.length - 1 : Math.max(1, next);
    const [a, base] = grid[end-1], [b, target] = grid[end];
    return base + (input-a)*(target-base)/(b-a);
  };
  const horizontal = [[1874,0],[1880,6],[1932,61],[1990,117.7],[1997,124.7],
    [2034,159.1],[2046,170.7],[2057,172.8],[2137,254.925],[2145,262.925],
    [2233,357],[2256,376.575],[2263,384.575],[2295,413.675],[2312,430.675],
    [2327,453.2],[2363,484.8],[2369,490.8],[2460,581.425],[2465,586.425],[2546,668.55]];
  const vertical = [[107,0],[108,1],[190,83.125],[195,88.125],[244,136.5],
    [251,143],[347,238.625],[358,248.625],[418,307.5],[427,316.5],
    [478,367.575],[485,374.5],[577,470.125],[579,472.125],[585,478.125],
    [605,495],[613,508.475],[615,515.825],[704,601.875],[706,603.875],
    [712,609.875],[766,661.85],[785,678.95]];
  const X = x => coordinate(x,horizontal), Z = z => coordinate(z,vertical);
  const rect = (a,b,c,d) => [X(a),Z(b),X(c),Z(d)];
  const room = (n, a, out=0, wet=0) => ({n,r:a.map(q=>rect(...q)),out,wet});
  const rooms = {
    living: room('Living and dining',[[1883,358,2034,601],[2034,427,2186,579],[2186,478,2278,579]]),
    foyer: room('Foyer',[[1883,601,1930,656]]),
    kitchen: room('Kitchen',[[2046,581,2261,707]]),
    utility: room('Utility room',[[1931,609,2034,708]]),
    ut: room('Utility toilet',[[1929,710,1994,790]],0,1),
    puja: room('Puja room',[[2058,398,2140,425]]),
    passage: room('Passage',[[2186,425,2365,478]]),
    bed1: room('Bedroom 1',[[2143,195,2304,424]]),
    bed2: room('Bedroom 2',[[2311,195,2462,424]]),
    bed3: room('Bedroom 3',[[2365,426,2546,590]]),
    t1: room('Bedroom 1 toilet',[[2057,243,2141,398]],0,1),
    t2: room('Bedroom 2 toilet',[[2463,243,2546,398]],0,1),
    t3: room('Common toilet',[[2234,480,2363,580]],0,1),
    bl: room('Living balcony',[[1876,251,2031,347]],1),
    bb: room('Bedroom balcony',[[2141,108,2463,190]],1),
    b3: room('Bedroom 3 balcony',[[2426,591,2557,672]],1),
    bk: room('Utility balcony',[[1997,712,2263,766],[2263,615,2327,766]],1)
  };
  const roomAt = (x,z) => {for(const k in rooms) for(const r of rooms[k].r)
    if(x>=r[0]&&x<=r[2]&&z>=r[1]&&z<=r[3]) return k; return 'out';};
  const quads=[], meshes=[], lights=[], glass=[], solids=[], blocks=[];
  const quad=(o,u,v,mat,room,dens)=>quads.push({o,u,v,mat,room,dens});
"""
walls = part("  const wall =", "  const D =").replace("const wall =", "const wall =")
geometry += walls + """
  const D=2.1,G=2.4;
  const W=(a,b,c,d,ops=[])=>{const horizontal=c-a>d-b;
    wall(...rect(a,b,c,d),ops.map(([p,q,y0,y1])=>[horizontal?X(p):Z(p),horizontal?X(q):Z(q),y0,y1]));};
  // External walls and the entrance.
  W(1875,347,1880,657); W(1880,653,1929,657,[[1880,1925,0,D]]);
  W(1883,347,2034,358,[[1885,2029,0,G]]);
  W(2029,250,2046,427); W(2046,190,2057,425);
  W(2046,190,2557,195,[[2145,2294,0,G],[2313,2458,0,G]]);
  W(2546,190,2557,591);
  // Bedrooms, service shafts and adjoining bathrooms.
  W(2057,238,2143,244); W(2057,281,2143,286,[[2077,2113,1.5,D]]);
  W(2137,195,2145,425,[[343,388,0,D]]);
  W(2295,195,2312,425);
  W(2460,195,2465,425,[[351,398,0,D]]);
  W(2465,238,2546,244); W(2465,280,2546,285,[[2484,2520,1.5,D]]);
  W(2057,398,2140,407);
  W(2145,418,2546,427,[[2145,2186,0,D],[2313,2354,0,D]]);
  W(2363,427,2369,591,[[427,470,0,D],[543,577,0,D]]);
  W(2233,478,2365,485,[[2283,2323,0,D]]);
  W(2233,485,2239,581); W(2239,577,2365,591);
  W(2425,584,2546,591,[[2430,2540,0,G]]);
  // Kitchen, utility and service balcony.
  W(2034,579,2046,708);
  W(2046,579,2263,585,[[2075,2217,0,G]]);
  W(2256,585,2263,708,[[620,655,0,D],[655,704,.98,D]]);
  W(1930,605,2034,613);
  W(1926,613,1932,790,[[672,707,0,D]]);
  W(1932,706,1996,712,[[1955,1989,0,D]]);
  W(1990,712,1997,790); W(1926,785,1997,793);
  W(1997,704,2256,712,[[1999,2033,0,D]]);
  W(2425,591,2430,672); W(2549,591,2557,672);
"""
geometry += part("  const inSolid =", "  // ---------- floors and ceilings")
geometry += """
  const fl=(a,b,c,d,mat,r,cm='ceil')=>{
    const [x0,z0,x1,z1]=rect(a,b,c,d);
    quad([x0*S,0,z1*S],[(x1-x0)*S,0,0],[0,0,(z0-z1)*S],mat,r,36);
    if(cm) quad([x0*S,H,z0*S],[(x1-x0)*S,0,0],[0,0,(z1-z0)*S],cm,r,14);
  };
  fl(1880,353,2040,601,'marble','living'); fl(2040,425,2186,581,'marble','living');
  fl(2186,478,2278,581,'marble','living');
  fl(2186,425,2368,478,'marble','passage'); fl(1880,601,1930,656,'marble','foyer');
  fl(2040,581,2260,709,'marble','kitchen'); fl(1930,609,2040,709,'tile','utility');
  fl(1929,709,1994,790,'stone','ut'); fl(2057,398,2143,427,'oak','puja');
  fl(2141,193,2304,425,'oak','bed1'); fl(2310,193,2463,425,'oak','bed2');
  fl(2365,425,2552,588,'oak','bed3');
  fl(2057,243,2141,398,'stone','t1'); fl(2463,243,2550,398,'stone','t2');
  fl(2234,480,2365,582,'stone','t3');
  fl(1876,251,2031,350,'deck','bl',null); fl(2141,108,2463,193,'deck','bb',null);
  fl(2426,588,2557,672,'deck','b3',null); fl(1997,712,2263,766,'deck','bk',null);
  fl(2263,615,2327,766,'deck','bk',null);
  fl(1999,708,2033,712,'deck','bk',null);
"""
geometry += part("  // ---------- mesh helpers", "  R = 'foyer'; frameX")
geometry += part("  // ---------- sliding doors", "  const slider =")
geometry += part("  const win =", "  R = 't1'; win")
geometry += part("  const rail =", "  R = 'bl'; rail")
geometry += part("  const drapes =", "  // ---------- seating")
geometry += part("  // ---------- seating", "  // ---------- living")
geometry += part("  const stand =", "  R = 'bed1'; at")
geometry += part("  const wc =", "  R = 't1'; at")
geometry += """
  const P=(x,z,a,f)=>at(X(x),Z(z),a,f);
  for (const [name, piece] of Object.entries(INTERIOR_20.meshes)) {
    if (piece.texture) M[name] = mk(0xffffff, piece.texture, 0, 1, {ds:piece.cutout, cutout:piece.cutout});
  }
  const furnishing = (name, elevation = 0, scale = [1,1,1], depthOffset = 0) => {
    const { material, pos, nor, uv, idx } = INTERIOR_20.meshes[name];
    const offset = [0, elevation, depthOffset];
    add(material || name, pos.map((v,i)=>v*scale[i%3]+offset[i%3]),
        nor.map((v,i)=>v/scale[i%3]), uv, idx);
  };
  const bedroomBed = () => furnishing('bed', 0, [1,1,1], 1.02);
  const B=(...v)=>block(...rect(...v));
  const L=(x,z,p=1.7)=>down(X(x),Z(z),p);
  const Pl=(x,z,height,rotation)=>P(x,z,rotation,()=>{
    for (const part of ['planter','pottingSoil','foliage']) furnishing(part,0,[height,height,height]);
  });
  const glazedLeaf = (cx,cz,rotation,width,height) => at(cx/S,cz/S,rotation,()=>{
    furnishing('balconyFrame',.012,[width,height,1]);
    const [lower,upper]=INTERIOR_20.glassBounds;
    const corner=([x,y,z])=>[cx+x*width*Math.cos(rotation)+z*Math.sin(rotation),
      .012+y*height,cz-x*width*Math.sin(rotation)+z*Math.cos(rotation)];
    glass.push({a:corner(lower),b:corner(upper),room:R,door:true});
    for (const side of [-1,1]) {
      const x=width*.40, z=side*.049;
      rod('black',[x,.92,z],[x,1.16,z],.012);
      for (const y of [.92,1.16]) rod('black',[x,y,z],[x,y,side*.014],.009);
    }
  });
  const gateBlocks=[];
  const DX=(a,b,z,openBay=1)=>{
    const left=X(a)*S, right=X(b)*S, width=(right-left)/3, depth=Z(z)*S;
    at(0,0,0,()=>{
      box('black',(left+right)/2,0,depth,right-left,.012,.14,.002);
      box('black',(left+right)/2,G-.025,depth,right-left,.025,.14,.003);
    });
    const parked=openBay===2?1:2;
    for (const [bay,track] of [[0,0],[parked,-.055],[parked,.055]]) {
      const start=left+bay*width;
      glazedLeaf(start+width/2,depth+track,0,width,G-.04);
      gateBlocks.push([start/S,(depth+track-.02)/S,(start+width)/S,(depth+track+.02)/S]);
    }
  };
  const hingedGlass=(hx,hz,rotation,width)=>{
    glazedLeaf(X(hx)*S+width*Math.cos(rotation)/2,Z(hz)*S-width*Math.sin(rotation)/2,
               rotation,width,D-.035);
  };
  const DR=(a,b,z)=>drapes(X(a),X(b),Z(z));
  const SH=(a,b,z)=>sheers(X(a),X(b),Z(z));
  const railP=(a,b,c,d)=>rail(...rect(a,b,c,d));
  const doorX=(a,b,z,angle=pi/2)=>{frameX(X(a),X(b),Z(z),6);doorLeaf(X(a),Z(z),angle,(b-a)*S*.92);};
  const doorZ=(a,b,x,angle=0)=>{frameZ(Z(a),Z(b),X(x),6);doorLeaf(X(x),Z(a),angle,(b-a)*S*.92);};
  R='foyer'; doorX(1880,1925,655,pi/2-.06);
  R='bed1'; doorX(2145,2186,423); R='bed2'; doorX(2313,2354,423);
  // The passage ends at Bedroom 3's west wall. Its north wall is continuous.
  R='bed3'; frameZ(Z(427),Z(470),X(2366),6);
  doorLeaf(X(2369),Z(428),-.035,(Z(470)-Z(428))*S-.035);
  R='t1'; doorZ(343,388,2141,pi); R='t2'; doorZ(351,398,2463,0);
  R='t3';
  frameX(X(2283),X(2323),Z(481),7);
  doorLeaf(X(2284),Z(485),-pi/2+.22,(X(2323)-X(2284))*S-.035);
  frameZ(Z(543),Z(577),X(2366),6);
  doorLeaf(X(2363),Z(576),pi-.23,(Z(576)-Z(543))*S-.035);
  R='utility';
  frameZ(Z(672),Z(707),X(1929),6);
  doorLeaf(X(1929),Z(706),.10,34*S);
  frameX(X(1999),X(2033),Z(708),6);
  hingedGlass(1999,708,-pi/2+.09,(X(2033)-X(1999))*S*.92);
  R='ut'; frameX(X(1955),X(1989),Z(709),6);
  doorLeaf(X(1988),Z(709),-pi/2-.10,33*S);
  R='kitchen'; frameZ(Z(620),Z(655),X(2260),6);
  hingedGlass(2260,620,-.12,(Z(655)-Z(620))*S*.92);
  pane([X(2260)*S,.98,Z(655)*S],[X(2260)*S,D,Z(704)*S]);
  R='living'; DX(1885,2029,353,2);
  R='bed1'; DX(2145,2294,193); R='bed2'; DX(2313,2458,193);
  R='bed3'; DX(2430,2540,588);
  R='t1'; win(X(2077),X(2113),Z(283),1.5,D);
  R='t2'; win(X(2484),X(2520),Z(283),1.5,D);
  R='bl'; railP(1876,251,2031,251); railP(1876,251,1876,347); railP(2031,251,2031,326);
  R='bb'; railP(2141,108,2463,108); railP(2141,108,2141,190); railP(2463,108,2463,190);
  R='b3'; railP(2426,672,2557,672); railP(2426,591,2426,672); railP(2557,591,2557,672);
  R='bk'; railP(1997,766,2327,766); railP(2327,615,2327,766);
  // Living and dining
  R='living';
  P(1910,447,pi/2,()=>furnishing('sectional'));
  P(1955,373,0,()=>sofa(1.4,.8,2,'sofa',[[-.4,'rust',.2],[.4,'linen',-.2]]));
  P(1936,514,2.4,()=>arm('sofaD','sand'));
  P(1968,452,0,()=>{furnishing('livingRug',.007);furnishing('coffeeTable',.008);books(-.1,.408,0);vase(.16,.408,0,.18);});
  P(2030,462,0,()=>tv(0,0,-1,1.3)); // replaced below with world position
  DR(1885,2029,360); SH(1887,1920,359);
  Pl(1901,579,1.3,.35);
  P(2130,514,0,()=>{furnishing('diningTable');
    cyl('pot',0,.75,0,.11,.17,.06,24);vase(0,.8,0,.2,'sage');
    for(const x of [-.62,0,.62]) for(const s of [-1,1]) cyl('cer',x,.75,s*.29,.13,.13,.015,24);});
  for(const x of [2102,2130,2158]) {P(x,489,0,()=>furnishing('diningChair'));P(x,539,pi,()=>furnishing('diningChair'));}
  for(const x of [2107,2130,2153]) {P(x,514,0,()=>{rod('black',[0,1.95,0],[0,H,0],.004);cyl('brass',0,1.78,0,.13,.035,.17,24);cyl('lamp',0,1.775,0,.1,.1,.008,20);});light(X(x),Z(514),1.74,.08,1.6);}
  P(2221,534,pi/2,()=>{box('walnut',0,.12,0,1.7,.7,.34,.01);vase(0,.82,0,.3,'sage');});
  for(const [x,z] of [[1910,397],[1997,397],[1910,550],[1997,550],[2080,457],[2200,457],[2080,565],[2200,565]]) L(x,z);
  // Register the FBX living/dining light rig to this room and ceiling height.
  for (const { position: [x,y,z], intensity, color } of INTERIOR_20.lights) {
    lights.push({p:[X(2006 + x*.16)*S, 1.1 + y*.002, Z(447 + z*.34)*S],
      c:color.map(channel => channel * intensity / 10000), pointSource:true});
  }
  R='foyer'; L(1905,628);
  R='passage'; L(2210,450);L(2335,450);
  R='puja'; P(2099,410,0,()=>{box('walnut',0,0,0,1.45,.8,.36,.02);box('brass',0,.8,0,1.15,.05,.32,.01);vase(0,.85,0,.2);});
  // Kitchen cabinetry and appliances
  R='kitchen';
  P(2150,700,0,()=>{
    box('sage',0,.1,0,4.0,.72,.55,.008,{st:.3});box('granite',0,.82,0,4.1,.04,.61,.005);
    for(let i=0;i<8;i++){let x=-1.75+i*.5;box('sage',x,.12,-.28,.49,.68,.02,.004);box('brass',x,.73,-.3,.16,.012,.015,.003);}
    box('steel',.8,.86,0,.7,.012,.42,.02);box('black',.8,.874,0,.35,.008,.3,.03);
    rod('steel',[.8,.86,.23],[.8,1.15,.23],.012);rod('steel',[.8,1.15,.23],[.8,1.15,0],.012);
    // A walnut-lined dresser occupies the left end of the existing counter.
    box('walnut',-1.22,1.12,.145,1.48,1.18,.055,.009);
    for(const x of [-1.95,-.49]) box('walnut',x,.86,.03,.035,1.44,.29,.006);
    box('walnut',-1.22,1.32,.015,1.48,.045,.33,.006);
    box('walnut',-1.22,2.26,.015,1.48,.045,.33,.006);
    pic('art3',-1.57,1.46,.10,.44,.60,-1,'z');
    pic('art1',-.93,1.53,.10,.57,.40,-1,'z');
    for(const x of [-1.65,-1.36,-1.07]){
      cyl('cer',x,1.365,-.035,.061,.07,.12,24);
      cyl('granite',x,1.478,-.035,.058,.059,.004,24);
      rod('brass',[x+.06,1.40,-.035],[x+.095,1.40,-.035],.008);
      rod('brass',[x+.095,1.40,-.035],[x+.095,1.45,-.035],.008);
      rod('brass',[x+.095,1.45,-.035],[x+.06,1.45,-.035],.008);
    }
    box('walnut',-1.55,.86,0,.50,.025,.32,.016);
    for(const [x,height] of [[-1.68,.24],[-1.45,.18]]){
      cyl('pot',x,.885,0,.078,.078,height,24);
      cyl('walnut',x,.885+height,0,.082,.082,.022,24);
    }
    books(-.84,.86,-.02);
    for(let i=0;i<4;i++){
      const x=-.46+(i+.5)*.615;
      box('lac',x,1.5,.10,.606,.76,.33,.009);
      box('brass',x,1.54,-.079,.13,.013,.016,.004);
    }
    box('lamp',.77,1.489,-.03,2.35,.01,.018,.002);
    box('walnut',.43,.86,.02,.44,.024,.27,.018);
    vase(.45,.884,.02,.22,'sage');
  });
  P(2059,640,pi/2,()=>{box('sage',0,.1,0,1.5,.72,.55,.008);box('granite',0,.82,0,1.55,.04,.61,.005);
    box('screen',0,.86,0,.65,.012,.5,.004);
    for(const x of [-.2,.2])for(const z of [-.14,.14])cyl('steel',x,.875,z,.07,.07,.018,18);
    box('steel',0,1.6,0,.75,.15,.45,.015);});
  P(2240,596,0,()=>{box('steel',0,0,0,.72,1.8,.58,.025);box('black',0,.05,-.3,.008,1.7,.01,.002);});
  for(const x of [2080,2150,2220]) L(x,641,2);
  P(2140,667,0,()=>box('rugB',0,.002,0,1.65,.009,.40,.003));
  R='living';
  P(1881,450,0,()=>pic('art1',0,1.17,0,1.38,.78,1,'x'));
  P(2221,530,pi/2,()=>{books(-.48,.92,0);vase(.45,.92,0,.32,'rust');});
  R='bed1'; P(2294,310,0,()=>pic('art2',0,1.46,0,1.15,.56,-1,'x'));
  R='bed2'; P(2459,310,0,()=>pic('art3',0,1.48,0,.63,.82,-1,'x'));
  R='bed3'; P(2545,510,0,()=>pic('art1',0,1.46,0,1.12,.62,-1,'x'));
  R='utility'; P(1980,617,0,()=>{box('lac',0,0,0,.7,.85,.58,.02);cyl('steel',0,.36,.3,.19,.19,.02,24);});
  P(1950,662,0,()=>{
    box('walnut',0,0,0,.32,.43,.25,.014);
    box('stoneTop',0,.43,0,.35,.025,.28,.008);
  });L(2007,660);
  // Bedrooms
  R='bed1'; P(2289,321,-pi/2,bedroomBed);
  P(2160,231,.7,()=>arm('olive','linen'));P(2200,220,0,()=>{round('walnut',.24,.5);books(0,.5,0);});
  DR(2145,2294,200);SH(2250,2285,198);P(2225,410,0,()=>box('sand',0,.1,0,1.5,.34,.42,.12));
  P(2151,307,0,()=>tv(0,0,1)); 
  ward(X(2146),Z(387),X(2220),Z(417),3);
  for(const z of [250,392]) L(2230,z);P(2220,303,0,()=>{});
  R='bed2'; P(2448,322,-pi/2,bedroomBed);
  P(2332,227,.7,()=>arm('sand','navy'));P(2380,412,0,()=>{box('sand',0,.1,0,1.5,.34,.42,.12);});
  P(2320,305,0,()=>tv(0,0,1)); DR(2313,2458,200);SH(2410,2450,198);
  ward(X(2360),Z(389),X(2445),Z(417),3);
  for(const z of [250,390]) L(2390,z);
  R='bed3'; P(2536,511,-pi/2,bedroomBed);
  P(2376,505,0,()=>tv(0,0,1,1.15));DR(2430,2540,580);
  ward(X(2370),Z(429),X(2420),Z(450),2);
  L(2400,480);L(2510,550);
  // Bathrooms
  for(const [key,x,z,rot] of [['t1',2085,315,0],['t2',2515,315,0],['t3',2320,521,0],['ut',1957,748,0]]){
    R=key;P(x,z,rot,wc);
    P(x,z+23,pi,()=>basin(key==='ut'?.42:.7,.45));
    P(x,z-18,0,shower);L(x,z+8,1.8);
  }
  R='bl';P(1920,294,.6,()=>arm('sand','rust'));Pl(1898,273,1.2,.8);L(1970,294,1);
  R='bb';P(2190,149,.6,()=>arm('sand','olive'));P(2230,146,0,()=>round('walnut',.24,.45));Pl(2162,129,1.2,.25);Pl(2440,129,1.2,1.7);
  R='b3';P(2515,630,.4,()=>arm('olive','linen'));Pl(2448,650,1.1,-.8);
  R='bk';P(2313,683,pi/2,()=>box('lac',0,0,0,.9,.82,.45,.01));Pl(2308,745,.8,2.1);
  B(1886,398,1935,496);B(1918,360,1980,389);B(1949,433,1987,471);
  B(2017,400,2034,521);B(2090,493,2170,536);B(2046,581,2072,698);
  B(2072,683,2256,708);B(2205,585,2256,614);B(1933,612,2000,656);
  B(2200,260,2295,370);B(2146,387,2220,417);B(2360,260,2460,370);
  B(2360,389,2445,417);B(2445,460,2546,552);B(2370,429,2420,450);
  return {X,Z,S,H,M,rooms,roomAt,quads,meshes,lights,glass,solids,blocks,gateBlocks};
};
"""
geometry=geometry.replace("P(2030,462,0,()=>tv(0,0,-1))", "P(2030,462,0,()=>tv(0,0,-1))")
geometry=geometry.replace("W(1930,605,2034,613,[[1940,2022,1.0,D]])","W(1930,605,2034,613,[[1940,2022,0,D]])")
geometry=geometry.replace("""  for(const [key,x,z,rot] of [['t1',2085,315,0],['t2',2515,315,0],['t3',2320,521,0],['ut',1957,748,0]]){
    R=key;P(x,z,rot,wc);
    P(x,z+23,pi,()=>basin(key==='ut'?.42:.7,.45));
    P(x,z-18,0,shower);L(x,z+8,1.8);
  }""","""  for(const [key,x,z] of [['t1',2085,315],['t2',2515,315],['t3',2320,521],['ut',1957,748]]){
    R=key;P(x,z,0,wc);
    P(x,z+32,pi,()=>basin(key==='ut'?.42:.7,.45));
    if(key!=='ut') P(x,z-42,0,shower);
    L(x,z+8,1.8);
  }""")
geometry=geometry.replace("W(2029,250,2046,427);", "W(2029,250,2046,427); W(2034,427,2046,520);")
geometry=geometry.replace("P(2030,462,0,()=>tv(0,0,-1,1.3)); // replaced below with world position","tv(X(2034),Z(462),-1,1.3);")
geometry=geometry.replace("P(2151,307,0,()=>tv(0,0,1));","tv(X(2146),Z(307),1);")
geometry=geometry.replace("P(2320,305,0,()=>tv(0,0,1));","tv(X(2313),Z(305),1);")
geometry=geometry.replace("P(2376,505,0,()=>tv(0,0,1,1.15));","tv(X(2369),Z(505),1,1.15);")
geometry=geometry.replace("""  for(const [key,x,z] of [['t1',2085,315],['t2',2515,315],['t3',2320,521],['ut',1957,748]]){
    R=key;P(x,z,0,wc);
    P(x,z+32,pi,()=>basin(key==='ut'?.42:.7,.45));
    if(key!=='ut') P(x,z-42,0,shower);
    L(x,z+8,1.8);
  }""","""  R='t1';
  P(2116,302,pi/2,wc); P(2068,330,pi/2,()=>basin(.65,.42));
  P(2065,265,pi/2,shower); L(2090,320);
  R='t2';
  P(2482,330,-pi/2,wc); P(2533,365,-pi/2,()=>basin(.65,.42));
  P(2538,295,-pi/2,shower); L(2500,335);
  R='t3';
  P(2300,560,pi,wc); P(2346,521,-pi/2,()=>basin(.75,.42));
  P(2257,493,0,shower);
  P(0,0,0,()=>pane([X(2277)*S,0,Z(485)*S],[X(2277)*S,2.05,Z(577)*S]));
  L(2300,520);
  R='ut'; P(1957,777,0,wc); L(1957,746);
  """)
geometry=geometry.replace("R='utility'; P(1980,617,0,()=>{box('lac',0,0,0,.7,.85,.58,.02);cyl('steel',0,.36,.3,.19,.19,.02,24);});",
"""R='utility'; P(1980,634,pi/2,()=>furnishing('bed',0,[.72/1.8,.72,1.75/1.98]));""")
geometry=geometry.replace("P(2221,534,pi/2,()=>{box('walnut',0,.12,0,1.7,.7,.34,.01);vase(0,.82,0,.3,'sage');});",
"""P(2221,530,pi/2,()=>{box('walnut',0,0,0,2.15,.88,.43,.01);
    box('stoneTop',0,.88,0,2.18,.04,.46,.008);});""")
geometry=geometry.replace("B(1933,612,2000,656)","B(1938,617,2022,651)")
geometry=geometry.replace("P(2150,700,0,()=>{box('lac',0,0,0,1.4,.82,.5,.01);});","")
geometry=geometry.replace("P(2150,700,0,()=>{","P(2150,694,0,()=>{")
geometry=geometry.replace("box('steel',.8,.86,0","box('steel',1.55,.86,0").replace("box('black',.8,.874,0","box('black',1.55,.874,0")
geometry=geometry.replace("[.8,.86,.23]","[1.55,.86,.23]").replace("[.8,1.15,.23]","[1.55,1.15,.23]").replace("[.8,1.15,0]","[1.55,1.15,0]")
# Wardrobe recesses traced from the three bedroom corners on brochure page 19.
geometry=geometry.replace("W(2137,195,2145,425,[[343,388,0,D]]);","W(2137,195,2145,425,[[332,367,0,D],[368,396,0,H]]); W(2057,366,2137,369);")
geometry=geometry.replace("doorZ(343,388,2141,pi)","doorZ(332,367,2141,pi)")
geometry=geometry.replace("W(2460,195,2465,425,[[351,398,0,D]]);","W(2460,195,2465,425,[[359,395,0,D],[396,423,0,H]]); W(2465,394,2546,397);")
geometry=geometry.replace("doorZ(351,398,2463,0)", """frameZ(Z(359),Z(395),X(2463),5);
  doorLeaf(X(2465),Z(394),.30,(Z(394)-Z(359))*S-.035)""")
geometry=geometry.replace("ward(X(2146),Z(387),X(2220),Z(417),3);","bedroomCupboard(2099,382,0,1.78,.56,3);")
geometry=geometry.replace("ward(X(2360),Z(389),X(2445),Z(417),3);","bedroomCupboard(2504,409,0,1.72,.52,3);")
geometry=geometry.replace("ward(X(2370),Z(429),X(2420),Z(450),2);","bedroomCupboard(2396,596,0,1.22,.49,2);")
# The first two storage bays extend sideways beside their en suites. Dress
# the visible end as well as the long face, with the front along the bed wall.
geometry=geometry.replace("bedroomCupboard(2099,382,0,1.78,.56,3);","bedroomCupboard(2131,382,-pi/2,.59,.55,2);")
geometry=geometry.replace("bedroomCupboard(2504,409,0,1.72,.52,3);","bedroomCupboard(2474,409,pi/2,.59,.55,2);")
geometry=geometry.replace("  // Bedrooms\n", """  const bedroomCupboard=(x,z,rotation,width,depth,doors)=>P(x,z,rotation,()=>{
    box('walnut',0,.025,0,width,2.76,depth,.012);
    const leaf=width/doors, front=-depth/2-.016;
    for(let i=0;i<doors;i++){
      const center=-width/2+(i+.5)*leaf;
      box('door',center,.095,front,leaf-.014,2.05,.032,.007);
      box('lac',center,2.164,front,leaf-.014,.55,.032,.007);
      const handle=center+(i%2?-1:1)*(leaf/2-.055);
      box('brass',handle,.91,front-.034,.022,.37,.04,.005);
    }
  });
  // Bedrooms\n""")
geometry=geometry.replace("B(2146,387,2220,417)","B(2118,369,2144,395)").replace("B(2360,389,2445,417)","B(2461,396,2487,423)").replace("B(2370,429,2420,450)","B(2368,584,2424,608)")
geometry=geometry.replace("fl(2365,425,2552,588,'oak','bed3');","fl(2365,425,2552,588,'oak','bed3'); fl(2365,588,2426,611,'oak','bed3');")
Path("scene-b.js").write_text(head+geometry,encoding="utf-8")

app=Path("app.js").read_text(encoding="utf-8")
def replace_between(s,a,b,new):
    i=s.index(a); j=s.index(b,i)
    return s[:i]+new+s[j:]
app=replace_between(app,"  const img =","  const cv =","  await step(30);\n")
app=replace_between(app,"  const vcv =","  // ---------- textures","")
app=replace_between(app,"  const A = ATLAS;","  for (const g of groups.values())", """
  // Approximate diffuse illumination from windows and the ceiling lights.
  const lum=(p,n,room, surface=false)=>{
    const [x,y,z]=p, [nx,ny,nz]=n;
    const outdoor=F.rooms[room]?.out;
    let e=outdoor ? 1.25 : .47 + .10*Math.max(0,ny);
    const windows=[[2,5],[5,1],[11,1],[15,11]];
    for(const [wx,wz] of windows){
      const dx=wx-x,dy=1.8-y,dz=wz-z, d2=dx*dx+dy*dy+dz*dz+.7;
      const dot=Math.max(0,(nx*dx+ny*dy+nz*dz)/Math.sqrt(d2));
      e+= 1.1*dot/(1+d2*.48);
    }
    let warm=0;
    for(const l of F.lights){
      const dx=l.p[0]-x,dy=l.p[1]-y,dz=l.p[2]-z,d2=dx*dx+dy*dy+dz*dz+.24;
      if(d2>12) continue;
      warm+=Math.max(0,(nx*dx+ny*dy+nz*dz)/Math.sqrt(d2)) * .32*l.c[0]/(1+d2*2);
    }
    let ao=1;
    if(surface && !outdoor && y<.08 && ny>.5){
      let near=.55;
      for(const s of F.blocks){
        const dx=Math.max(s[0]*S-x,0,x-s[2]*S),dz=Math.max(s[1]*S-z,0,z-s[3]*S);
        near=Math.min(near,Math.hypot(dx,dz));
      }
      for(const s of F.solids){
        if(s[4]>.05)continue;
        const dx=Math.max(s[0]*S-x,0,x-s[2]*S),dz=Math.max(s[1]*S-z,0,z-s[3]*S);
        near=Math.min(near,Math.hypot(dx,dz));
      }
      ao=.62+.38*Math.min(1,near/.55);
    }
    if(!outdoor && Math.abs(ny)<.5) ao*=.83+.17*Math.min(1,Math.max(0,Math.min(y,H-y))/.4);
    return [Math.sqrt((e+warm)*ao/8),Math.sqrt((e*.98+warm*.86)*ao/8),Math.sqrt((e*.95+warm*.68)*ao/8)];
  };
  F.quads.forEach(q=>{
    const g=grp(q.mat,q.room,0,0), {o,u,v}=q, n=V3(u).cross(V3(v)).normalize(), nn=[n.x,n.y,n.z];
    const nu=Math.max(1,Math.ceil(V3(u).length()/.42)), nv=Math.max(1,Math.ceil(V3(v).length()/.42)), b=g.p.length/3;
    for(let j=0;j<=nv;j++) for(let i=0;i<=nu;i++){
      const p=[0,1,2].map(k=>o[k]+u[k]*i/nu+v[k]*j/nv);
      g.p.push(...p);g.n.push(...nn);g.u.push(...(Math.abs(n.y)>.5?[p[0],p[2]]:Math.abs(n.x)>.5?[p[2],p[1]]:[p[0],p[1]]));
      g.m.push(0,0);g.l.push(...lum(p,nn,q.room,true));
    }
    for(let j=0;j<nv;j++) for(let i=0;i<nu;i++){
      const k=b+j*(nu+1)+i;g.i.push(k,k+1,k+nu+2,k,k+nu+2,k+nu+1);
    }
  });
  for(const m of F.meshes){
    let lo=9;for(let i=1;i<m.pos.length;i+=3)lo=Math.min(lo,m.pos[i]);
    const g=grp(m.mat,m.room,0,lo>2.3?1:0), b=g.p.length/3;
    for(let i=0;i<m.pos.length;i+=3){
      const p=m.pos.slice(i,i+3), n=m.nor.slice(i,i+3);
      g.p.push(...p);g.n.push(...n);g.l.push(...lum(p,n,m.room));g.m.push(0,0);
    }
    for(const i of m.idx)g.i.push(b+i);
    for(const u of m.uv)g.u.push(u);
  }
""")
app=app.replace("new THREE.BufferAttribute(new Uint8Array(g.l), 3, true)","new THREE.Float32BufferAttribute(g.l, 3)")
app=app.replace("uLm: { value: lm }","uLm: { value: white }")
app=app.replace("const cen = { living: [430, 1080], bed1: [900, 700], bed2: [1390, 760], bed3: [1570, 1240], kitchen: [560, 1560] };","const cen = {};")
app=app.replace("[1255 * S, 1.5, 100 * S]","[420 * S, 1.5, 40 * S]")
app=app.replace("k === 'living' || k === 'kitchen' || /^t/.test(k) ? 512 : 256","128")
app=replace_between(app,"  const INFO =","  let T = 0;", """
  const I=(name,dim,x,z,a)=>[name,dim,[F.X(x),F.Z(z),a]];
  const INFO={
    foyer:I('Foyer','4′-1″ × 8′-0″',1904,628,90),
    living:I('Living','12′-0″ × 18′-0″',1986,544,0),
    dining:I('Dining','13′-7″ × 11′-0″',2188,555,-90),
    bl:I('Living balcony','11′-0″ × 7′-0″',1970,320,0),
    kitchen:I('Kitchen','15′-0″ × 9′-0″',2151,602,184),
    utility:I('Utility room','7′-2″ × 6′-11″',2014,688,-30),
    ut:I('Utility toilet','4′-2″ × 5′-0″',1978,774,-90),
    bk:I('Utility balcony','5.775 × 1.155 m · side return 1.525 × 3.245 m',2150,738,90),
    passage:I('Passage','9′-4″ × 3′-9″',2235,451,90),
    puja:I('Puja room','',2099,416,180),
    bed3:I('Bedroom 3','13′-0″ × 11′-0″',2405,552,90),
    t3:I('Common toilet','9′-0″ × 7′-0″',2345,540,-90),
    b3:I('Bedroom 3 balcony','9′-5″ × 6′-0″',2480,630,90),
    bed1:I('Bedroom 1','11′-0″ × 16′-0″',2170,320,90),
    t1:I('Bedroom 1 toilet','6′-0″ × 11′-0″',2117,365,-90),
    bed2:I('Bedroom 2','11′-0″ × 16′-0″',2340,320,90),
    t2:I('Bedroom 2 toilet','6′-0″ × 11′-0″',2488,365,90),
    bb:I('Bedroom balcony','23′-5″ × 6′-0″',2270,153,90)
  };
  const K=(x,z,a,p,d)=>[F.X(x),F.Z(z),a,p,d];
  const SEG=[
    {doll:1,d:7},
    {k:[K(1902,628,90,-4,0),K(1930,590,0,-5,3),K(1962,535,-12,-5,3),K(2002,475,-55,-8,3),K(2002,405,-20,-5,3),K(2004,380,0,-5,2),K(2004,329,0,-5,3)]},
    {k:[K(2000,548,90,-4,0),K(2055,490,90,-5,3),K(2110,461,90,-6,3),K(2190,458,170,-6,3),K(2210,551,180,-6,3),K(2180,610,180,-6,3),K(2130,640,-90,-5,3)]},
    {k:[K(2160,641,90,-5,0),K(2240,641,90,-5,2),K(2284,641,136,-5,2),K(2288,701,180,-6,2),K(2278,738,245,-5,2),K(2160,744,270,-5,3),K(2030,740,307,-5,3),K(2019,711,350,-5,2),K(2019,677,294,-5,2),K(1971,675,209,-5,2),K(1971,718,180,-5,2),K(1971,747,180,-5,2)]},
    {k:[K(2240,451,90,-4,0),K(2310,452,90,-5,3),K(2385,453,145,-5,3),K(2410,485,100,-5,2),K(2411,544,105,-5,3),K(2440,567,125,-5,2),K(2483,569,180,-5,2),K(2480,623,180,-5,3)]},
    {k:[K(2215,452,0,-4,0),K(2167,414,0,-5,3),K(2160,350,35,-5,3),K(2160,285,90,-5,3),K(2219,222,0,-5,3),K(2219,160,50,-5,3)]},
    {k:[K(2340,412,0,-4,0),K(2330,350,35,-5,3),K(2330,280,90,-5,3),K(2385,220,0,-5,3),K(2385,160,90,-5,3),K(2425,150,90,-5,3)]}
  ];
""")
app=app.replace("1010 * S, .4, 900 * S","345 * S, .4, 340 * S")
app=app.replace("x = 130, z = 1715","x = 28, z = 521")
app=app.replace("x > 540 ? 'dining' : 'living'","x > 172 && z > 318 ? 'dining' : 'living'")
app=app.replace("Carpet area 1,255 sq. ft., balconies 358 sq. ft.","Carpet area 1,396 sq. ft., balconies 410 sq. ft.")
app=app.replace('viewBox="20 20 1995 1760"','viewBox="0 0 690 690"')
app=app.replace("p.x > 560","p.x > 225")
app=replace_between(app,"  const rects =","  const hitR =", """
  const rects = [...F.solids.filter(s=>s[4]<1).map(s=>s.slice(0,4)),...F.blocks,...F.gateBlocks];
""")
app=app.replace("const hitR = (X, Z, r) => rects.some","const hitR = (X, Z, r) => (F.roomAt(X,Z)==='out' && !F.solids.some(s=>X>=s[0]-4 && X<=s[2]+4 && Z>=s[1]-4 && Z<=s[3]+4)) || rects.some")
app=replace_between(app,"  // Approximate diffuse illumination", "  F.quads.forEach", """
  // Baked soft shadows and window illumination, encoded like Plan A's light data.
  const lightBytes=Uint8Array.from(atob(PLAN_B_LIGHT),c=>c.charCodeAt(0));
  let lightIndex=0;
  const lum=()=>[lightBytes[lightIndex++]/255,lightBytes[lightIndex++]/255,lightBytes[lightIndex++]/255];
""")
app=app.replace("V3(u).length()/.42","V3(u).length()/.22").replace("V3(v).length()/.42","V3(v).length()/.22")
app=app.replace("new THREE.WebGLCubeRenderTarget(128,", "new THREE.WebGLCubeRenderTarget(k === 'living' || k === 'kitchen' ? 512 : 256,")
app=app.replace("const r = 20; let ok", "const r = .17 / S; let ok")
app=app.replace("= i[2]; pit = -6;", "= i[2]; pit = r === 'utility' ? -23 : -6;")
app=app.replace("= INFO[r][2]; pit = -6;", "= INFO[r][2]; pit = r === 'utility' ? -23 : -6;")
app=app.replace("vec3 a=uCol*texture2D(uMap,vU*uRep).rgb;", """vec4 surface=texture2D(uMap,vU*uRep);
  #ifdef FOLIAGE
  if(surface.a<.40) discard;
  #endif
  vec3 a=uCol*surface.rgb;""")
app=app.replace("defines: g.isLm ? { LM: 1 } : {}", "defines: m.cutout ? { FOLIAGE: 1 } : (g.isLm ? { LM: 1 } : {})")
app=app.replace("const { a, b, room } of F.glass", "const { a, b, room, door } of F.glass")
app=app.replace("const X = Math.abs(b[0] - a[0]) > Math.abs(b[2] - a[2]), geo =",
                "const normal = V3([a[2]-b[2],0,b[0]-a[0]]).normalize().toArray(), geo =")
app=app.replace("() => X ? [0, 0, 1] : [1, 0, 0]", "() => normal")
app=app.replace("uniform float uK;", "uniform float uK,uDoor;")
app=app.replace("tone(r*f*uK),f*.6+.035", "tone(r*f*uK+vec3(.024,.05,.048)*uDoor),f*.6+.035+.085*uDoor")
app=app.replace("uK: { value: 1 }", "uK: { value: 1 }, uDoor: { value: door ? 1 : 0 }")
app=app.replace("  await step(65);", """  const interiorLoader = new THREE.TextureLoader();
  try {
    await Promise.all(Object.entries(INTERIOR_20.textures).map(async ([key, url]) => {
      const t = await interiorLoader.loadAsync(url);
      t.colorSpace = THREE.SRGBColorSpace;
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.anisotropy = Math.min(8, aniso);
      tex[key] = {t, r:[1,1], n:[1,1,1]};
    }));
  } catch {
    return fail('The interior finishes could not load. Reload the walkthrough to try again.');
  }
  await step(65);""")
Path("app-b.js").write_text(app,encoding="utf-8")
index=Path("plan-a.html").read_text(encoding="utf-8")
if not Path("plan-a.html").exists(): Path("plan-a.html").write_text(index,encoding="utf-8")
index=index.replace("Plan A, Towers A1 to A5, 2,034 sq. ft. super area","Plan B, Towers B1 to B6, 2,304 sq. ft. super area")
index=index.replace("Plan A, Towers A1 to A5","Plan B, Towers B1 to B6").replace("atlas.js","atlas.js").replace('src="scene.js"','src="scene-b.js"').replace('src="app.js"','src="app-b.js"')
index=index.replace("Room sizes from the brochure.","Room sizes from the brochure.").replace("Illustrative interior. Room sizes from the brochure.","Illustrative Plan B interior. Room sizes from the brochure.")
index=index.replace('<script src="atlas.js"></script>','')
index=index.replace('<title>Ivory County 3 BHK walkthrough</title>','<title>Ivory County 2304 — Plan B walkthrough</title>')
index=index.replace('2,304 sq. ft. super area</p>','2,304 sq. ft. super area</p><p>Built-up 1,969 · Carpet 1,396 · Balconies 410 sq. ft.</p>')
index=index.replace('3 bedrooms, 3 toilets, 4 balconies','3 bedrooms, 3 toilets, 4 balconies and utility with toilet')
import re
index=re.sub(r'<a class="plan-switch"[^>]*>.*?</a>','',index)
index=index.replace('<script src="scene-b.js"></script>','<script src="interior-20-b.js"></script><script src="lighting-b.js"></script><script src="scene-b.js"></script>')
index=index.replace('</header>','<a class="plan-switch" href="plan-a.html">View Plan A · 2,034 sq. ft.</a></header>')
index=index.replace('</style>','</style>',1)
index=index.replace('</head>','<style>.plan-switch{pointer-events:auto;color:#f6f1e7;font-size:13px;text-decoration:underline;display:inline-block;margin-top:4px}</style></head>')
index=re.sub(r'<a class="plan-switch"[^>]*>.*?</a>','',index)
index=index.replace('</header>','<a class="plan-switch" href="index.html">Choose apartment size</a></header>')
Path("plan-b.html").write_text(index,encoding="utf-8")
a=Path("plan-a.html").read_text(encoding="utf-8")
a=re.sub(r'<a class="plan-switch"[^>]*>.*?</a>','',a)
a=a.replace('</header>','<a class="plan-switch" href="index.html">Choose apartment size</a></header>')
if '.plan-switch{' not in a:
    a=a.replace('</head>','<style>.plan-switch{pointer-events:auto;color:#f6f1e7;font-size:13px;text-decoration:underline;display:inline-block;margin-top:4px}</style></head>')
Path("plan-a.html").write_text(a,encoding="utf-8")
