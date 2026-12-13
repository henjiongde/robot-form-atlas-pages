
import * as THREE from 'three';
import {projects,periods} from '../data/projects.js';
import {PDFReader} from './pdf-reader.js';
const $=s=>document.querySelector(s);
const small=()=>matchMedia('(max-width:819px)').matches;
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
const gallery=$('#gallery'),gui=$('#gui'),nav=$('#nav'),openPill=$('#openPill');
const study=$('#study'),list=$('#list'),details=$('#details'),heroArt=$('#heroArt');
let view='gallery',galleryMode='atlas',current=0,focused=null;
const reader=new PDFReader($('#pdfReader'));
function artStyle(el,i){el.style.backgroundImage='url("'+projects[i].poster+'")'}
    const renderer=new THREE.WebGLRenderer({antialias:true});
    renderer.setPixelRatio(Math.min(devicePixelRatio,small()?1.5:2));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.NoToneMapping;gallery.prepend(renderer.domElement);
    const scene=new THREE.Scene();scene.background=new THREE.Color(0x26232c);scene.fog=new THREE.Fog(0x26232c,10,46);
    const camera=new THREE.PerspectiveCamera(innerWidth>=innerHeight?56:70,innerWidth/innerHeight,.05,100);
    const R=18,RIN=12.2,H=6.2,PW=1.36,PH=1.36*1.5,PY=1.95,STEP=Math.PI*2/36;
    function gradientTexture(stops,w=4,h=256){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,h);stops.forEach(s=>g.addColorStop(s[0],s[1]));x.fillStyle=g;x.fillRect(0,0,w,h);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
    const outer=new THREE.Mesh(new THREE.CylinderGeometry(R,R,H,160,1,true),new THREE.MeshBasicMaterial({map:gradientTexture([[0,'#1c1a21'],[.2,'#2a2730'],[.6,'#2a2730'],[.86,'#25222b'],[1,'#18161c']]),side:THREE.BackSide}));outer.position.y=H/2;scene.add(outer);
    const inner=new THREE.Mesh(new THREE.CylinderGeometry(RIN,RIN,H,120,1,true),new THREE.MeshBasicMaterial({map:gradientTexture([[0,'#1e1c23'],[.3,'#2e2b35'],[.8,'#2a2730'],[1,'#1a181f']]),side:THREE.FrontSide}));inner.position.y=H/2;scene.add(inner);
    function floorTexture(){const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d'),g=x.createRadialGradient(512,512,512*RIN/R,512,512,512);g.addColorStop(0,'#16141a');g.addColorStop(.55,'#1f1d24');g.addColorStop(1,'#18161c');x.fillStyle=g;x.fillRect(0,0,1024,1024);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t}
    const floor=new THREE.Mesh(new THREE.CircleGeometry(R,160),new THREE.MeshBasicMaterial({map:floorTexture(),side:THREE.DoubleSide}));floor.rotation.x=-Math.PI/2;scene.add(floor);
    const ceiling=new THREE.Mesh(new THREE.CircleGeometry(R,160),new THREE.MeshBasicMaterial({color:0x211e26,side:THREE.BackSide}));ceiling.rotation.x=Math.PI/2;ceiling.position.y=H;scene.add(ceiling);
    scene.add(new THREE.HemisphereLight(0xfffdf6,0xe9cfa6,1.55),new THREE.AmbientLight(0xfff6e6,.55));

    function glowTexture(){const c=document.createElement('canvas');c.width=256;c.height=512;const x=c.getContext('2d');x.save();x.scale(1,1.3);const g=x.createRadialGradient(128,140,0,128,140,128);g.addColorStop(0,'rgba(255,196,120,.95)');g.addColorStop(.32,'rgba(255,196,120,.59)');g.addColorStop(.66,'rgba(255,196,120,.19)');g.addColorStop(1,'rgba(255,196,120,0)');x.fillStyle=g;x.fillRect(0,0,256,394);x.restore();x.globalCompositeOperation='destination-in';const m=x.createLinearGradient(0,0,0,512);m.addColorStop(0,'#fff');m.addColorStop(.4,'#fff');m.addColorStop(.7,'rgba(255,255,255,.16)');m.addColorStop(.9,'rgba(255,255,255,0)');x.fillStyle=m;x.fillRect(0,0,256,512);return new THREE.CanvasTexture(c)}
    function shadowTexture(){const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),g=x.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,'rgba(0,0,0,.55)');g.addColorStop(.3,'rgba(0,0,0,.42)');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,256,256);return new THREE.CanvasTexture(c)}
    const glowMap=glowTexture(),shadowMap=shadowTexture(),printMeshes=[];const posterTextures=[];
    const labelTextures=new Map(),yearTextures=new Map();
    function textTexture(canvas){const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());return texture}
    function labelTexture(p){
      if(labelTextures.has(p.id))return labelTextures.get(p.id);
      const c=document.createElement('canvas');c.width=1024;c.height=240;
      const x=c.getContext('2d');x.fillStyle='#f2ece2';
      x.font='400 76px FangZhengXiaoBiaoSong';x.fillText(p.titleCn,20,90);
      x.font='italic 64px Newsreader, Georgia';x.fillText(p.titleEn,20,190);
      const texture=textTexture(c);labelTextures.set(p.id,texture);return texture;
    }
    function yearTexture(p){
      if(yearTextures.has(p.id))return yearTextures.get(p.id);
      const c=document.createElement('canvas');c.width=512;c.height=200;
      const x=c.getContext('2d');x.fillStyle='#2a2730';x.font='600 160px Oswald, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(String(p.year),256,100);
      const texture=textTexture(c);yearTextures.set(p.id,texture);return texture;
    }
    function frameGroup(angle,radius,outside,index){const p=projects[index],g=new THREE.Group(),pos=new THREE.Vector3(radius*Math.cos(angle),0,radius*Math.sin(angle));g.position.copy(pos);g.lookAt(outside?new THREE.Vector3(0,0,0):pos.clone().multiplyScalar(2));
      const glow=new THREE.Mesh(new THREE.PlaneGeometry(PW*1.75,PH*1.6),new THREE.MeshBasicMaterial({map:glowMap,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:true}));glow.position.set(0,PY+PH*.276,.004);g.add(glow);
      const shadow=new THREE.Mesh(new THREE.PlaneGeometry(PW*1.25,PH*1.18),new THREE.MeshBasicMaterial({map:shadowMap,transparent:true,depthWrite:false}));shadow.position.set(.05,PY-.06,.012);g.add(shadow);
      const frame=new THREE.Mesh(new THREE.BoxGeometry(PW+.09,PH+.09,.07),new THREE.MeshBasicMaterial({color:0xb8893e}));frame.position.set(0,PY,.045);g.add(frame);
      const mesh=new THREE.Mesh(new THREE.PlaneGeometry(PW,PH),new THREE.MeshBasicMaterial({map:posterTextures[index],side:THREE.FrontSide}));mesh.position.set(0,PY,.085);mesh.userData={index,angle,radius,outside,group:g};g.add(mesh);printMeshes.push(mesh);
      const labelHeight=PW*240/1024;
      const label=new THREE.Mesh(new THREE.PlaneGeometry(PW,labelHeight),new THREE.MeshBasicMaterial({map:labelTexture(p),transparent:true,depthWrite:false}));label.position.set(0,PY-PH/2-.12-labelHeight/2,.024);g.add(label);
      const yearWidth=1.25,yearHeight=yearWidth*200/512;
      const year=new THREE.Mesh(new THREE.PlaneGeometry(yearWidth,yearHeight),new THREE.MeshBasicMaterial({map:yearTexture(p),transparent:true,depthWrite:false}));year.position.set(0,PY+PH/2+.12+yearHeight/2,.024);g.add(year);scene.add(g)}
    // Keep the original ring geometry and spacing; chronological cycles follow the walking direction.
    // The two walls face opposite directions. Each ring contains whole chronological cycles.
    const innerCount=3*projects.length;
    function populate(){
      for(let s=0;s<36;s++)frameGroup(-s*STEP,17.96,true,s%projects.length);
      for(let k=0;k<innerCount;k++)frameGroup((k+.5)*Math.PI*2/innerCount,12.24,false,k%projects.length);
    }
    const texturePromise=Promise.all(projects.map(p=>new Promise(resolve=>new THREE.TextureLoader().load(p.poster,t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());posterTextures[p.i]=t;resolve()},undefined,()=>{posterTextures[p.i]=labelTexture(p);resolve()})))).then(async()=>{await Promise.allSettled([document.fonts.load('52px FangZhengXiaoBiaoSong','电影研究'),document.fonts.load('italic 36px Newsreader'),document.fonts.load('32px "DM Mono"'),document.fonts.load('600 160px Oswald')]);populate()});

    let D=.14,pose={th:D,r:15.6,yaw:-.30,y:1.92,pitch:-.12},targetTh=D,glide=null;
    const walkPose=(th=pose.th)=>({th,r:small()?15.4:15.6,yaw:small()?-.42:-.30,y:small()?1.90:1.92,pitch:small()?-.10:-.12});
    function setCamera(p){const tangent=new THREE.Vector3(Math.sin(p.th),0,-Math.cos(p.th)),normal=new THREE.Vector3(Math.cos(p.th),0,Math.sin(p.th)),dir=tangent.multiplyScalar(Math.cos(p.yaw)).add(normal.multiplyScalar(Math.sin(p.yaw)));camera.position.set(p.r*Math.cos(p.th),p.y,p.r*Math.sin(p.th));camera.lookAt(camera.position.clone().add(dir).add(new THREE.Vector3(0,p.pitch,0)))}
    function nearestAngle(a,ref){while(a-ref>Math.PI)a-=Math.PI*2;while(a-ref< -Math.PI)a+=Math.PI*2;return a}
    function startGlide(end,type='walk'){glide={start:{...pose},end,startAt:performance.now(),duration:reduced?0:950,type}}
    function focus(mesh){const d=mesh.userData,a=nearestAngle(d.angle,pose.th),end={th:a,r:d.outside?R-(small()?5.2:4.26):RIN+(small()?5.2:4.26),yaw:d.outside?Math.PI/2:-Math.PI/2,y:PY-(small()?.95:.14),pitch:0};const sliding=focused&&focused.userData.outside===d.outside;openPill.classList.remove('show');focused=mesh;galleryMode='timeline';current=d.index;updateFocusControl();startGlide(end,'focus');if(sliding&&!reduced)glide.duration=440;document.querySelector('#hint1').textContent='SWIPE LEFT OR RIGHT TO EXPLORE';document.querySelector('#hint2').textContent='CLICK THE POSTER TO OPEN THE STUDY'}
    function stepBack(){if(!focused)return;galleryMode='atlas';focused=null;updateFocusControl();openPill.classList.remove('show');targetTh=pose.th+D;startGlide(walkPose(targetTh),'walk');document.querySelector('#hint1').textContent='SCROLL OR DRAG TO MOVE THROUGH TIME';document.querySelector('#hint2').textContent='CLICK A POSTER TO VIEW THE STUDY'}
    const ease4=t=>1-(1-t)**4,ease3=t=>1-(1-t)**3,ease2=t=>1-(1-t)**2;
    function updateGlide(now){if(!glide)return false;const t=glide.duration?Math.min(1,(now-glide.startAt)/glide.duration):1;pose.th=glide.start.th+(glide.end.th-glide.start.th)*ease4(t);pose.yaw=glide.start.yaw+(glide.end.yaw-glide.start.yaw)*ease2(t);['r','y','pitch'].forEach(k=>pose[k]=glide.start[k]+(glide.end[k]-glide.start[k])*ease3(t));if(t===1){const type=glide.type;glide=null;if(type==='walk')targetTh=pose.th}return true}
    function animate(now){requestAnimationFrame(animate);if(!updateGlide(now)&&!focused){const k=reduced?1:1-Math.exp(-Math.min(.05,(now-(animate.last||now))/1000)/.36);pose.th+=(targetTh-pose.th)*k;const w=walkPose(pose.th);pose.r=w.r;pose.yaw=w.yaw;pose.y=w.y;pose.pitch=w.pitch}animate.last=now;setCamera(pose);if(view==='gallery'){renderer.render(scene,camera);if(!focused){const next=((Math.round((D-pose.th)/STEP)%9)+9)%9;if(current!==next){current=next;updateFocusControl()}}}}
    function resize(){renderer.setSize(innerWidth,innerHeight,false);camera.aspect=innerWidth/innerHeight;camera.fov=innerWidth>=innerHeight?56:70;camera.updateProjectionMatrix();}
    addEventListener('resize',resize);resize();requestAnimationFrame(animate);

    const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();let down=null,moved=false;
    function hit(x,y){pointer.x=x/innerWidth*2-1;pointer.y=-(y/innerHeight)*2+1;raycaster.setFromCamera(pointer,camera);return raycaster.intersectObjects(printMeshes,false)[0]?.object||null}
    let wheelAmount=0,lastWheel=0;
    function nearestPoster(index,outside=true){return printMeshes.filter(m=>m.userData.outside===outside&&m.userData.index===index).sort((a,b)=>Math.abs(nearestAngle(a.userData.angle,pose.th)-pose.th)-Math.abs(nearestAngle(b.userData.angle,pose.th)-pose.th))[0]}
    function timelineStep(direction){if(glide)return;const index=(current+direction+projects.length)%projects.length;const mesh=nearestPoster(index,focused?.userData.outside??true)||nearestPoster(index);if(mesh)focus(mesh)}
    gallery.addEventListener('wheel',e=>{e.preventDefault();if(view!=='gallery')return;const delta=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*(e.deltaMode===1?33:1);if(galleryMode==='timeline'){if(glide)return;const now=performance.now();if(now-lastWheel>200)wheelAmount=0;lastWheel=now;wheelAmount+=delta;if(Math.abs(wheelAmount)>45){timelineStep(Math.sign(wheelAmount));wheelAmount=0}return}targetTh-=delta*.0016},{passive:false});
    gallery.addEventListener('pointerdown',e=>{if(view!=='gallery'||e.button>0)return;down={x:e.clientX,y:e.clientY,th:targetTh,timeline:galleryMode==='timeline'};moved=false;gallery.setPointerCapture(e.pointerId);gallery.classList.add('dragging')});
    gallery.addEventListener('pointermove',e=>{const h=focused&&!down?hit(e.clientX,e.clientY):null;if(focused&&h===focused){openPill.classList.add('show');openPill.style.left=e.clientX+'px';openPill.style.top=e.clientY+'px'}else openPill.classList.remove('show');if(!down)return;const dx=e.clientX-down.x,dy=e.clientY-down.y;if(Math.hypot(dx,dy)>6)moved=true;if(moved&&down.timeline&&!glide&&focused&&!reduced){
      const step=focused.userData.outside?-STEP:2*Math.PI/innerCount;
      const progress=Math.max(-1,Math.min(1,dx/Math.min(innerWidth*.65,innerHeight*.72)));
      pose.th=nearestAngle(focused.userData.angle,pose.th)+step*progress;
    }
    if(moved&&!down.timeline)targetTh=down.th+(Math.abs(dx)>Math.abs(dy)?dx:dy)*(small()?.0042:.0022)});
    gallery.addEventListener('pointerup',e=>{gallery.classList.remove('dragging');if(!down)return;const gesture=down;down=null;if(moved){const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y;if(gesture.timeline&&Math.abs(dx)>30&&Math.abs(dx)>Math.abs(dy))timelineStep(Math.sign(dx));else if(gesture.timeline&&focused&&!glide)focus(focused);return}if(glide)return;const h=hit(e.clientX,e.clientY);if(h){if(focused===h)openStudy(h.userData.index,h);else focus(h)}});
    gallery.addEventListener('pointercancel',()=>{if(down?.timeline&&focused&&!glide)focus(focused);down=null;gallery.classList.remove('dragging')});
    function snap(d){if(galleryMode==='timeline'){timelineStep(d);return}targetTh=(Math.round((targetTh-D)/STEP)-d)*STEP+D}

    function fly(from,to,index){if(reduced)return;const f=document.createElement('div');f.className='flyer art';document.body.appendChild(f);Object.assign(f.style,{left:from.left+'px',top:from.top+'px',width:from.width+'px',height:from.height+'px'});artStyle(f,index);const sx=to.width/from.width,sy=to.height/from.height,tx=to.left-from.left,ty=to.top-from.top;const anim=f.animate([{transform:'translate(0,0) scale(1,1)'},{transform:`translate(${tx}px,${ty}px) scale(${sx},${sy})`}],{duration:300,easing:'cubic-bezier(.25,.75,.25,1)',fill:'forwards'});anim.onfinish=()=>f.remove()}
    function projectedRect(mesh){if(!mesh)return{left:innerWidth*.45,top:innerHeight*.28,width:innerWidth*.12,height:innerHeight*.42};mesh.updateWorldMatrix(true,false);const pts=[[-PW/2,-PH/2],[PW/2,-PH/2],[PW/2,PH/2],[-PW/2,PH/2]].map(([x,y])=>mesh.localToWorld(new THREE.Vector3(x,y,0)).project(camera)),xs=pts.map(p=>(p.x+1)*innerWidth/2),ys=pts.map(p=>(1-p.y)*innerHeight/2);return{left:Math.min(...xs),top:Math.min(...ys),width:Math.max(...xs)-Math.min(...xs),height:Math.max(...ys)-Math.min(...ys)}}
