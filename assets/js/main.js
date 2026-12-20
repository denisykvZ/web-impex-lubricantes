(()=>{
'use strict';
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s));
// Local-file previews need an embedded mask because browsers restrict file mask URLs.
if(location.protocol==='file:'){
  const pipeMask=document.createElement('link');
  pipeMask.rel='stylesheet';pipeMask.href='assets/css/pipe-mask.css';document.head.append(pipeMask);
}
const motion=matchMedia('(prefers-reduced-motion:reduce)');
let reduce=false;
const clamp01=n=>Math.min(1,Math.max(0,n)),clamp=n=>Math.min(100,Math.max(0,n));
const ba=$('#ba'),media=$('.ba-media'),handle=$('.ba-handle'),lead=$('.hero-lead'),cta=$('.hero-cta'),chipBefore=$('.chip-before'),chipAfter=$('.chip-after');
let target=96,cur=96,dragging=false,raf=null,sweep=null,activePointer=null,autoSweeping=false;
// One writer for the split; both registered images remain mounted throughout.
function paint(){
  ba.style.setProperty('--split',cur.toFixed(2)+'%');
  handle.setAttribute('aria-valuenow',Math.round(cur));
  handle.setAttribute('aria-valuetext',Math.round(cur)+'% de superficie sin protección visible');
  const mr=media.getBoundingClientRect(),hr=handle.getBoundingClientRect(),x=mr.left+mr.width*cur/100,hy=hr.top+hr.height/2;
  let overCopy=false;
  [lead,cta].forEach(el=>{const r=el.getBoundingClientRect();if(x<r.right+40&&hy+44>r.top&&hy-44<r.bottom)overCopy=true});
  chipBefore.style.opacity=cur<12?'0':'1';
  chipAfter.style.opacity=cur>88||overCopy?'0':'1';
  handle.style.background=overCopy?'var(--blue-deep)':'var(--white)';
  handle.style.boxShadow=overCopy?'0 8px 24px rgba(4,9,64,.45), inset 0 0 0 1px rgba(255,255,255,.35)':'0 8px 24px rgba(4,9,64,.38)';
}
function tick(){
  cur+=(target-cur)*(reduce?1:(dragging?.34:.14));
  if(Math.abs(target-cur)<.05){cur=target;paint();raf=null;autoSweeping=false;return}
  paint();raf=requestAnimationFrame(tick);
}
function schedule(){if(raf===null)raf=requestAnimationFrame(tick)}
function cancelSweep(){clearTimeout(sweep);sweep=null;target=cur;autoSweeping=false}
function pct(e){const r=media.getBoundingClientRect();return clamp((e.clientX-r.left)/r.width*100)}
media.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse'&&e.button!==0)return;
  const r=media.getBoundingClientRect(),divider=r.left+r.width*cur/100;
  if(e.pointerType!=='mouse'&&Math.abs(e.clientX-divider)>44&&!handle.contains(e.target))return;
  cancelSweep();dragging=true;activePointer=e.pointerId;
  try{media.setPointerCapture(e.pointerId)}catch{}
  target=pct(e);schedule();
});
media.addEventListener('pointermove',e=>{if(dragging&&e.pointerId===activePointer){e.preventDefault();target=pct(e);schedule()}},{passive:false});
function endDrag(e){if(e.pointerId===activePointer){dragging=false;activePointer=null}}
['pointerup','pointercancel','lostpointercapture'].forEach(type=>media.addEventListener(type,endDrag));
handle.addEventListener('keydown',e=>{
  const step=e.shiftKey?10:2;
  const keys={ArrowLeft:-step,ArrowRight:step,PageUp:20,PageDown:-20};
  if(!(e.key in keys)&&e.key!=='Home'&&e.key!=='End')return;
  const previous=autoSweeping?cur:target;cancelSweep();
  target=e.key==='Home'?0:e.key==='End'?100:clamp(previous+keys[e.key]);
  e.preventDefault();schedule();
});
if(reduce)cur=target=50;
else sweep=setTimeout(()=>{sweep=null;autoSweeping=true;target=50;schedule()},900);
paint();

