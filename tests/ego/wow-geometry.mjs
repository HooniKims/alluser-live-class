// Snapshot one real animation instant. The caller brackets a JPEG with two of
// these synchronous observations; no animation is paused, completed or sought.
// Wow scenes are first-screen explanations: their visible text must stay inside
// the real scrollport even when that port allows scrolling. Ordinary layout
// audits retain their intentional-scroll policy elsewhere in the suite.
export function wowFrameGeometry({id,negativeControl=false}){
 const scene=document.querySelector(`[data-wow-id="${id}"]`),scroll=document.querySelector('.slide-scroll');
 if(!scene||!scroll)return {missing:true,id,geometry:{failures:[{kind:'missing-wow-geometry-root'}],textNodes:0}};
 const styles=new WeakMap(),computed=el=>{if(!styles.has(el))styles.set(el,getComputedStyle(el));return styles.get(el);};
 const plain=r=>({left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.right-r.left,height:r.bottom-r.top});
 const clientBox=el=>{const r=el.getBoundingClientRect(),sx=el.offsetWidth?r.width/el.offsetWidth:1,sy=el.offsetHeight?r.height/el.offsetHeight:1;return {left:r.left+el.clientLeft*sx,top:r.top+el.clientTop*sy,right:r.left+(el.clientLeft+el.clientWidth)*sx,bottom:r.top+(el.clientTop+el.clientHeight)*sy};};
 const port=clientBox(scroll),view={left:Math.max(0,port.left),top:Math.max(0,port.top),right:Math.min(innerWidth,port.right),bottom:Math.min(innerHeight,port.bottom)};
 let fixture;
 if(negativeControl){
  fixture=document.createElement('span');fixture.dataset.egoWowGeometry='control';fixture.textContent='AGENTS.md';
  for(const [key,value] of Object.entries({display:'block',position:'fixed',left:(view.right+24)+'px',top:(view.top+40)+'px',width:'220px',height:'32px',opacity:'.25',visibility:'visible','white-space':'nowrap','font-size':'24px','line-height':'32px',transform:'none'}))fixture.style.setProperty(key,value,'important');
  scene.append(fixture);
 }
 try{
  const failures=[],fadedText=[],hiddenText={opacityZero:0,notRendered:0,accessible:0};let textNodes=0,rectangles=0;
  if(document.documentElement.scrollWidth>innerWidth+1)failures.push({kind:'document-horizontal-overflow',content:document.documentElement.scrollWidth,viewport:innerWidth});
  if(scroll.scrollWidth>scroll.clientWidth+1)failures.push({kind:'slide-horizontal-overflow',content:scroll.scrollWidth,viewport:scroll.clientWidth});
  const roots=[scene,...document.querySelectorAll('#slide > h1')];
  for(const root of roots){
   const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
   while(walker.nextNode()){
    const node=walker.currentNode,el=node.parentElement,content=node.textContent,text=content.trim();if(!text||el.closest('script,style'))continue;
    let opacity=1,rendered=true,accessible=false;
    for(let ancestor=el;ancestor;ancestor=ancestor.parentElement){
     const s=computed(ancestor),r=ancestor.getBoundingClientRect();
     if(s.display==='none'||s.contentVisibility==='hidden')rendered=false;
     opacity*=Number(s.opacity);
     // Standard one-pixel accessibility text is intentionally not painted.
     // Clip-path alone is never a reason to ignore an animated visible label.
     if(r.width<=1.1&&r.height<=1.1&&(s.clipPath==='inset(50%)'||s.clip==='rect(0px, 0px, 0px, 0px)'))accessible=true;
    }
    const own=computed(el);if(own.visibility==='hidden'||own.visibility==='collapse')rendered=false;
    if(accessible){hiddenText.accessible++;continue;}
    if(!rendered){hiddenText.notRendered++;continue;}
    if(opacity===0){hiddenText.opacityZero++;continue;}
    const start=content.search(/\S/u),end=content.length-(content.match(/\s*$/u)?.[0].length||0),range=document.createRange();range.setStart(node,start);range.setEnd(node,end);
    const rects=[...range.getClientRects()].filter(r=>r.width>.1&&r.height>.1);if(!rects.length)continue;
    textNodes++;rectangles+=rects.length;
    const element=el.dataset.egoWowGeometry?'ego-wow-geometry-control':el.id||el.getAttribute('class')||el.tagName.toLowerCase();
    const detail={text:text.slice(0,120),element,opacity};
    if(opacity<.999)fadedText.push(detail);
    for(const r of rects){
     if(r.left<view.left-1.5||r.right>view.right+1.5||r.top<view.top-1.5||r.bottom>view.bottom+1.5)failures.push({kind:'wow-text-outside-first-screen',...detail,textRect:plain(r),bounds:plain(view)});
     // Check all clipping ancestors without intersecting away cropped text.
     // This includes nested scrollports: a moving wow label cannot disappear
     // behind one and be accepted merely because scrolling is technically possible.
     for(let ancestor=el;ancestor&&ancestor!==scroll;ancestor=ancestor.parentElement){
      const s=computed(ancestor),clipX=['auto','scroll','hidden','clip'].includes(s.overflowX),clipY=['auto','scroll','hidden','clip'].includes(s.overflowY);if(!clipX&&!clipY)continue;
      const b=clientBox(ancestor);
      if(clipX&&(r.left<b.left-1.5||r.right>b.right+1.5)||clipY&&(r.top<b.top-1.5||r.bottom>b.bottom+1.5))failures.push({kind:'wow-text-clipped-by-ancestor',...detail,clip:ancestor.id||ancestor.getAttribute('class')||ancestor.tagName.toLowerCase(),textRect:plain(r),bounds:plain(b)});
     }
    }
   }
  }
  return {id,progress:Number(scene.dataset.wowProgress),state:scene.dataset.wowState,visible:scene.checkVisibility({checkOpacity:true,checkVisibilityCSS:true}),at:performance.now(),geometry:{failures,textNodes,rectangles,view:plain(view),scrollHeight:scroll.scrollHeight,clientHeight:scroll.clientHeight,scrollTop:scroll.scrollTop,hiddenText,transientContrast:{graded:false,reason:'Fade opacity is intentional during an animation; final-state contrast is audited separately.',fadedText}}};
 }finally{fixture?.remove();}
}
