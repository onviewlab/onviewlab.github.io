/* 홈페이지 첫 화면 동작 — 보안 정책(CSP) 때문에 index.html 안에 <script> 를 직접 쓰지 말고 이 파일에 쓴다 */
(function(){
  const body=document.body, reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasG=!!window.gsap; if(hasG&&window.ScrollTrigger) gsap.registerPlugin(ScrollTrigger);
  const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
  const small=innerWidth<=760; /* 휴대폰: 배경 그리기를 줄여 스크롤·움직임이 끊기지 않게 */
  let covered=false; /* 인트로가 화면을 덮고 있는 동안에는 뒤쪽 그림을 그리지 않음 */

  /* 헤드라인 글자 분리 */
  $$('.h1 .sp').forEach(el=>{const t=el.textContent;el.textContent='';[...t].forEach(ch=>{const s=document.createElement('span');s.className='c';s.textContent=ch;el.appendChild(s);});});

  /* ───── 배경 빛줄기 (기존 톤, 움직임 강화) ───── */
  const lc=$('#light'),lg=lc.getContext('2d');let LW,LH,mx=.5,my=.5,mxT=.5,myT=.5;
  const beams=[
    {x:.60,w:.10,c:[201,168,90],a:.24,sp:.00030,ph:0},{x:.72,w:.05,c:[220,190,110],a:.30,sp:.00045,ph:1.3},
    {x:.82,w:.14,c:[150,130,70],a:.18,sp:.00022,ph:2.1},{x:.92,w:.07,c:[110,155,255],a:.18,sp:.00038,ph:3.4},
    {x:.45,w:.18,c:[60,90,160],a:.12,sp:.00018,ph:4.2},{x:.08,w:.12,c:[80,110,200],a:.09,sp:.00025,ph:5.0}];
  function lsize(){const d=Math.min(1.5,devicePixelRatio||1)*.5;LW=innerWidth;LH=innerHeight;lc.width=LW*d;lc.height=LH*d;lg.setTransform(d,0,0,d,0,0);}
  lsize();let lw0=innerWidth,lLast=-1e3;const lgap=small?48:30;addEventListener('resize',()=>{if(small&&innerWidth===lw0)return;lw0=innerWidth;lsize();});
  addEventListener('pointermove',e=>{mxT=e.clientX/innerWidth;myT=e.clientY/innerHeight;});
  function ldraw(t){
    if(!reduce)requestAnimationFrame(ldraw);
    if(covered||t-lLast<lgap)return;lLast=t;
    mx+=(mxT-mx)*.08;my+=(myT-my)*.08;lg.clearRect(0,0,LW,LH);lg.globalCompositeOperation='lighter';
    const sp=scrollY/innerHeight;
    for(const b of beams){
      const sway=Math.sin(t*b.sp+b.ph)*.06+(mx-.5)*.08*(b.x-.2)+Math.sin(sp*1.5+b.ph)*.03;
      const cx=(b.x+sway)*LW,bw=b.w*LW*(1+.35*Math.sin(t*b.sp*1.7+b.ph));
      const a=b.a*(.65+.35*Math.sin(t*b.sp*2.3+b.ph*2));const[r,g,bb]=b.c;
      const gr=lg.createLinearGradient(cx-bw,0,cx+bw,0);gr.addColorStop(0,`rgba(${r},${g},${bb},0)`);gr.addColorStop(.5,`rgba(${r},${g},${bb},${a})`);gr.addColorStop(1,`rgba(${r},${g},${bb},0)`);
      lg.fillStyle=gr;lg.save();lg.translate(cx,LH/2);lg.transform(1,0,Math.sin(t*b.sp+b.ph)*.18,1,0,0);lg.translate(-cx,-LH/2);lg.fillRect(cx-bw,-60,bw*2,LH+120);lg.restore();
    }
    lg.globalCompositeOperation='source-over';
    const v=lg.createLinearGradient(0,0,0,LH);v.addColorStop(0,'rgba(10,11,11,.3)');v.addColorStop(.55,'rgba(10,11,11,0)');v.addColorStop(1,'rgba(10,11,11,.6)');lg.fillStyle=v;lg.fillRect(0,0,LW,LH);
  }
  requestAnimationFrame(ldraw);

  /* ───── 히어로 오브젝트: 로고 'o'를 닮은 3D 파티클 링 ───── */
  const oc=$('#orb'),og=oc.getContext('2d');let OW,OH,od;
  const N=innerWidth<700?1200:2600,P=[];
  for(let i=0;i<N;i++){
    const u=Math.random()*Math.PI*2,v=Math.random()*Math.PI*2,core=Math.random()<.12;
    const R=core?0:1,r=core?.16*Math.cbrt(Math.random()):.11+Math.random()*.05;
    const tx=core?r*Math.sin(v)*Math.cos(u):(R+r*Math.cos(v))*Math.cos(u),
          ty=core?r*Math.sin(v)*Math.sin(u):(R+r*Math.cos(v))*Math.sin(u),
          tz=core?r*Math.cos(v):r*Math.sin(v);
    const s=Math.random()*Math.PI*2,ph=Math.acos(2*Math.random()-1),rad=3+Math.random()*4;
    P.push({tx,ty,tz,sx:rad*Math.sin(ph)*Math.cos(s),sy:rad*Math.sin(ph)*Math.sin(s),sz:rad*Math.cos(ph),u,core,d:Math.random()*.35,w:Math.random()*6.28});
  }
  function osize(){od=Math.min(small?1.5:2,devicePixelRatio||1);OW=oc.clientWidth;OH=oc.clientHeight;oc.width=OW*od;oc.height=OH*od;og.setTransform(od,0,0,od,0,0);}
  osize();let ow0=innerWidth;addEventListener('resize',()=>{if(small&&innerWidth===ow0)return;ow0=innerWidth;osize();});
  const orb={form:0,scroll:0};let rot=0,pmx=-9e3,pmy=-9e3;
  $('#hero').addEventListener('pointermove',e=>{const r=oc.getBoundingClientRect();pmx=e.clientX-r.left;pmy=e.clientY-r.top;});
  $('#hero').addEventListener('pointerleave',()=>{pmx=pmy=-9e3;});
  let oOn=true,oRun=true,oT=0;
  if(!reduce&&'IntersectionObserver' in window)new IntersectionObserver(es=>{oOn=es[es.length-1].isIntersecting;if(oOn&&!oRun){oRun=true;requestAnimationFrame(odraw);}}).observe(oc);
  function odraw(t){
    if(!oOn){oRun=false;return;}
    if(covered){oT=t;requestAnimationFrame(odraw);return;}
    const ok60=oT?Math.min(3,(t-oT)/16.67):1;oT=t;
    og.clearRect(0,0,OW,OH);
    const wide=OW>900, cxp=wide?OW*.72:OW*.5, cyp=wide?OH*.5:OH*.3;
    const sc=Math.min(OW,OH)*(wide?.30:.36)*(1+orb.scroll*.6);
    rot+=reduce?0:.004*ok60; /* 시간 기준으로 돌려 기기마다 속도가 같게 */
    const tilt=.95+(my-.5)*.5+Math.sin(t*.0005)*.12, yaw=-.35+(mx-.5)*.7+Math.sin(t*.0003)*.15;
    const ct=Math.cos(tilt),st=Math.sin(tilt),cy=Math.cos(yaw),sy=Math.sin(yaw),cr=Math.cos(rot),sr=Math.sin(rot);
    og.globalCompositeOperation='lighter';
    for(const p of P){
      let f=Math.min(1,Math.max(0,(orb.form-p.d)/(1-p.d)));f=1-Math.pow(1-f,3);
      const wob=Math.sin(t*.0015+p.w)*.015;
      let x=p.sx+(p.tx-p.sx)*f+wob,y=p.sy+(p.ty-p.sy)*f,z=p.sz+(p.tz-p.sz)*f+wob;
      // 회전: Y축(yaw) → X축(tilt)
      {const xr=x*cr-y*sr;y=x*sr+y*cr;x=xr;} let x1=x*cy-z*sy,z1=x*sy+z*cy; let y1=y*ct-z1*st,z2=y*st+z1*ct;
      const persp=3/(3+z2);let X=cxp+x1*sc*persp,Y=cyp+y1*sc*persp;
      const dx=X-pmx,dy=Y-pmy,dd=dx*dx+dy*dy;
      if(dd<14000){const k=(1-dd/14000)*28;const l=Math.sqrt(dd)||1;X+=dx/l*k;Y+=dy/l*k;}
      const depth=(1-z2)*.5+.5, a=(.25+.6*depth)*(.35+.65*f)*(1-orb.scroll*.7);
      const mixw=(Math.sin(p.u*2+t*.0006)+1)/2;
      const r=p.core?110:110+(220-110)*mixw, g=p.core?155:155+(190-155)*mixw, b=p.core?255:255+(110-255)*mixw;
      og.fillStyle=`rgba(${r|0},${g|0},${b|0},${a})`;
      const s=(p.core?1.6:1.2)*persp*(od>1?1:1.2);
      og.fillRect(X,Y,s,s);
    }
    og.globalCompositeOperation='source-over';
    if(!reduce)requestAnimationFrame(odraw);
  }
  requestAnimationFrame(odraw);

  /* 슬롯 단어 회전 */
  if($('#slot')){
  const slot=$('#slot'),slotBox=slot.parentElement;let si=0;
  const fitSlot=()=>{const w=slot.children[si%5].getBoundingClientRect().width;if(w)slotBox.style.width=w+'px';};
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitSlot);fitSlot();addEventListener('resize',fitSlot);
  setInterval(()=>{if(reduce)return;si++;fitSlot();slot.style.transition='transform .7s cubic-bezier(.7,0,.2,1)';slot.style.transform=`translateY(${-si*1.5}em)`;
    if(si===5){setTimeout(()=>{slot.style.transition='none';slot.style.transform='translateY(0)';si=0;},750);}},2000);
  }

  /* ───── 인트로: 빛 입자가 모여 로고의 o 링이 됨 ───── */
  const intro=$('#intro'),inum=$('#inum'),ibar=$('#ibar'),ilist=[...$('#ilist').children].slice(1);let tl=null;
  const ic=$('#icv'),ig=ic.getContext('2d');let IW,IH,iR;const IP=[];const ist={p:0,x:0};const orbit={p:0};const idot=$('#idot');const ringEl=$('.i-ringtxt');let irun=false;
  for(let i=0;i<(innerWidth<700?700:1400);i++){const th=(Math.random()+Math.random()+Math.random()-1.5)*.16;
    IP.push({a:Math.random()*6.283,r:1+th,sa:Math.random()*6.283,sd:1.6+Math.random()*2.6,d:Math.random()*.45,gold:Math.random()<.35,z:Math.random(),tw:Math.random()*6.28});}
  let icx=null,icy=0;
  function isize(){icx=null;const d=Math.min(small?1.5:2,devicePixelRatio||1);IW=innerWidth;IH=innerHeight;ic.width=IW*d;ic.height=IH*d;ig.setTransform(d,0,0,d,0,0);iR=Math.min(IW,IH)*.17;intro.style.setProperty('--rt',(iR*2.7)+'px');}
  isize();addEventListener('resize',isize);
  function idraw(t){
    if(!irun)return;ig.clearRect(0,0,IW,IH);
ig.globalCompositeOperation='lighter';
    if(icx===null){const rr=ringEl.getBoundingClientRect(),icr=ic.getBoundingClientRect();icx=rr.width?rr.left-icr.left+rr.width/2:IW/2;icy=rr.width?rr.top-icr.top+rr.height/2:IH*.46;}
    const cx=icx,cy=icy,tR=iR*2.7*.44,R=tR*.68*(1+ist.x*3.2),rot=t*.00035;
    for(const p of IP){
      let f=Math.min(1,Math.max(0,(ist.p-p.d)/.55));f=f<.5?4*f*f*f:1-Math.pow(-2*f+2,3)/2;
      const a=p.a+rot*(.6+p.z*.8)+(1-f)*2.2, tw=Math.sin(t*.003+p.tw)*.012;
      const tx=cx+Math.cos(a)*R*(p.r+tw), ty=cy+Math.sin(a)*R*(p.r+tw);
      const sx=cx+Math.cos(p.sa)*iR*p.sd*2, sy=cy+Math.sin(p.sa)*iR*p.sd*2;
      const x=sx+(tx-sx)*f, y=sy+(ty-sy)*f;
      const al=(.15+.85*f)*(.4+.6*p.z)*(1-ist.x);
      ig.fillStyle=p.gold?`rgba(225,195,120,${al})`:`rgba(120,160,255,${al})`;
      const sz=.8+p.z*1.6;ig.fillRect(x,y,sz,sz);
      if(f<1&&f>0){ig.fillStyle=p.gold?`rgba(225,195,120,${al*.25})`:`rgba(120,160,255,${al*.25})`;ig.fillRect(x-(tx-sx)*.04,y-(ty-sy)*.04,sz,sz);}
    }
    ig.globalCompositeOperation='source-over';requestAnimationFrame(idraw);
  }
  /* ───── 시네마틱 보라 구슬 (WebGL) ───── */
  const orbGL=(()=>{
    const cv=$('#orbgl');let gl;try{gl=cv.getContext('webgl',{premultipliedAlpha:true,alpha:true,antialias:true});}catch(_){}
    if(!gl)return null;
    const vs='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
    const fs=`precision highp float;uniform vec2 R;uniform float T;
float h(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),
            mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*n(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return s;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
void main(){
 vec2 uv=(gl_FragCoord.xy/R)*2.-1.;vec2 q=uv*4.2;float r=length(q);
 vec3 col=vec3(0.);float al=0.;
 float d=max(r-1.,0.);
 vec3 gcol=vec3(.36,.22,.95);
 float glow=.62*exp(-d*2.8)+.24*exp(-d*.8);
 float ring=exp(-pow((r-1.02)*22.,2.))*.9;
 if(r<1.){
  vec3 nrm=vec3(q,sqrt(1.-r*r));
  vec3 np=nrm;np.xz*=rot(T*.22);np.xy*=rot(.35);
  vec3 w=np*2.1;
  float warp=fbm(w*1.3+vec3(0.,0.,T*.18));
  float f=fbm(w+warp*1.6+vec3(T*.12,-T*.08,0.));
  float bands=smoothstep(.42,.86,f);
  vec3 deep=vec3(.025,.008,.10),mid=vec3(.20,.07,.58),hi=vec3(.55,.40,.98),hot=vec3(.92,.86,1.);
  col=mix(deep,mid,smoothstep(.2,.7,f));
  float fil=smoothstep(.55,.62,f)-smoothstep(.62,.72,f);
  col+=hi*pow(bands,2.2)*.75+hot*pow(bands,7.)*.6+vec3(.6,.45,1.)*fil*.35;
  vec3 L=normalize(vec3(-.55,.62,.75));
  float dif=max(dot(nrm,L),0.);
  float shade=smoothstep(-.35,1.,dot(nrm,L));
  col=mix(col*vec3(.06,.03,.20),col*1.25,shade);
  col+=vec3(.20,.10,.55)*pow(max(dot(nrm,normalize(vec3(.4,-.8,.2))),0.),3.)*.35;
  float core=pow(nrm.z,5.);col+=vec3(.55,.40,1.)*core*.22;
  float fres=pow(1.-nrm.z,2.8);col+=mix(vec3(.45,.30,1.),vec3(.30,.55,1.),.5+.5*nrm.y)*fres*1.15;
  float env=smoothstep(.05,.0,abs(nrm.y-.38+.08*nrm.x))*smoothstep(.0,.6,nrm.z)*smoothstep(-.6,.2,-nrm.x);col+=vec3(.75,.7,1.)*env*.18;
  vec3 H=normalize(L+vec3(0.,0.,1.));
  col+=vec3(1.)*pow(max(dot(nrm,H),0.),140.)*1.6;
  col+=vec3(.9,.85,1.)*pow(max(dot(nrm,H),0.),14.)*.18;
  col+=vec3(.55,.45,1.)*pow(max(dot(nrm,normalize(vec3(.6,-.7,.4))),0.),8.)*.35;
  al=smoothstep(1.,.985,r);
 }
 float pulse=.85+.15*sin(T*1.6);
 vec3 outer=gcol*(glow*pulse)+vec3(.8,.72,1.)*ring*.55;
 vec3 c=col*al+outer*(1.-al*.85);
 c=1.-exp(-c*1.2);
 float A=clamp(max(al,max(glow*pulse*.9,ring*.6)),0.,1.);
 gl_FragColor=vec4(c*A/max(A,.001)*A,A);
}`;
    const sh=(t,src)=>{const o=gl.createShader(t);gl.shaderSource(o,src);gl.compileShader(o);return gl.getShaderParameter(o,gl.COMPILE_STATUS)?o:null;};
    const v=sh(gl.VERTEX_SHADER,vs),fr=sh(gl.FRAGMENT_SHADER,fs);if(!v||!fr)return null;
    const pr=gl.createProgram();gl.attachShader(pr,v);gl.attachShader(pr,fr);gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return null;
    gl.useProgram(pr);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    const loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
    const uR=gl.getUniformLocation(pr,'R'),uT=gl.getUniformLocation(pr,'T');
    let run=false,t0=performance.now();
    function size(){const d=Math.min(small?1.5:2,devicePixelRatio||1);const w=Math.max(2,Math.round(cv.clientWidth*d));if(cv.width!==w){cv.width=cv.height=w;}gl.viewport(0,0,cv.width,cv.height);}
    function frame(now){if(!run)return;size();gl.uniform2f(uR,cv.width,cv.height);gl.uniform1f(uT,(now-t0)/1000);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);requestAnimationFrame(frame);}
    $('#idot').classList.add('gl');
    return{start(){if(run)return;run=true;requestAnimationFrame(frame);},stop(){run=false;}};
  })();

  let lastN='';
  function setProg(v){const n=String(Math.round(v*100)).padStart(3,'0');if(n!==lastN)inum.textContent=lastN=n;ibar.style.transform=`scaleX(${v})`;ilist.forEach((el,i)=>el.classList.toggle('on',v>=(i+1)*.22));}
  function heroIn(){
    body.classList.remove('pre','locked');
    if(!hasG||reduce){orb.form=1;return;}
    gsap.fromTo('.h1 .c',{yPercent:110,rotate:8,opacity:0},{yPercent:0,rotate:0,opacity:1,duration:1.2,ease:'expo.out',stagger:.035});
    gsap.fromTo('.fu',{y:40,opacity:0},{y:0,opacity:1,duration:1.1,ease:'expo.out',stagger:.1,delay:.5});
    gsap.fromTo(orb,{form:0},{form:1,duration:2.6,ease:'power3.inOut'});
    gsap.fromTo('.scroll',{opacity:0},{opacity:1,delay:1.4,duration:1});
  }
  function finish(){
    if(tl)tl.kill();setProg(1);intro.classList.add('s2','s3');
    const out=()=>{covered=false;intro.classList.add('open');setTimeout(heroIn,250);setTimeout(()=>{intro.classList.add('gone');irun=false;if(orbGL)orbGL.stop();},1500);};
    intro.classList.add('out');if(hasG&&!reduce){gsap.to(ist,{p:1,duration:.3});gsap.to(ist,{x:1,duration:1.1,ease:'power2.inOut',onComplete:out});}else out();
  }
  function play(){
    scrollTo(0,0);intro.className='';body.classList.add('pre','locked');orb.form=0;ist.p=0;ist.x=0;setProg(0);covered=true;
    irun=true;requestAnimationFrame(idraw);if(orbGL)orbGL.start();
    if(!hasG||reduce){finish();return;}
    gsap.set('.h1 .c',{yPercent:110,opacity:0});gsap.set('.fu',{opacity:0});
    const o={v:0};
    tl=gsap.timeline({onComplete:finish});
    tl.to(ist,{p:1,duration:2.6,ease:'none'},0)
      .to(o,{v:1,duration:2.9,ease:'power2.inOut',onUpdate:()=>setProg(o.v)},0)
      .add(()=>intro.classList.add('s2'),.9)
      .add(()=>intro.classList.add('s3'),2.2)
      .to({}, {duration:1.2});
  }
  $('#skip').onclick=finish;
  const hashT=location.hash.length>1&&document.getElementById(location.hash.slice(1));
  if(hashT){intro.classList.add('gone');irun=false;heroIn();addEventListener('load',()=>setTimeout(()=>hashT.scrollIntoView({block:'start'}),80));}
  else play();

  /* 모바일 메뉴 */
  const bg=$('#burger');
  const setMenu=on=>{body.classList.toggle('menu',on);bg.setAttribute('aria-expanded',on);bg.setAttribute('aria-label',on?'메뉴 닫기':'메뉴 열기');document.documentElement.style.overflow=on?'hidden':'';};
  bg.onclick=()=>setMenu(!body.classList.contains('menu'));
  $$('#mnav a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
  addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false);});

  /* 전화 상담 팝업 */
  const tp=$('#telPop');
  $('#telBtn').addEventListener('click',e=>{e.preventDefault();tp.hidden=!tp.hidden;});
  $('#telX').onclick=()=>tp.hidden=true;
  document.addEventListener('click',e=>{if(!tp.hidden&&!tp.contains(e.target)&&!e.target.closest('#telBtn'))tp.hidden=true;});

  /* 헤더 */
  addEventListener('scroll',()=>$('#hdr').classList.toggle('solid',scrollY>30),{passive:true});

  /* 커서 + 마그네틱 버튼 */
  const cur=$('#cur');let cx=0,cy=0,tx=0,ty=0;
  addEventListener('pointermove',e=>{tx=e.clientX;ty=e.clientY;});
  if(matchMedia('(hover:hover) and (pointer:fine)').matches)(function mv(){cx+=(tx-cx)*.22;cy+=(ty-cy)*.22;cur.style.transform=`translate(${cx}px,${cy}px)`;requestAnimationFrame(mv);})();
  $$('a,button,.case,.scard').forEach(el=>{el.addEventListener('pointerenter',()=>cur.classList.add('big'));el.addEventListener('pointerleave',()=>cur.classList.remove('big'));});
  $$('.mag').forEach(b=>{
    b.addEventListener('pointermove',e=>{if(reduce)return;const r=b.getBoundingClientRect();b.style.transform=`translate(${(e.clientX-r.left-r.width/2)*.25}px,${(e.clientY-r.top-r.height/2)*.35}px)`;});
    b.addEventListener('pointerleave',()=>{b.style.transition='transform .5s cubic-bezier(.3,1.6,.5,1)';b.style.transform='';setTimeout(()=>b.style.transition='',500);});
  });

  /* 케이스 차트 */
  const NS='http://www.w3.org/2000/svg';
  $$('.case').forEach((c,ci)=>{
    const pts=c.dataset.pts.split(',').map(Number),svg=c.querySelector('.chart');
    const mn=Math.min(...pts),mx2=Math.max(...pts),W=400,H=120,pad=10;
    const xy=pts.map((v,i)=>[i/(pts.length-1)*W,H-pad-(v-mn)/(mx2-mn||1)*(H-pad*2)]);
    let d='M'+xy[0];for(let i=1;i<xy.length;i++){const[x0,y0]=xy[i-1],[x1,y1]=xy[i],cx=(x0+x1)/2;d+=` C${cx},${y0} ${cx},${y1} ${x1},${y1}`;}
    const gid='g'+ci;
    svg.innerHTML=`<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6E9BFF" stop-opacity=".35"/><stop offset="1" stop-color="#6E9BFF" stop-opacity="0"/></linearGradient></defs>`+
      [30,60,90].map(y=>`<line class="grid" x1="0" x2="${W}" y1="${y}" y2="${y}"/>`).join('')+
      `<path class="ar" d="${d} L${W},${H} L0,${H} Z" fill="url(#${gid})"/><path class="ln" d="${d}" vector-effect="non-scaling-stroke"/>`+
      `<circle class="pulse" cx="${xy.at(-1)[0]}" cy="${xy.at(-1)[1]}" r="4"/><circle class="end" cx="${xy.at(-1)[0]}" cy="${xy.at(-1)[1]}" r="4.5"/>`;
    const ln=svg.querySelector('.ln'),L=ln.getTotalLength();
    ln.style.strokeDasharray=L;ln.style.strokeDashoffset=reduce?0:L;
    const go=()=>{c.classList.add('on');ln.style.transition='stroke-dashoffset 1.6s cubic-bezier(.65,0,.35,1)';ln.style.strokeDashoffset=0;};
    if(reduce){c.classList.add('on');return;}
    const io2=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){go();io2.disconnect();}}),{threshold:.5});io2.observe(c);
  });


  /* 숫자 카운트 */
  function countUp(el){if(el.dataset.done)return;el.dataset.done=1;const to=+el.dataset.to,dec=+(el.dataset.dec||0),t0=performance.now(),d=reduce?0:1800;
    (function f(n){const p=d?Math.min(1,(n-t0)/d):1;el.textContent=(to*(1-Math.pow(1-p,4))).toFixed(dec);if(p<1)requestAnimationFrame(f);})(t0);}

  if(!hasG||!window.ScrollTrigger||reduce){
    $$('[data-to]').forEach(el=>el.textContent=el.dataset.to);$('#pbar').style.transform='scaleX(1)';
  } else {
    /* 히어로 스크롤 아웃: 텍스트 위로, 링 확대 */
    gsap.to('#heroIn',{yPercent:-18,opacity:.15,ease:'none',scrollTrigger:{trigger:'#hero',start:'top top',end:'bottom top',scrub:true}});
    gsap.to(orb,{scroll:1,ease:'none',scrollTrigger:{trigger:'#hero',start:'top top',end:'bottom top',scrub:true}});
    /* 대형 텍스트 양방향 */
    gsap.fromTo('#g1',{xPercent:0},{xPercent:-35,ease:'none',scrollTrigger:{trigger:'.giant',start:'top bottom',end:'bottom top',scrub:.7}});
    gsap.fromTo('#g2',{xPercent:-35},{xPercent:0,ease:'none',scrollTrigger:{trigger:'.giant',start:'top bottom',end:'bottom top',scrub:.7}});
    /* 문장 채우기 */
    gsap.from('#stmt .ln > span',{yPercent:110,rotate:3,duration:1.3,ease:'expo.out',stagger:.12,scrollTrigger:{trigger:'#stmt',start:'top 80%'}});
    /* 쌓이는 카드 */
    const cards=$$('.scard');
    cards.forEach((c,i)=>{if(i===cards.length-1)return;
      gsap.to(c,{scale:.9-.0*i,opacity:.35,...(small?{}:{filter:'blur(2px)'}),ease:'none',scrollTrigger:{trigger:cards[i+1],start:'top bottom',end:'top 20%',scrub:true}});});
    cards.forEach(c=>gsap.from(c.querySelector('.en'),{xPercent:-12,opacity:0,duration:1.2,ease:'expo.out',scrollTrigger:{trigger:c,start:'top 75%'}}));
    /* 일반 등장 */
    $$('.rv').forEach(el=>gsap.from(el,{y:70,opacity:0,duration:1.2,ease:'expo.out',scrollTrigger:{trigger:el,start:'top 88%',onEnter:()=>el.querySelectorAll('[data-to]').forEach(countUp)}}));
    /* 프로세스 진행 바 */
    gsap.to('#pbar',{scaleX:1,ease:'none',scrollTrigger:{trigger:'#proc',start:'top 80%',end:'bottom 50%',scrub:.7}});
    /* 케이스 가로 스크롤 */
    const mm=gsap.matchMedia();
    mm.add('(min-width:761px)',()=>{
      const tr=$('#htrack');if(!tr)return;const dist=()=>Math.max(0,tr.scrollWidth-innerWidth);
      gsap.to(tr,{x:()=>-dist(),ease:'none',scrollTrigger:{trigger:'#hpin',start:'top top',end:()=>'+='+dist(),pin:true,scrub:1,invalidateOnRefresh:true,onUpdate:s=>{$('#hbar').style.transform=`scaleX(${s.progress})`;}}});
    });
  }

  /* 상담 신청 → 대표 메일(onview.lab@gmail.com)로 보내기 (FormSubmit, 기존 홈페이지와 동일) */
  const FORM_ENDPOINT='https://formsubmit.co/ajax/onview.lab@gmail.com';
  $('#f').addEventListener('submit',e=>{e.preventDefault();const f=e.currentTarget,el=f.elements,ok=$('#ok'),btn=$('#fbtn');
    const say=(t,good)=>{ok.hidden=false;ok.style.color=good?'':'#C2410C';ok.textContent=t;};
    const name=el.name.value.trim(),phone=el.phone.value.replace(/[^0-9]/g,'');
    if(!name){say('이름을 적어 주세요.');el.name.focus();return;}
    if(phone.length<9||phone.length>11){say('연락처를 010-0000-0000 모양으로 적어 주세요.');el.phone.focus();return;}
    if(!el.agree.checked){say('개인정보 수집 · 이용에 동의해 주셔야 신청할 수 있어요.');return;}
    if(el.website.value){say('신청이 접수되었습니다.',1);return;}
    btn.disabled=true;btn.textContent='보내는 중…';
    const v=n=>el[n]&&el[n].value?el[n].value.trim():'-';
    const data={'이름':name,'연락처':el.phone.value.trim(),'매장명':v('shop'),'업종':v('type'),'지역':v('area'),'문의 내용':v('message'),
      '신청 위치':'상담 신청 칸','신청 페이지':location.href,_subject:'[온뷰랩 홈페이지] 상담 문의 들어왔습니다 - '+name,_template:'table',_captcha:'false'};
    fetch(FORM_ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json','Accept':'application/json'},body:JSON.stringify(data)})
    .then(r=>r.json()).then(j=>{if(String(j.success)!=='true')throw new Error(j.message||'fail');say('신청이 접수되었습니다. 곧 연락드릴게요!',1);f.reset();})
    .catch(()=>say('전송하지 못했어요. 잠시 후 다시 시도하시거나 010-2802-0674로 전화 주세요.'))
    .finally(()=>{btn.disabled=false;btn.textContent='상담 신청하기';});
  });
})();

(()=>{const rk=document.getElementById('rank');if(!rk)return;
  const open=e=>{if(e)e.preventDefault();rk.hidden=false;document.documentElement.style.overflow='hidden';setTimeout(()=>document.getElementById('rk-kw').focus(),50);};
  const close=()=>{rk.hidden=true;document.documentElement.style.overflow='';};
  document.querySelectorAll('a[href="#rank"]').forEach(a=>a.addEventListener('click',open));
  if(location.hash==='#rank')open();
  rk.querySelector('.rk-x').addEventListener('click',close);
  rk.addEventListener('click',e=>{if(e.target===rk)close();});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&!rk.hidden)close();});
  document.getElementById('rkForm').addEventListener('submit',e=>{e.preventDefault();
    const kw=document.getElementById('rk-kw').value.trim(),u=document.getElementById('rk-url').value.trim();
    window.open('https://rank.obl-marketing.kr/signup?kw='+encodeURIComponent(kw)+'&url='+encodeURIComponent(u),'_blank','noopener');});
})();