const nav=$('.nav-pills'),navSlot=$('.nav-slot'),panel=$('.menu-panel'),burger=$('.burger');
const header=$('.header');
let headerFrame=0;
function updateHeaderTone(){
  headerFrame=0;
  header.classList.toggle('on-light',$('#home').getBoundingClientRect().bottom<=header.offsetHeight/2);
}
addEventListener('scroll',()=>{if(!headerFrame)headerFrame=requestAnimationFrame(updateHeaderTone)},{passive:true});
addEventListener('resize',updateHeaderTone);
updateHeaderTone();
let menuOpen=false;
const mobileNavigation=matchMedia('(max-width:1023px)');
let lockedScrollY=null;
function setScrollLocked(locked){
  if(locked&&lockedScrollY===null){
    lockedScrollY=scrollY;
    document.body.style.position='fixed';
    document.body.style.top=-lockedScrollY+'px';
    document.body.style.width='100%';
    document.body.style.overflow='hidden';
  }else if(!locked&&lockedScrollY!==null){
    const top=lockedScrollY;lockedScrollY=null;
    ['position','top','width','overflow'].forEach(property=>document.body.style.removeProperty(property));
    window.scrollTo({top,behavior:'instant'});
  }
}
function setBackgroundInert(inert){
  $('main').inert=inert;
  $('.footer').inert=inert;
}
function setMenu(open,returnFocus=false){
  menuOpen=open&&mobileNavigation.matches;
  (menuOpen?panel:navSlot).append(nav);
  panel.classList.toggle('open',menuOpen);
  burger.setAttribute('aria-expanded',String(menuOpen));
  burger.setAttribute('aria-label',menuOpen?'Cerrar menú':'Abrir menú');
  setScrollLocked(menuOpen);
  setBackgroundInert(menuOpen);
  if(menuOpen)requestAnimationFrame(()=>nav.querySelector('a').focus({preventScroll:true}));
  if(returnFocus)burger.focus();
}
burger.addEventListener('click',()=>setMenu(!menuOpen));
const navLinks=Array.from(nav.querySelectorAll('a'));
const navSections=navLinks.map(link=>document.getElementById(link.hash.slice(1))).filter(Boolean).sort((a,b)=>a.offsetTop-b.offsetTop);
function markSection(id){navLinks.forEach(link=>{const active=link.hash==='#'+id;link.classList.toggle('active',active);if(active)link.setAttribute('aria-current','location');else link.removeAttribute('aria-current')})}
let navFrame=0;
function updateActiveSection(){
  navFrame=0;
  const line=header.offsetHeight+Math.min(160,innerHeight*.2);
  let current=navSections[0];
  navSections.forEach(section=>{if(section.getBoundingClientRect().top<=line)current=section});
  if(current)markSection(current.id);
}
addEventListener('scroll',()=>{if(!navFrame)navFrame=requestAnimationFrame(updateActiveSection)},{passive:true});
addEventListener('resize',updateActiveSection);
document.addEventListener('click',e=>{
  const link=e.target.closest('a[href^="#"]');
  if(!link||e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  const section=document.getElementById(link.hash.slice(1));
  if(!section)return;
  e.preventDefault();
  if(menuOpen){
    setMenu(false);
    section.setAttribute('tabindex','-1');
    section.focus({preventScroll:true});
  }
  const top=Math.max(0,section.getBoundingClientRect().top+scrollY-(section.id==='home'?0:header.offsetHeight+16));
  if(location.hash!==link.hash)history.pushState(null,'',link.hash);
  markSection(section.id);
  window.scrollTo({top,behavior:reduce?'instant':'smooth'});
});
updateActiveSection();
document.addEventListener('keydown',e=>{
  if(!menuOpen)return;
  if(e.key==='Escape')setMenu(false,true);
  if(e.key==='Tab'){
    const items=[...navLinks,burger],i=items.indexOf(document.activeElement);
    e.preventDefault();items[(i+(e.shiftKey?-1:1)+items.length)%items.length].focus();
  }
});
document.addEventListener('pointerdown',e=>{if(menuOpen&&!panel.contains(e.target)&&!burger.contains(e.target))setMenu(false)});

const rail=$('#team-rail'),wordmark=$('.wordmark');
function fitWordmark(){
  if(wordmark.querySelector("img"))return;
  wordmark.style.fontSize='min(calc((100vw - 2 * var(--pad)) / 10.6), 150px)';
  const range=document.createRange();range.selectNodeContents(wordmark);
  const textWidth=range.getBoundingClientRect().width,box=wordmark.clientWidth;
  if(textWidth>box)wordmark.style.fontSize=(parseFloat(getComputedStyle(wordmark).fontSize)*box/textWidth)+'px';
}
function responsive(){
  if(!mobileNavigation.matches&&menuOpen)setMenu(false);
  fitWordmark();paint();
}
responsive();
const railSection=$('#team'),prev=$('.rail-prev'),next=$('.rail-next');
let railTimer=null,railTarget=null,railSettle=null,railHovered=false,railVisible=false,railDragging=false;
function railStops(){
  const max=Math.max(0,rail.scrollWidth-rail.clientWidth),first=rail.firstElementChild.getBoundingClientRect().left;
  const stops=Array.from(rail.children,card=>Math.min(max,Math.max(0,card.getBoundingClientRect().left-first)));
  return [...new Set(stops.map(x=>Math.round(x)))];
}
function nearestStop(stops,left){return stops.reduce((best,x,i)=>Math.abs(x-left)<Math.abs(stops[best]-left)?i:best,0)}
function railControls(){const max=rail.scrollWidth-rail.clientWidth,left=railTarget??rail.scrollLeft;prev.disabled=left<=2;next.disabled=left>=max-2}
function railGo(left,instant=false){railTarget=left;rail.scrollTo({left,behavior:reduce||instant?'instant':'smooth'});railControls()}
function railScroll(direction){const stops=railStops(),index=nearestStop(stops,railTarget??rail.scrollLeft);railGo(stops[Math.max(0,Math.min(stops.length-1,index+direction))]);railAutoplay(true)}
prev.addEventListener('click',()=>railScroll(-1));next.addEventListener('click',()=>railScroll(1));
rail.addEventListener('keydown',e=>{if(e.target===rail&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();railScroll(e.key==='ArrowLeft'?-1:1)}});
function railCanPlay(){return !reduce&&!matchMedia('(pointer:coarse)').matches&&!document.hidden&&railVisible&&!railHovered&&!railDragging&&!railSection.contains(document.activeElement)}
function railAdvance(){if(!railCanPlay())return;const stops=railStops(),index=nearestStop(stops,rail.scrollLeft);railGo(index===stops.length-1?0:stops[index+1],index===stops.length-1)}
function railAutoplay(on){clearTimeout(railTimer);railTimer=null;if(on&&railCanPlay())railTimer=setTimeout(()=>{railAdvance();railAutoplay(true)},5000)}
railSection.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){railHovered=true;railAutoplay(false)}});
railSection.addEventListener('pointerleave',()=>{railHovered=false;railAutoplay(true)});
railSection.addEventListener('focusin',()=>railAutoplay(false));
railSection.addEventListener('focusout',()=>requestAnimationFrame(()=>railAutoplay(true)));
rail.addEventListener('pointerdown',()=>{railDragging=true;railTarget=null;railAutoplay(false)});
addEventListener('pointerup',()=>{if(railDragging){railDragging=false;railAutoplay(true)}});
addEventListener('pointercancel',()=>{railDragging=false;railAutoplay(true)});
rail.addEventListener('wheel',()=>{railTarget=null;railAutoplay(true)},{passive:true});
function railSettled(){clearTimeout(railSettle);railTarget=null;railControls()}
rail.addEventListener('scroll',()=>{clearTimeout(railSettle);railSettle=setTimeout(railSettled,180);if(railTarget===null)railControls()},{passive:true});
rail.addEventListener('scrollend',railSettled);
new ResizeObserver(()=>{railTarget=null;railControls();railAutoplay(true)}).observe(rail);
new IntersectionObserver(entries=>{railVisible=entries[0].isIntersecting;railAutoplay(true)},{threshold:.15}).observe(rail);
document.addEventListener('visibilitychange',()=>railAutoplay(true));
railControls();

