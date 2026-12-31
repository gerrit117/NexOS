import {api,ApiError,jobDone,type Job} from './api';
import {openJobStream,type StreamState} from './jobStream';

const names:Record<string,string>={'storage.verifyimage':'Abbild prüfen','storage.extractimage':'Abbild wiederherstellen','storage.image':'Laufwerksabbild','storage.scan':'ZFS-Pool suchen','storage.check':'ZFS-Prüfimport','storage.import':'ZFS-Pool übernehmen','files.copy':'Kopieren','files.move':'Verschieben','files.trash':'Papierkorb','files.restore':'Wiederherstellen','files.mkdir':'Ordner anlegen'};
export function jobLabel(j:Job){return names[j.kind]??j.kind}

class Activity {
  jobs=$state<Record<number,Job>>({});
  live=$state<StreamState>('reconnecting');
  loaded=$state(false);
  error=$state('');
  list=$derived(Object.values(this.jobs).sort((a,b)=>b.id-a.id));
  active=$derived(this.list.filter(j=>!jobDone(j)).sort((a,b)=>Number(b.state==='running')-Number(a.state==='running')));
  refresh:()=>Promise<void>=async()=>{};
  start(onunauthorized:()=>void){
    let stopped=false,loading=false,again=false;
    const pending=new Map<number,Job>();
    const load=async()=>{
      if(stopped)return;
      if(loading){again=true;return}
      loading=true;
      try{
        const rows=await api<Job[]>('GET','/jobs?limit=100&active=1');
        if(stopped||!Array.isArray(rows))return;
        const next=Object.fromEntries(rows.map(j=>[j.id,j]));
        for(const [id,j] of pending)next[id]=j;
        this.jobs=next;this.error='';
      }catch(e){
        if(stopped)return;
        if(e instanceof ApiError&&e.status===401)onunauthorized();
        else if(e instanceof ApiError&&e.status===403)this.jobs={};
        else this.error='Aufträge nicht erreichbar.';
      }finally{
        loading=false;pending.clear();
        if(!stopped){this.loaded=true;if(again){again=false;void load()}}
      }
    };
    this.refresh=load;
    void load();
    const close=openJobStream({
      onjob:j=>{
        if(stopped)return;
        if(loading)pending.set(j.id,j);
        this.jobs[j.id]=j;
        const old=this.list.slice(500).filter(jobDone);
        for(const row of old)delete this.jobs[row.id];
      },
      onstate:s=>{if(!stopped){this.live=s;if(s==='denied')this.jobs={}}},
      onresync:load,onunauthorized
    });
    const timer=setInterval(()=>{if(this.live==='reconnecting'&&!document.hidden)void load()},5000);
    return ()=>{stopped=true;close();clearInterval(timer);this.jobs={};this.error='';this.loaded=false;this.live='reconnecting';this.refresh=async()=>{}};
  }
}
export const activity=new Activity();
