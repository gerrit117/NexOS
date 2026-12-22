export type Folder={name:string;icon:string;closed:boolean;picture?:string};
export type Card={alias:string;icon:string;folder:string;tags:string[];rank?:number;favorite?:boolean;pinned?:boolean;picture?:string};
export type Layout={revision:number;folders:Folder[];cards:Record<string,Card>;mode?:'tiles'|'list'|'compact';cpu?:boolean;ram?:boolean;network?:boolean};

export function insertAt<T>(items:T[],value:T,index:number){
  const next=items.filter(v=>v!==value);
  next.splice(Math.max(0,index),0,value);
  return next;
}
export function blank():Card{return {alias:'',icon:'',tags:[],folder:''}}
export function ensure(d:Layout,name:string){
  if(!Object.hasOwn(d.cards,name))d.cards[name]=blank();
  return d.cards[name];
}
export function arrange(d:Layout,name:string,folder:string,names:string[],index:number){
  ensure(d,name).folder=folder;
  insertAt(names,name,index).forEach((key,i)=>ensure(d,key).rank=i+1);
}
export function compareCards(d:Layout,x:string,y:string){
  const a=Object.hasOwn(d.cards,x)?d.cards[x]:blank(),b=Object.hasOwn(d.cards,y)?d.cards[y]:blank();
  return (a.rank||Infinity)-(b.rank||Infinity)||(a.alias||x).localeCompare(b.alias||y,'de',{numeric:true});
}

const symbols=new Map([
  ['immich','📷'],['immich-server','📷'],['paperless-ngx','📄'],['navidrome','🎧'],['audiobookshelf','📚'],
  ['home-assistant','🏠'],['homeassistant','🏠'],['grafana','📈'],['prometheus','📊'],['uptime-kuma','💓'],
  ['nextcloud','☁️'],['vaultwarden','🔐'],['minecraft-server','🎮'],['steam-headless','🎮'],['steamcmd','🎮'],
  ['qbittorrent','⬇️'],['sabnzbd','⬇️'],['syncthing','🔁'],['pihole','🛡️'],['adguardhome','🛡️'],
  ['gitea','🛠️'],['gitlab-ce','🛠️'],['code-server','🛠️'],['sonarr','📺'],['radarr','🎬']
]);
export function automatic(image:string){return symbols.get(image.split('@')[0].split('/').pop()?.split(':')[0].toLowerCase()??'')}

// Only decode a static image. No imported DOM or external resources.
export async function pictureFrom(file:File){
  if(file.size>1048576||!['image/png','image/svg+xml'].includes(file.type))throw Error('PNG oder SVG bis 1 MiB auswählen.');
  let source:Blob=file;
  if(file.type==='image/svg+xml'){
    const raw=await file.text();
    const reject=()=>{throw Error('Für dieses SVG bitte eine PNG-Version verwenden.')};
    if(/<!DOCTYPE|<!ENTITY|<\?xml-stylesheet/i.test(raw))reject();
    const svg=new DOMParser().parseFromString(raw,'image/svg+xml').documentElement;
    if(svg.localName!=='svg'||svg.namespaceURI!=='http://www.w3.org/2000/svg')reject();
    const nodes=[svg,...svg.querySelectorAll('*')];
    if(nodes.length>2000)reject();
    for(const node of nodes){
      if(!['svg','g','path','circle','line','ellipse','polygon','polyline','rect','title','desc','defs','linearGradient','radialGradient','stop','clipPath'].includes(node.localName))reject();
      for(const attr of node.attributes){
        if(/^(on|style|href|src)/i.test(attr.localName)||/url\s*\(\s*[^#]|javascript:|data:/i.test(attr.value))reject();
      }
    }
    source=new Blob([new XMLSerializer().serializeToString(svg)],{type:file.type});
  }else{
    const header=new DataView(await file.slice(0,24).arrayBuffer());
    if(header.byteLength<24||header.getUint32(0)!==0x89504e47||header.getUint32(16)>4096||header.getUint32(20)>4096)throw Error('PNG mit maximal 4096 × 4096 Pixeln auswählen.');
  }
  const image=new Image();
  image.src=await new Promise<string>((resolve,reject)=>{
    const reader=new FileReader();reader.onload=()=>resolve(String(reader.result));reader.onerror=reject;reader.readAsDataURL(source);
  });
  await image.decode();
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=80;
  const scale=80/Math.max(image.naturalWidth,image.naturalHeight);
  const w=image.naturalWidth*scale,h=image.naturalHeight*scale;
  canvas.getContext('2d')!.drawImage(image,(80-w)/2,(80-h)/2,w,h);
  return canvas.toDataURL('image/png').split(',')[1];
}
