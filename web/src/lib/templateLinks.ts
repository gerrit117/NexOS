type Link={share:string,pool:string,templates:number[]};
type TemplateFile=Pick<File,'webkitRelativePath'|'size'|'text'>;

export function location(path:string,pools:string[]) {
  if (!path.startsWith('/mnt/')||/[\\$\x00-\x1f]/.test(path)) return;
  const parts=path.replace(/\/+$/,'').split('/');
  if (parts.slice(2).some(p=>!p||p==='.'||p==='..')) return;
  const [, ,base,share]=parts;
  if (!share||share.trim()!==share||new TextEncoder().encode(share).length>255) return;
  if (base==='user') return {share,pool:''};
  if (pools.includes(base)) return {share,pool:base};
}

export async function templateLinks(files:TemplateFile[],pools:string[]) {
  const names:string[]=[],links:Link[]=[];
  let skipped=0,unresolved=0,total=0;
  for (const file of files) {
    if (!/^[^/]+\/plugins\/dockerMan\/templates-user\/[^/]+\.xml$/i.test(file.webkitRelativePath)) continue;
    if (names.length+skipped>=512||file.size>262144||total+file.size>8388608){skipped++;continue}
    total+=file.size;
    let xml:string;
    try{xml=await file.text()}catch{skipped++;continue}
    if (/<!DOCTYPE|<!ENTITY|<\?(?!xml\s)|\0|\uFFFD/i.test(xml)){skipped++;continue}
    const doc=new DOMParser().parseFromString(xml,'application/xml');
    const root=doc.documentElement;
    if (root.tagName!=='Container'||doc.querySelector('parsererror')||root.querySelector('Data,Volume')){skipped++;continue}
    const label=root.querySelector(':scope > Name')?.textContent?.trim()??'';
    const id=names.length;
    names.push(/^[a-z0-9][a-z0-9_.-]{0,127}$/i.test(label)?label:'Vorlage '+(id+1));
    for (const field of root.querySelectorAll(':scope > Config[Type="Path"]')){
      const target=location(field.textContent?.trim()??'',pools);
      if (!target||field.childElementCount){unresolved++;continue}
      let link=links.find(l=>l.share===target.share&&l.pool===target.pool);
      if (!link){
        if (links.length>=1024){unresolved++;continue}
        link={...target,templates:[]};
        links.push(link);
      }
      if (link.templates.at(-1)!==id)link.templates.push(id);
    }
  }
  return {names,links,skipped,unresolved};
}
