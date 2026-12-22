import type { Stats } from './types';
import { get,PluginApiError } from './api';

export type Sample={cpu:number;ram:number;rx?:number;tx?:number};
export function sample(value:Stats,time:number,last?:{value:Stats;time:number}):Sample{
  const result:Sample={cpu:value.cpuPercent,ram:value.memoryBytes};
  if(last&&time>last.time){
    const sec=(time-last.time)/1000;
    if(last.value.networkRxBytes<=value.networkRxBytes)result.rx=(value.networkRxBytes-last.value.networkRxBytes)/sec;
    if(last.value.networkTxBytes<=value.networkTxBytes)result.tx=(value.networkTxBytes-last.value.networkTxBytes)/sec;
  }
  return result;
}

export function usageQueue(base:string,report:(id:string,value?:Sample)=>void,logout:()=>void){
  const visible=new Set<string>(),running=new Map<string,AbortController>();
  const last=new Map<string,{value:Stats;time:number}>(),due=new Map<string,number>();
  let stopped=false,blocked=0;
  async function load(id:string){
    const ac=new AbortController();
    running.set(id,ac);
    try{
      const data=await get<Stats>(base,'/containers/'+encodeURIComponent(id)+'/stats',ac.signal);
      if(ac.signal.aborted)return;
      const time=performance.now();
      report(id,sample(data,time,last.get(id)));
      last.set(id,{time,value:data});
    }catch(e){
      if(ac.signal.aborted)return;
      report(id);
      if(e instanceof PluginApiError&&e.status===401){stopped=true;logout()}
      if(e instanceof PluginApiError&&e.status===429)blocked=Date.now()+(e.retryAfterMs??15000);
    }finally{
      running.delete(id);
      if(visible.has(id)&&!ac.signal.aborted)due.set(id,Date.now()+7000);
    }
  }
  function tick(){
    if(stopped||document.hidden||Date.now()<blocked)return;
    for(const id of [...visible].sort((a,b)=>(due.get(a)??0)-(due.get(b)??0))){
      if(running.size>=2)return;
      if(!running.has(id)&&(due.get(id)??0)<=Date.now())void load(id);
    }
  }
  let timer:ReturnType<typeof setInterval>|undefined;
  return {
    show(id:string){visible.add(id);timer??=setInterval(tick,350);tick()},
    hide(id:string){visible.delete(id);running.get(id)?.abort();due.delete(id);last.delete(id);if(!visible.size){clearInterval(timer);timer=undefined}},
    close(){stopped=true;clearInterval(timer);for(const ac of running.values())ac.abort()}
  };
}