const statement=$('.statement'),words=$$('.statement span'),aboutImage=$('.about-photo-inner');
function progress(el){const r=el.getBoundingClientRect();return clamp01((innerHeight*.9-r.top)/(innerHeight*.45+r.height*.5))}
function fillWords(p){const head=p*words.length;words.forEach((word,i)=>{const local=clamp01(head-i);word.style.color='color-mix(in oklab, var(--ink) '+local*100+'%, var(--muted))'})}
let ticking=false;
function scrollPass(){ticking=false;if(reduce){fillWords(1);aboutImage.style.transform='';return}fillWords(progress(statement));aboutImage.style.transform='scale('+(1+progress($('.about-photo'))*.05)+')'}
function queueScroll(){if(!ticking){ticking=true;requestAnimationFrame(scrollPass)}}
if(!reduce)addEventListener('scroll',queueScroll,{passive:true});
scrollPass();
addEventListener('resize',()=>{responsive();queueScroll()},{passive:true});
document.fonts.ready.then(()=>{fitWordmark();paint()});

const lines=$$('.section-title>span'),staggerBlocks=$$('[data-stagger]');
function showLine(line){line.style.transform='translateY(0)'}
function showBlock(block){Array.from(block.children).forEach(el=>{el.style.opacity='1';el.style.transform='translateY(0)'})}
let lineObserver=null,staggerObserver=null,counterObserver=null;
if(!reduce&&'IntersectionObserver'in window){
  lineObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){showLine(entry.target);lineObserver.unobserve(entry.target)}}),{threshold:.2});
  lines.forEach(line=>lineObserver.observe(line));
  setTimeout(()=>lines.forEach(showLine),1600);
  staggerObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){showBlock(entry.target);staggerObserver.unobserve(entry.target)}}),{threshold:.15});
  staggerBlocks.forEach(block=>{Array.from(block.children).forEach((el,i)=>{el.style.opacity='0';el.style.transform='translateY(20px)';el.style.transition='opacity 620ms var(--ease-quint) '+i*80+'ms, transform 620ms var(--ease-quint) '+i*80+'ms'});staggerObserver.observe(block)});
}else{lines.forEach(showLine);staggerBlocks.forEach(showBlock)}
const counters=$$('[data-count]');
function formatCount(el,n){return Math.round(n).toLocaleString('en-US').padStart(Number(el.dataset.pad)||0,'0')+(el.dataset.suffix||'')}
function finishCount(el){el.textContent=formatCount(el,Number(el.dataset.count))}
function countUp(el){
  const total=Number(el.dataset.count),start=performance.now();
  function frame(now){if(reduce){finishCount(el);return}const p=clamp01((now-start)/1200);el.textContent=formatCount(el,total*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(frame)}
  requestAnimationFrame(frame);
}
if(!reduce&&'IntersectionObserver'in window){counterObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){countUp(entry.target);counterObserver.unobserve(entry.target)}}),{threshold:.4});counters.forEach(el=>counterObserver.observe(el))}else counters.forEach(finishCount);
motion.addEventListener('change',e=>{
  // Animaciones habilitadas según el diseño de la web
});
$$('.portrait img').forEach(img=>{const fallback=()=>{img.style.display='none'};img.addEventListener('error',fallback);if(img.complete&&!img.naturalWidth)fallback()});

