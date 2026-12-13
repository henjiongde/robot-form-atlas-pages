// PDF.js is imported only when a study is opened. Render only nearby pages.
const PDF_BASE=new URL('./vendor/pdfjs/',import.meta.url).href;
let library;
export class PDFReader {
  constructor(root){
    this.root=root;this.scroll=root.querySelector('.pdf-scroll');this.pages=root.querySelector('.pdf-pages');this.status=root.querySelector('.pdf-status');this.output=root.querySelector('output');this.version=0;this.tasks=new Map();this.memory=new Map();this.page=1;
    root.querySelectorAll('[data-pdf]').forEach(b=>b.onclick=()=>this.action(b.dataset.pdf));
    this.scroll.addEventListener('scroll',()=>{if(!this.doc)return;let best=Infinity;this.pages.querySelectorAll('.pdf-page').forEach(el=>{const d=Math.abs(el.offsetTop-this.scroll.scrollTop);if(d<best){best=d;this.page=+el.dataset.page}});this.remember();this.update()},{passive:true});
    let timer;new ResizeObserver(()=>{clearTimeout(timer);timer=setTimeout(()=>{if(this.doc)this.layout()},180)}).observe(this.scroll);
    this.update();
  }
  remember(){if(!this.project)return;this.memory.set(this.project.id,this.page);try{sessionStorage.setItem('pdf:'+this.project.id,String(this.page))}catch{}}
  update(){this.output.textContent=`${this.doc?this.page:0} / ${this.doc?.numPages||0}`}
  close(){this.remember();this.version++;this.layoutVersion=(this.layoutVersion||0)+1;this.observer?.disconnect();for(const t of this.tasks.values())t.cancel();this.tasks.clear();this.pages.querySelectorAll('canvas').forEach(c=>{c.width=0;c.height=0});this.pages.replaceChildren();const loading=this.loading;this.loading=null;this.doc=null;if(loading)loading.destroy().catch(()=>{});this.status.textContent='';this.update()}
  async open(project){
    this.close();this.project=project;const version=this.version;try{this.page=+(sessionStorage.getItem('pdf:'+project.id)||this.memory.get(project.id)||1)}catch{this.page=this.memory.get(project.id)||1}this.status.textContent='正在加载研究文件…';
    try{
      library ||= import(PDF_BASE+'build/pdf.min.mjs').catch(e=>{library=null;throw e});const pdfjs=await library;if(version!==this.version)return;
      pdfjs.GlobalWorkerOptions.workerSrc=PDF_BASE+'build/pdf.worker.min.mjs';
      this.loading=pdfjs.getDocument({url:project.pdf,disableRange:true,cMapUrl:PDF_BASE+'cmaps/',cMapPacked:true,standardFontDataUrl:PDF_BASE+'standard_fonts/'});
      const doc=await this.loading.promise;if(version!==this.version)return;this.doc=doc;this.page=Math.min(doc.numPages,Math.max(1,this.page));this.status.textContent='';await this.layout();
    }catch(error){if(version!==this.version)return;this.status.textContent=error.name==='MissingPDFException'||error.name==='UnexpectedResponseException'?'研究文件暂未上传':'研究文件暂未上传，或暂时无法加载。请稍后重试。';this.update()}
  }
  async layout(){
    if(!this.doc)return;const doc=this.doc,version=this.version,layoutVersion=++this.layoutVersion,pageToRestore=this.page;this.observer?.disconnect();for(const t of this.tasks.values())t.cancel();this.tasks.clear();this.pages.querySelectorAll('canvas').forEach(c=>{c.width=0;c.height=0});this.pages.replaceChildren();
    try{
      const sizes=await Promise.all(Array.from({length:doc.numPages},(_,i)=>doc.getPage(i+1).then(p=>p.getViewport({scale:1}))));if(version!==this.version||layoutVersion!==this.layoutVersion)return;
      const fragment=document.createDocumentFragment();for(let n=1;n<=doc.numPages;n++){const el=document.createElement('div');el.className='pdf-page';el.dataset.page=n;const size=sizes[n-1],scale=Math.max(.15,(this.scroll.clientWidth-34)/size.width);el.dataset.scale=scale;el.style.width=size.width*scale+'px';el.style.height=size.height*scale+'px';el.innerHTML='<span class="loading-page">正在加载第 '+n+' 页…</span>';fragment.append(el)}this.pages.append(fragment);
      this.observer=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.isIntersecting)this.render(entry.target,version,layoutVersion);else if(entry.target.dataset.rendered==='true'){const c=entry.target.querySelector('canvas');if(c){c.width=0;c.height=0;c.remove()}delete entry.target.dataset.rendered}}},{root:this.scroll,rootMargin:'500px'});this.pages.querySelectorAll('.pdf-page').forEach(el=>this.observer.observe(el));this.goto(pageToRestore);this.update();
    }catch{if(version===this.version)this.status.textContent='页面暂时无法显示，请重新打开研究。'}
  }
  async render(el,version,layoutVersion){
    const n=+el.dataset.page;if(this.tasks.has(n)||el.dataset.rendered)return;el.dataset.rendered='pending';
    try{const p=await this.doc.getPage(n);if(version!==this.version||layoutVersion!==this.layoutVersion)return;const viewport=p.getViewport({scale:+el.dataset.scale}),dpr=Math.min(devicePixelRatio,1.5),canvas=document.createElement('canvas');canvas.setAttribute('aria-label','PDF 第 '+n+' 页');canvas.setAttribute('role','img');canvas.width=Math.floor(viewport.width*dpr);canvas.height=Math.floor(viewport.height*dpr);canvas.style.width=viewport.width+'px';canvas.style.height=viewport.height+'px';el.style.width=viewport.width+'px';el.style.height=viewport.height+'px';el.append(canvas);const task=p.render({canvasContext:canvas.getContext('2d'),viewport,transform:[dpr,0,0,dpr,0,0]});this.tasks.set(n,task);await task.promise;if(version!==this.version||layoutVersion!==this.layoutVersion)return;this.tasks.delete(n);el.querySelector('.loading-page')?.remove();el.dataset.rendered='true';
    }catch(e){if(version!==this.version||layoutVersion!==this.layoutVersion)return;this.tasks.delete(n);delete el.dataset.rendered;if(e.name!=='RenderingCancelledException')el.textContent='此页暂时无法显示';}
  }
  goto(page){const el=this.pages.querySelector(`[data-page="${page}"]`);if(el){this.scroll.scrollTop=el.offsetTop-16;this.page=page;this.remember();this.update()}}
  async action(name){if(name!=='full')return;try{if(document.fullscreenElement)await document.exitFullscreen();else await this.root.requestFullscreen()}catch{this.status.textContent='此浏览器暂不支持全屏阅读。'}}
}
