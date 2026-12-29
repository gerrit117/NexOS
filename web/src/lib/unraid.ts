type Source = { webkitRelativePath:string, size:number, text:()=>Promise<string> };

function fields(text:string, allowed:RegExp) {
  const values = new Map<string,string>();
  for (const line of text.split(/\r?\n/)) {
    const eq=line.indexOf('=');
    const key=line.slice(0,eq).trim();
    if (eq<1 || !allowed.test(key)) continue;
    const value=line.slice(eq+1).trim();
    const match=/^(?:"([^"]*)"|'([^']*)'|([^"'\s]*))$/.exec(value);
    if (!match || values.has(key)) throw Error('Doppelte oder ungültige Einstellung.');
    values.set(key,match[1]??match[2]??match[3]);
  }
  return values;
}

export async function readUnraid(files:Source[]) {
  const pools=[], shares=[];
  let appdata='',vm='',total=0;
  const seen=new Set<string>();
  for (const file of files) {
    const path=file.webkitRelativePath.replace(/^[^/]+\//,'');
    const cfg=/^(pools|shares)\/([^/]+)\.cfg$/.exec(path);
    if (!cfg && path!=='docker.cfg' && path!=='domain.cfg') continue;
    total+=file.size;
    if (file.size>65536 || total>2097152 || seen.size>=578 || seen.has(path)) throw Error('Dateigröße oder Anzahl prüfen.');
    seen.add(path);
    const text=await file.text();
    if (cfg?.[1]==='pools') {
      const p=fields(text,/^disk(?:Fs(?:Type|Profile|Width|Groups)|Id(?:\.\d+)?)$/);
      const ids=[...p.keys()].filter(k=>k.startsWith('diskId')).sort((a,b)=>a.localeCompare(b,'en',{numeric:true})).map(k=>p.get(k)!);
      pools.push({name:cfg[2],type:p.get('diskFsType')??'',profile:p.get('diskFsProfile')??'',
        width:Number(p.get('diskFsWidth'))||0,groups:Number(p.get('diskFsGroups'))||0,ids});
    } else if (cfg) {
      const s=fields(text,/^share(?:UseCache|CachePool2?)$/);
      shares.push({name:cfg[2],mode:s.get('shareUseCache')??'',primary:s.get('shareCachePool')??'',secondary:s.get('shareCachePool2')??''});
    } else {
      const key=path==='docker.cfg'?'DOCKER_APP_CONFIG_PATH':'DOMAINDIR';
      const value=fields(text,/^(DOCKER_APP_CONFIG_PATH|DOMAINDIR)$/).get(key)??'';
      const name=/^\/mnt\/user\/([^/]+)(?:\/|$)/.exec(value)?.[1]??'';
      if (path==='docker.cfg') appdata=name;
      else vm=name;
    }
  }
  if (!pools.length) throw Error('Im Ordner config fehlen die Pooldateien unter pools.');
  const result={pools,shares,appdata,vm};
  if (new TextEncoder().encode(JSON.stringify(result)).length>65536) throw Error('Zu viele Einträge für eine Vorschau.');
  return result;
}

export type UnraidPool = Awaited<ReturnType<typeof readUnraid>>['pools'][number];

export function supportedPool(p:UnraidPool){
  if (!['zfs','luks:zfs'].includes(p.type)||p.ids.length!==p.width*p.groups||!p.ids.length||p.ids.length>32) return false;
  switch(p.profile){
    case 'single':return p.width===1;
    case 'mirror':return p.width>=2;
    case 'raidz1':return p.width>=3;
    case 'raidz2':return p.width>=4;
    case 'raidz3':return p.width>=5;
    default:return false;
  }
}
