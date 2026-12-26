// A drag may only offer entries from this page. Never trust a dropped path.
export type FileDrag={offer?: (share:string,dir:string,move:boolean)=>void};
export const dragType='application/x-nexos-selection';
export function dropTarget(node:HTMLElement,get:()=>{drag:FileDrag;id:string;dir:string;disabled?:boolean}){
  function accepts(e:DragEvent){
    const t=get();
    return !t.disabled && t.drag.offer && e.dataTransfer?.types.includes(dragType);
  }
  function over(e:DragEvent){
    if(!accepts(e))return;
    e.preventDefault();e.stopPropagation();
    if(e.dataTransfer)e.dataTransfer.dropEffect=e.shiftKey?'move':'copy';
    node.classList.add('nx-drop');
  }
  function clear(){node.classList.remove('nx-drop')}
  function drop(e:DragEvent){
    clear();
    if(!accepts(e))return;
    e.stopPropagation();e.preventDefault();
    const t=get();
    t.drag.offer?.(t.id,t.dir,e.shiftKey);
    t.drag.offer=undefined;
  }
  node.addEventListener('dragover',over);
  node.addEventListener('dragleave',clear);
  node.addEventListener('drop',drop);
  window.addEventListener('dragend',clear);
  return {destroy(){
    node.removeEventListener('dragover',over);
    node.removeEventListener('dragleave',clear);
    node.removeEventListener('drop',drop);
    window.removeEventListener('dragend',clear);
  }};
}