const formStatus=$('.form-status');
const bookingForm = $('.booking-form');
if (bookingForm) {
  bookingForm.addEventListener('submit', async e => {
    e.preventDefault();
    if(!bookingForm.reportValidity()) return;
    
    const name = ($('#name')?.value || '').trim();
    const email = ($('#email')?.value || '').trim();
    const company = ($('#company')?.value || '').trim();
    const message = ($('#message')?.value || '').trim();
    
    if(!name || !email || !message){
      formStatus.style.color = '#FF4D4D';
      formStatus.textContent = 'Por favor, completa los campos obligatorios (*).';
      return;
    }
    
    const submitButton=$('#btn-submit-contact');
    submitButton.disabled=true;
    formStatus.style.color = 'var(--accent)';
    formStatus.textContent = 'Enviando tu consulta...';
    
    const formData = new FormData(bookingForm);
    formData.set('_subject', `Consulta Web IMPEX · ${name} (${company || 'Contacto Web'})`);
    
    try {
      const resp = await fetch('https://formsubmit.co/ajax/info@impexlubricantes.es', {
        method: 'POST',
        headers: { 'Accept': 'application/json' },
        body: formData
      });
      const data = await resp.json();
      if (!resp.ok || String(data.success) !== 'true') throw new Error(data.message || 'Envío rechazado');

      formStatus.style.color = '#64FFDA';
      formStatus.textContent = '✓ ¡Mensaje enviado con éxito! Nos pondremos en contacto contigo a la mayor brevedad.';
      bookingForm.reset();
    } catch (err) {
      // El texto del usuario se conserva para que pueda reintentarlo
      console.error('Error al enviar el formulario:', err);
      formStatus.style.color = '#FF8A80';
      formStatus.innerHTML = 'No se ha podido enviar tu consulta. Inténtalo de nuevo, escribe a <a href="mailto:info@impexlubricantes.es" style="color:inherit;text-decoration:underline">info@impexlubricantes.es</a> o llama al <a href="tel:+34643355127" style="color:inherit;text-decoration:underline">643 35 51 27</a>.';
    } finally {
      submitButton.disabled=false;
    }
  });
}

