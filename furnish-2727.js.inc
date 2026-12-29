// Called inside the shared scene builder with dimensions and hardware in metres.
  const shadowBoxes=[];
  function solidFurniture(x,z,width,depth,height) {
    const cx=X(x)*S, cz=Z(z)*S;
    const bounds=[cx-width/2,cz-depth/2,cx+width/2,cz+depth/2];
    blocks.push(bounds.map(v=>v/S));
    shadowBoxes.push([bounds[0],0,bounds[1],bounds[2],height,bounds[3]]);
  }
  for(const [room,axis,a,b,line,far,angle,type] of layout.doors){
    R=room;
    const horizontal=axis==='x', start=horizontal?X(a):Z(a), end=horizontal?X(b):Z(b);
    if(horizontal) frameX(start,end,Z(line),6); else frameZ(start,end,X(line),6);
    const hx=horizontal?(far?end:start):X(line), hz=horizontal?Z(line):(far?end:start);
    const rot=angle*pi/180, width=(end-start)*S-.06;
    if(type==='glass') glazedLeaf(hx*S+width*Math.cos(rot)/2,hz*S-width*Math.sin(rot)/2,rot,width,D-.035);
    else doorLeaf(hx,hz,rot,width);
    const ex=hx+width*Math.cos(rot)/S, ez=hz-width*Math.sin(rot)/S;
    gateBlocks.push([Math.min(hx,ex)-.6,Math.min(hz,ez)-.6,Math.max(hx,ex)+.6,Math.max(hz,ez)+.6]);
  }
  for(const [room,a,b,z] of layout.sliders){
    R=room;
    const left=X(a)*S,right=X(b)*S,cz=Z(z)*S,width=right-left;
    // Two pocketed stacks keep the marked centre passage usable even on the narrow doors.
    at(0,0,0,()=>{
      box('black',(left+right)/2,0,cz,width,.012,.12,.002);
      box('black',(left+right)/2,G-.025,cz,width,.025,.12,.003);
    });
    for(const side of [-1,1]){
      const leaf=width/4,c=(left+right)/2+side*(width/2-leaf/2);
      for(const track of [-.03,.03]) glazedLeaf(c,cz+track,0,leaf,G-.04);
      gateBlocks.push([(c-leaf/2)/S,(cz-.05)/S,(c+leaf/2)/S,(cz+.05)/S]);
    }
    const inside=z===864?-1:1;
    DR(a,b,z+inside*5);
  }
  for(const [room,points] of layout.rails){
    R=room;
    for(let i=1;i<points.length;i++){
      const [x,z]=points[i-1],[u,v]=points[i];
      railP(Math.min(x,u),Math.min(z,v),Math.max(x,u),Math.max(z,v));
    }
  }
  for(const [room,a,b,z] of [['tk',620,657,295],['tm',982,1016,246],['tp',1037,1072,860],['kitchen',661,713,940]]){
    R=room; win(X(a),X(b),Z(z),room==='kitchen'?1:1.48,2.14);
  }
  for(const [room,x,z0,z1] of [['tg',213,886,921],['ut',679,999,1030]]){
    R=room;pane([X(x)*S,room==='ut'?1.3:1.48,Z(z0)*S],[X(x)*S,2.14,Z(z1)*S]);
  }
  const radians=degrees=>degrees*pi/180;
  function piece(name,x,z,degrees,width,depth,height,scale=[1,1,1]){
    P(x,z,radians(degrees),()=>furnishing(name,0,scale));
    if(width)solidFurniture(x,z,width,depth,height);
  }
  const art=(mat,x,z,width,height,normal,axis)=>P(x,z,0,()=>pic(mat,0,1.32,0,width,height,normal,axis));
  const sideTable=(x,z)=>P(x,z,0,()=>{
    round('walnut',.21,.47);cyl('brass',0,.47,0,.085,.105,.045,24);
    rod('brass',[0,.51,0],[0,.72,0],.014);
    cyl('lamp',0,.70,0,.115,.09,.13,32);
    light(X(x),Z(z),.81,.12,.56,[1,.77,.53]);
  });
  function textileBed(room,x,z,degrees,nightstands,width=1.8,length=1.98){
    R=room; const turned=Math.abs(degrees)===90;
    piece('bed',x,z,degrees,turned?length:width,turned?width:length,.55,[width/1.8,1,length/1.98]);
    for(const [sx,sz] of nightstands)sideTable(sx,sz);
  }
  textileBed('guest',194,639,90,[[149,567],[149,713]]);
  textileBed('kids',839,371,-90,[[884,306],[884,447]]);
  textileBed('master',1066,580,180,[[993,627],[1136,627]]);
  textileBed('parents',893,713,0,[[821,666],[960,666]]);
  R='utility';piece('bed',514,1043,-90,1.75,.72,.43,[.72/1.8,.72,1.75/1.98]);
  // Tailored joinery and task furniture are matched to the illustrated wall runs.
  function cabinet(room,x,z,angle,w,d,h,finish='walnut'){
    R=room;P(x,z,radians(angle),()=>{
      box(finish,0,.06,0,w,h-.06,d,.008);
      const leaves=Math.max(2,Math.round(w/.49));
      for(let i=0;i<leaves;i++){
        const cx=(i+.5)*w/leaves-w/2;
        box('oak',cx,.09,d/2+.009,w/leaves-.007,h-.11,.018,.004);
        box('brass',cx+w/leaves*.31,Math.min(.95,h*.73),d/2+.033,.012,.13,.016,.003);
      }
    });
    solidFurniture(x,z,angle%180?d:w,angle%180?w:d,h);
  }
  cabinet('guest',174,779,0,1.15,.47,2.35);
  cabinet('kids',873,513,-90,1.22,.44,.76);
  R='kids';desk(X(838),Z(550),1.28,.46);laptop(X(840),Z(549),0);P(814,514,pi,()=>chair('sand'));
  cabinet('master',1037,363,180,.49,1.96,2.48);
  cabinet('parents',820,842,180,.83,.32,.62);
  R='guest';tv(X(337),Z(635),-1,.95);art('art1',137,640,1.10,.53,1,'x');
  R='kids';tv(X(700),Z(351),1,1.0);art('art2',898,367,1.12,.53,-1,'x');
  R='master';art('art3',1066,641,1.44,.61,-1,'z');P(1207,601,-.8,()=>arm('sand','olive'));
  R='parents';art('art1',894,652,1.20,.53,1,'z');
  R='living';piece('sectional',382,560,90,1.0,2.10,.72,[.97,.98,.89]);
  piece('livingRug',445,553,0,0,0,0,[1.03,1,.96]);
  P(445,552,0,()=>{furnishing('coffeeTable',.01,[.95,1,.95]);books(-.10,.41,0);vase(.16,.41,-.08,.20,'pot');});
  solidFurniture(445,552,.76,.76,.39);
  for(const [x,z,angle] of [[433,479,174],[484,479,186],[408,651,137]])P(x,z,radians(angle),()=>arm('sofaD','sand'));
  tv(X(565),Z(527),-1,1.35);
  piece('diningTable',606,696,0,1.80,.86,.75,[.88,1,.94]);
  for(const x of [569,606,643])for(const [z,angle] of [[664,0],[730,180]]){
    piece('diningChair',x,z,angle,.40,.39,.76,[.86,.98,.84]);
  }
  P(606,696,0,()=>{
    for(const x of [-.58,0,.58])for(const z of [-.24,.24]){
      cyl('cer',x,.757,z,.105,.105,.013,32);cyl('cer',x,.77,z,.075,.08,.009,28);
      rod('steel',[x+.135,.77,z-.07],[x+.135,.77,z+.06],.004);
    }
    vase(0,.76,0,.22,'sage');
    for(const x of [-.53,0,.53]){
      rod('brass',[x,2.16,0],[x,H,0],.005);
      cyl('brass',x,2.035,0,.12,.045,.125,32);
      cyl('lamp',x,2.03,0,.104,.104,.008,32);
    }
  });
  cabinet('living',706,716,-90,1.87,.32,.86);
  R='living';Pl(548,458,.83,.42);P(376,468,0,()=>{round('walnut',.23,.47);vase(0,.47,0,.24,'sage');});
  R='foyer';P(426,843,pi/2,()=>{box('oak',0,.71,0,.90,.07,.24,.014);vase(-.22,.78,0,.24);});
  art('art3',436,843,.67,.61,-1,'x');
  R='puja';P(634,535,0,()=>{
    box('walnut',0,.035,0,1.14,.48,.30,.012);box('stoneTop',0,.515,0,1.18,.033,.32,.008);
    box('oak',0,.55,-.10,1.14,1.34,.06,.01);
    for(const x of [-.39,.39]){cyl('brass',x,.55,0,.053,.034,.145,24);cyl('lamp',x,.69,0,.025,.012,.04,16);}
  });
  function counter(x,z,angle,w,withUpper){
    P(x,z,radians(angle),()=>{
      box('walnut',0,.03,0,w,.79,.56,.009);box('stoneTop',0,.82,0,w+.012,.045,.61,.008);
      const count=Math.round(w/.48);
      for(let i=0;i<count;i++){
        const cx=(i+.5)*w/count-w/2;
        box('sage',cx,.087,.284,w/count-.009,.72,.018,.007);
        box('brass',cx,.72,.302,.13,.012,.022,.004);
        if(withUpper)box('lac',cx,1.52,-.107,w/count-.006,.70,.31,.008);
      }
      if(withUpper)box('lamp',0,1.516,.02,w,.008,.02,.002);
    });
    solidFurniture(x,z,angle%180?.60:w,angle%180?w:.60,.86);
  }
  R='kitchen';counter(461,853,90,2.12,true);counter(539,917,180,2.11,false);counter(699,872,-90,1.91,true);
  P(541,916,0,()=>{
    box('black',0,.868,0,.62,.017,.44,.012);
    for(const x of [-.17,.17])for(const z of [-.11,.11]){
      cyl('steel',x,.886,z,.069,.069,.013,24);cyl('black',x,.898,z,.038,.038,.01,18);
    }
    box('steel',0,1.64,.12,.74,.06,.42,.014);box('steel',0,1.7,.21,.29,H-1.7,.20,.01);
  });
  P(699,893,pi/2,()=>{
    box('steel',0,.866,0,.69,.012,.40,.022);
    for(const x of [-.16,.16])box('black',x,.877,0,.285,.008,.30,.035);
    rod('steel',[0,.87,-.16],[0,1.12,-.16],.012);rod('steel',[0,1.12,-.16],[0,1.12,.02],.012);
  });
  P(701,805,0,()=>{box('steel',0,0,0,.57,1.92,.59,.025);box('black',0,.68,.298,.55,.008,.005,.001);});
  art('art1',444,850,.52,.34,1,'x');
  const wash=(room,toilet,sink,spray)=>{
    R=room;P(toilet[0],toilet[1],radians(toilet[2]),wc);
    P(sink[0],sink[1],radians(sink[2]),()=>basin(.52,.34));
    const a=radians(sink[2]);mir(X(sink[0])-.17*Math.sin(a)/S,Z(sink[1])-.17*Math.cos(a)/S,a,.49,.71);
    if(spray)P(spray[0],spray[1],radians(spray[2]),shower);
  };
  wash('tg',[320,839,-90],[234,847,90],[277,928,180]);
  wash('tk',[676,385,-90],[599,416,90],[603,305,0]);
  wash('tm',[941,336,90],[932,406,90],[980,255,0]);
  wash('tp',[1018,771,90],[1091,758,-90],[1077,845,180]);
  wash('ut',[644,1056,180],[601,1054,180]);
  for(const [room,x0,z0,x1,z1] of [['tk',591,352,679,352],['tm',925,306,1044,306],['tp',1007,801,1067,801],['tg',221,872,282,872]]){
    R=room;pane([X(x0)*S,.03,Z(z0)*S],[X(x1)*S,2.02,Z(z1)*S]);
  }
  for(const [room,x,z,rot] of [['bg',153,440,.4],['bl',374,335,1.2],['bk',605,163,2.2],['bm',1207,344,.6],['bp',868,948,1.4]]){
    R=room;Pl(x,z,.92,rot);
  }
  R='bl';P(505,348,pi,()=>arm('olive','sand'));P(467,340,0,()=>round('walnut',.20,.46));
  R='bk';P(851,165,pi,()=>arm('sand','olive'));R='service';
  P(750,965,0,()=>{box('lac',0,0,0,.57,.85,.55,.018);box('steel',0,.32,.28,.34,.35,.025,.13);});
  // Ceiling and task lighting; the baker adds sky and sun through each opening.
  for(const [room,points] of Object.entries({
    foyer:[[389,846]],living:[[391,469],[526,485],[383,686],[521,726],[677,623],[663,759]],
    guest:[[174,565],[288,725]],kids:[[743,285],[843,504]],master:[[966,480],[1180,583]],
    parents:[[776,685],[941,813]],passage:[[780,608],[865,608]],puja:[[634,552]],
    tg:[[270,856]],tk:[[637,393]],tm:[[981,342]],tp:[[1050,764]],kitchen:[[511,831],[655,856]],
    utility:[[510,985]],ut:[[628,1027]]
  })){
    R=room;for(const [x,z] of points)L(x,z,room==='kitchen'?2.2:1.55);
  }
  for(const x of [573,606,639])light(X(x),Z(696),2.0,.10,1.38,[1,.84,.67]);
  for(const [x,z] of [[462,848],[697,870]])light(X(x),Z(z),1.47,.18,1.48,[1,.9,.73]);
  return {X,Z,S,H,M,rooms,roomAt,quads,meshes,lights,glass,solids,blocks,gateBlocks,shadowBoxes};
