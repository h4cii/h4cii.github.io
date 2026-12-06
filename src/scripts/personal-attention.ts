import { examine, heads, topics } from './personal-attention-data';
import { evidenceFor } from './personal-evidence';

export function initPersonalAttention() {
  const svg=document.querySelector<SVGSVGElement>('#canvas');
  if(!svg)return;
  const buttons=[...document.querySelectorAll<HTMLButtonElement>('[data-head]')];
  const tokens=[...svg.querySelectorAll<SVGGElement>('[data-token]')];
  const cells=[...svg.querySelectorAll<SVGGElement>('.cell')];
  const links=[...svg.querySelectorAll<SVGPathElement>('.thread')];
  const bars=[...svg.querySelectorAll<SVGRectElement>('[data-bar]')];
  const slider=document.querySelector<HTMLInputElement>('#focus')!;
  const focusValue=document.querySelector<HTMLOutputElement>('#focus-value')!;
  const kicker=document.querySelector<HTMLElement>('#state-kicker')!;
  const matrixStory=document.querySelector<HTMLElement>('#matrix-story')!;
  const headLink=document.querySelector<HTMLAnchorElement>('#head-link')!;
  const linkedTitle=document.querySelector<HTMLElement>('#linked-title')!;
  const linkedCopy=document.querySelector<HTMLElement>('#linked-copy')!;
  const clear=document.querySelector<HTMLButtonElement>('#clear-connection')!;
  const role=document.querySelector<HTMLElement>('#proof-role')!;
  const chain=document.querySelector<HTMLElement>('#proof-flow')!;
  const activeHead=document.querySelector<HTMLElement>('#active-head')!;
  const proofMedia=document.querySelector<HTMLElement>('#proof-media')!;
  const proofVideo=document.querySelector<HTMLVideoElement>('#proof-video')!;
  const proofPlay=document.querySelector<HTMLButtonElement>('#proof-play')!;
  let activeClip = '';
  const video=document.querySelector<HTMLVideoElement>('#real-video')!;
  const caption=document.querySelector<HTMLElement>('#real-caption')!;
  const trials=[...document.querySelectorAll<HTMLButtonElement>('[data-trial]')];
  let head=2;
  let pickedRow=3;
  let pickedKey:number|null=null;
  let hover:{row:number,key:number|null}|null=null;
  let keyboardCell={row:3,key:0};
  let evaluated=examine(1);

  function paint() {
    const lens=heads[head]!;
    const weights=evaluated.maps[head]!.weights;
    const row=hover?.row??pickedRow;
    const key=hover ? hover.key : pickedKey;
    svg?.style.setProperty('--lens',lens.color);
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(head===i)));
    tokens.forEach((t,i)=>{
      t.setAttribute('aria-pressed',String(pickedRow===i && pickedKey===null));
      t.classList.toggle('tracing',row===i);
    });
    cells.forEach(cell=>{
      const r=Number(cell.dataset.r), c=Number(cell.dataset.c);
      const value=weights[r]![c]!;
      const dot=cell.querySelector<SVGCircleElement>('.dot')!;
      dot.setAttribute('r',String(4+value*23));
      dot.style.opacity=String(Math.min(1,.26+value*1.72));
      cell.classList.toggle('in-row',r===row);
      cell.classList.toggle('hot',r===row && c===key);
      cell.setAttribute('aria-pressed',String(r===pickedRow && c===pickedKey));
      cell.setAttribute('aria-label',topics[r]!.name+' attends to '+topics[c]!.name+': '+(value*100).toFixed(1)+' percent');
      cell.setAttribute('tabindex',keyboardCell.row===r && keyboardCell.key===c?'0':'-1');
    });
    links.forEach(link=>{
      const d=link.dataset;
      const out=d.out===undefined?null:Number(d.out);
      const rowMatch=d.row!==undefined && Number(d.row)===row;
      const keyMatch=d.key!==undefined && (key===null?weights[row]![Number(d.key)]!>.15:Number(d.key)===key);
      const outMatch=out===row;
      link.classList.toggle('active',rowMatch||keyMatch||outMatch);

    });
    bars.forEach((bar,i)=>bar.setAttribute('width',String(14+Math.abs(evaluated.hidden[i]![head]!)*45)));
    kicker.textContent='HEAD 0'+(head+1)+' / '+lens.name.toUpperCase();
    activeHead.textContent='Head '+(head+1)+' of '+heads.length;
    matrixStory.textContent=key===null
      ? 'Query: '+topics[row]!.name+' · hover a matrix cell to trace its key.'
      : topics[row]!.name+' → '+topics[key]!.name+' · '+(weights[row]![key]!*100).toFixed(1)+'% of this toy head’s attention';
    clear.hidden=pickedKey===null;
    const proof=evidenceFor(head,pickedRow,pickedKey);
    role.textContent=proof.label;linkedTitle.textContent=proof.title;linkedCopy.textContent=proof.copy;
    chain.textContent=proof.chain;
    headLink.href=proof.href;headLink.textContent=proof.link+' ↓';
    proofMedia.hidden=!proof.clip;
    if(activeClip !== (proof.clip ?? '')){
      proofVideo.pause();
      proofVideo.removeAttribute('src');
      proofVideo.removeAttribute('poster');
      proofVideo.load();
      proofMedia.classList.remove('viewing');
      proofPlay.hidden=false;
      activeClip=proof.clip??'';
      if(proof.poster)proofVideo.poster=proof.poster;
    }
  }
  function setHead(i:number) {
    head=(i+heads.length)%heads.length;
    pickedRow=heads[head]!.query;pickedKey=null;hover=null;
    keyboardCell={row:pickedRow,key:0};paint();
  }
  buttons.forEach((button,i)=>button.addEventListener('click',()=>setHead(i)));
  document.querySelector('#prev-head')?.addEventListener('click',()=>setHead(head-1));
  document.querySelector('#next-head')?.addEventListener('click',()=>setHead(head+1));
  proofPlay.addEventListener('click',()=>{
    if(!activeClip)return;
    proofVideo.src=activeClip;
    proofPlay.hidden=true;
    proofMedia.classList.add('viewing');
    void proofVideo.play().catch(()=>{});
  });
  function bind(target:SVGGElement,row:number,key:number|null) {
    target.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch'){hover={row,key};paint();}});
    target.addEventListener('pointerleave',()=>{hover=null;paint();});
    target.addEventListener('focus',()=>{hover={row,key};paint();});
    target.addEventListener('blur',()=>{hover=null;paint();});
    const select=()=>{
      pickedRow=row;pickedKey=key;keyboardCell={row,key:key??0};paint();
    };
    target.addEventListener('click',select);
    target.addEventListener('keydown',e=>{
      if(e.key==='Enter'||e.key===' '){e.preventDefault();select();return;}
      if(key===null || !['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key))return;
      e.preventDefault();
      const nextRow=Math.max(0,Math.min(topics.length-1,row+(e.key==='ArrowDown'?1:e.key==='ArrowUp'?-1:0)));
      const nextKey=Math.max(0,Math.min(topics.length-1,key+(e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0)));
      keyboardCell={row:nextRow,key:nextKey};paint();
      cells[nextRow*topics.length+nextKey]?.focus();
    });
  }
  tokens.forEach((t,i)=>bind(t,i,null));
  cells.forEach(t=>bind(t,Number(t.dataset.r),Number(t.dataset.c)));
  clear.addEventListener('click',()=>{
    pickedKey=null;hover=null;keyboardCell={row:pickedRow,key:0};paint();
    tokens[pickedRow]?.focus();
  });
  slider.addEventListener('input',()=>{
    const temperature=Number(slider.value);evaluated=examine(temperature);focusValue.value=temperature.toFixed(2);paint();
  });
  trials.forEach(button=>button.addEventListener('click',()=>{
    const {src,poster,caption:text}=button.dataset;
    if(!src)return;
    trials.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    video.pause();video.src=src;
    if(poster)video.poster=poster;
    caption.textContent=text??'Real robot trial';
    void video.play().catch(()=>{});
  }));
  paint();
}