// Botón Atención Técnica: resalta el formulario con borde amarillo momentáneo y enfoca el campo de consulta
const btnAtencionTecnica = $('#btn-atencion-tecnica');
const contactFormPanel = $('.contact-form-panel');
const messageField = $('#message');

if (btnAtencionTecnica && contactFormPanel) {
  btnAtencionTecnica.addEventListener('click', () => {
    contactFormPanel.classList.remove('highlight-yellow');
    void contactFormPanel.offsetWidth; // Forzar reflow para reiniciar animación
    contactFormPanel.classList.add('highlight-yellow');

    // Desplazamiento suave en móviles o pantallas medianas
    contactFormPanel.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

    // Enfocar y preparar el campo de consulta técnica
    if (messageField) {
      if (!messageField.value.trim()) {
        messageField.value = 'Hola, deseo solicitar atención técnica sobre un producto (aplicación, muestras o ficha técnica): ';
      }
      messageField.focus();
      const textLen = messageField.value.length;
      messageField.setSelectionRange(textLen, textLen);
    }

    setTimeout(() => {
      contactFormPanel.classList.remove('highlight-yellow');
    }, 2400);
  });
}

// Consulta por producto: deja escrito el producto sin pisar un mensaje del usuario
const productos={'wd-pro-4':'WD-PRO-4','aceites-base':'aceites base SN-180 / SN-350','azufre':'azufre técnico granulado'};
const asuntos={
  'presupuesto':p=>'Hola, deseo un presupuesto de '+p+'. Cantidad y destino: ',
  'muestra':p=>'Hola, deseo solicitar una muestra de '+p+'. Uso previsto: ',
  'hoja-seguridad':p=>'Hola, deseo recibir la hoja de seguridad de '+p+'. ',
  'distribuidores':p=>'Hola, me interesa distribuir '+p+'. Zona y tipo de empresa: ',
  'asesoramiento':p=>'Hola, necesito asesoramiento técnico sobre '+p+': '
};
let consultaEscrita='';
function prepararConsulta(producto,asunto='presupuesto'){
  if(!messageField||!Object.hasOwn(productos,producto)||!Object.hasOwn(asuntos,asunto))return;
  const actual=messageField.value.trim();
  if(actual&&actual!==consultaEscrita.trim())return;
  consultaEscrita=messageField.value=asuntos[asunto](productos[producto]);
}
$$('[data-consulta]').forEach(link=>link.addEventListener('click',()=>prepararConsulta(link.dataset.consulta,link.dataset.asunto)));
prepararConsulta(new URLSearchParams(location.search).get('consulta'));