function updateFocusControl(){
  $('#openStudyButton').hidden=!focused;
  gallery.dataset.mode=galleryMode;gallery.dataset.project=projects[current].id;
  document.querySelectorAll('.navlinks button').forEach(b=>b.setAttribute('aria-current',view==='gallery'?(b.hasAttribute(galleryMode==='timeline'?'data-timeline':'data-gallery')?'page':'false'):(view==='list'&&b.hasAttribute('data-list'))||(view==='about'&&b.id==='aboutNav')?'page':'false'));
  document.querySelectorAll('.toggle button').forEach(b=>b.classList.toggle('active',view==='gallery'&&galleryMode==='atlas'&&b.hasAttribute('data-gallery')));
}
function showView(name){if(view==='study'&&name!=='study')reader.close();view=name;gui.classList.toggle('hidden',name!=='gallery');gui.inert=name!=='gallery';nav.classList.toggle('solid',name!=='gallery');openPill.classList.remove('show');for(const id of ['study','list','about']){const el=$('#'+id);el.classList.toggle('open',name===id);el.inert=name!==id;el.setAttribute('aria-hidden',String(name!==id))}updateFocusControl()}
const escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cardHTML=p=>`<button class="card" data-open="${p.i}" aria-label="打开 ${p.titleCn} 的研究"><img src="${p.poster}" alt="${p.titleCn}电影海报" loading="lazy"><span class="year">${p.year}</span><strong>${p.titleCn}</strong><span class="english">${p.titleEn}</span><span class="student">研究者 / ${p.student}</span></button>`;
function bindCards(root){root.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openStudy(+b.dataset.open,null,b.querySelector('img')))}
function openStudy(index,mesh=null,source=null){const from=source?.getBoundingClientRect()||projectedRect(mesh||focused);current=index;const p=projects[index];details.innerHTML=`<span class="year">${p.year}</span><h2>${p.titleCn} <span class="english">${p.titleEn}</span></h2><div class="metadata"><span>研究者 / ${p.student}</span><span>时段 / ${p.period}</span></div>${p.robotNames.length?'<p>'+p.robotNames.map(escapeHTML).join(' · ')+'</p>':''}${p.keywords.length?'<p>'+p.keywords.map(escapeHTML).join(' / ')+'</p>':''}${p.summary?'<p>'+escapeHTML(p.summary)+'</p>':''}`;artStyle(heroArt,index);heroArt.setAttribute('aria-label',p.titleCn+'电影海报');$('#relatedRow').innerHTML=projects.slice(Math.max(0,index-1),Math.min(projects.length,index+2)).map(cardHTML).join('');bindCards($('#relatedRow'));document.querySelectorAll('[data-adjacent]').forEach(b=>b.disabled=index+(+b.dataset.adjacent)<0||index+(+b.dataset.adjacent)>=projects.length);showView('study');details.tabIndex=-1;details.focus({preventScroll:true});study.scrollTop=0;requestAnimationFrame(()=>{study.scrollTop=0;fly(from,heroArt.getBoundingClientRect(),index)});reader.open(p);}
let filter='全部';
function renderIndex(){ $('#filters').innerHTML=['全部',...periods].map(p=>`<button aria-pressed="${p===filter}" class="${p===filter?'active':''}" data-filter="${p}">${p}</button>`).join('');$('#filters').querySelectorAll('button').forEach(b=>b.onclick=()=>{filter=b.dataset.filter;renderIndex();$('#filters').querySelector(`[data-filter="${filter}"]`).focus()});$('#listGrid').innerHTML=`<div class="cards index-cards">${projects.filter(p=>filter==='全部'||p.period===filter).map(cardHTML).join('')}</div>`;bindCards($('#listGrid'))}
function returnGallery(){showView('gallery');stepBack()}
function openTimeline(){showView('gallery');const candidate=nearestPoster(current,focused?.userData.outside??true);if(candidate)focus(candidate);else texturePromise.then(()=>{if(view==='gallery')openTimeline()})}
document.querySelectorAll('[data-timeline]').forEach(b=>b.onclick=openTimeline);
document.querySelectorAll('[data-gallery]').forEach(b=>b.onclick=returnGallery);document.querySelectorAll('[data-list]').forEach(b=>b.onclick=()=>{renderIndex();showView('list')});document.querySelectorAll('[data-adjacent]').forEach(b=>b.onclick=()=>openStudy(current+(+b.dataset.adjacent)));$('#aboutNav').onclick=()=>showView('about');$('#openStudyButton').onclick=()=>openStudy(current,focused);
addEventListener('keydown',e=>{if(document.querySelector('dialog[open]'))return;if(e.key==='Escape'){if(view==='study')openTimeline();else if(view!=='gallery')returnGallery();else stepBack()}if(view==='gallery'&&!e.target.closest('input,textarea')){if(['ArrowRight','ArrowDown','ArrowLeft','ArrowUp'].includes(e.key)){e.preventDefault();snap(['ArrowRight','ArrowDown'].includes(e.key)?1:-1)}if(e.key==='Enter'&&focused&&!e.target.closest('button,a'))openStudy(focused.userData.index,focused)}});
Promise.race([Promise.all([texturePromise,document.fonts.ready]),new Promise(r=>setTimeout(r,4000))]).then(()=>{document.body.classList.add('entered');if(view!=='gallery'||focused)return;const end=walkPose(D),start={...end,th:end.th+.16,r:end.r-.35};pose=start;targetTh=D;glide={start,end,startAt:performance.now(),duration:reduced?0:1400,type:'intro'}});
updateFocusControl();