// Carrusel de productos: pestañas, flechas y deslizamiento táctil
const track=$('#product-track');
if(track){
  const slides=Array.from(track.children),tabs=$$('.product-tab'),prevProduct=$('.product-prev'),nextProduct=$('.product-next');
  let currentSlide=0,slideSettle=null;
  const slideLeft=i=>slides[i].offsetLeft-slides[0].offsetLeft;
  function markSlide(i){
    currentSlide=i;
    tabs.forEach((tab,n)=>tab.setAttribute('aria-pressed',String(n===i)));
    slides.forEach((slide,n)=>{slide.inert=n!==i});
    prevProduct.disabled=i===0;nextProduct.disabled=i===slides.length-1;
  }
  function goSlide(i,instant=false){
    i=Math.max(0,Math.min(slides.length-1,i));
    markSlide(i);
    track.scrollTo({left:slideLeft(i),behavior:instant||reduce?'instant':'smooth'});
  }
  $$('[data-slide]').forEach(el=>el.addEventListener('click',()=>{setRotation(false);goSlide(slides.findIndex(s=>s.id==='detalle-'+el.dataset.slide),!el.matches('.product-tab'))}));
  prevProduct.addEventListener('click',()=>{setRotation(false);goSlide(currentSlide-1)});
  nextProduct.addEventListener('click',()=>{setRotation(false);goSlide(currentSlide+1)});
  track.addEventListener('scroll',()=>{
    clearTimeout(slideSettle);
    slideSettle=setTimeout(()=>{
      const i=slides.reduce((best,_,n)=>Math.abs(slideLeft(n)-track.scrollLeft)<Math.abs(slideLeft(best)-track.scrollLeft)?n:best,0);
      if(i!==currentSlide){setRotation(false);markSlide(i)}
    },120);
  },{passive:true});
  // Rotación automática: espera si se está leyendo y se detiene cuando el usuario elige producto
  const ROTATION_MS=8000,toggleRotation=$('.product-toggle'),detail=$('#treatments');
  let rotating=!motion.matches,rotationTimer=null,detailVisible=false,detailHovered=false;
  function canRotate(){
    return rotating&&detailVisible&&!detailHovered&&!document.hidden&&!$('main').inert&&!track.querySelector(':focus-visible');
  }
  function queueRotation(){
    clearTimeout(rotationTimer);
    if(rotating&&detailVisible)rotationTimer=setTimeout(()=>{
      if(canRotate())goSlide((currentSlide+1)%slides.length);
      queueRotation();
    },ROTATION_MS);
  }
  function setRotation(on){
    rotating=on;
    toggleRotation.classList.toggle('paused',!on);
    toggleRotation.setAttribute('aria-label',on?'Pausar rotación automática':'Activar rotación automática');
    queueRotation();
  }
  toggleRotation.addEventListener('click',()=>setRotation(!rotating));
  track.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')detailHovered=true});
  track.addEventListener('pointerleave',()=>{detailHovered=false;queueRotation()});
  document.addEventListener('visibilitychange',queueRotation);
  new IntersectionObserver(entries=>{detailVisible=entries.at(-1).isIntersecting;queueRotation()},{rootMargin:'-35% 0px -35% 0px'}).observe(detail);
  setRotation(rotating);
  let trackWidth=track.clientWidth;
  new ResizeObserver(()=>{if(track.clientWidth!==trackWidth){trackWidth=track.clientWidth;goSlide(currentSlide,true)}}).observe(track);
  markSlide(0);
}

// Gestor del visor interactivo de Ficha Técnica
const modalFicha = $('#modal-ficha');
if (modalFicha) {
  const openButtons = $$('[data-action="open-ficha"]');
  const closeBtn = $('#btn-close-modal');
  let fichaTrigger=null;

  function openFichaModal(e) {
    if (e) e.preventDefault();
    fichaTrigger=e?.currentTarget||document.activeElement;
    if(menuOpen)setMenu(false);
    modalFicha.classList.add('open');
    modalFicha.setAttribute('aria-hidden', 'false');
    modalFicha.scrollTop=0;
    setScrollLocked(true);
    setBackgroundInert(true);
    header.inert=true;
    panel.inert=true;
    closeBtn.focus({preventScroll:true});
  }

  function closeFichaModal() {
    modalFicha.classList.remove('open');
    modalFicha.setAttribute('aria-hidden', 'true');
    setScrollLocked(false);
    setBackgroundInert(false);
    header.inert=false;
    panel.inert=false;
    fichaTrigger?.focus({preventScroll:true});
  }

  openButtons.forEach(btn => btn.addEventListener('click', openFichaModal));
  if (closeBtn) closeBtn.addEventListener('click', closeFichaModal);

  modalFicha.addEventListener('click', e => {
    if (e.target === modalFicha) closeFichaModal();
  });

  document.addEventListener('keydown', e => {
    if(!modalFicha.classList.contains('open'))return;
    if(e.key==='Tab'){
      const items=Array.from(modalFicha.querySelectorAll('a[href],button,[tabindex="0"]'));
      const first=items[0],last=items.at(-1);
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
      else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
    }
    if (e.key === 'Escape' && modalFicha.classList.contains('open')) {
      closeFichaModal();
    }
  });
}

})();
