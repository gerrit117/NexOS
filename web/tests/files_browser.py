"""NexOS Dateidienste mit getrennten Testdaten im Browser prüfen."""
from pathlib import Path
from urllib.parse import urlparse
import os
from playwright.sync_api import sync_playwright

out=Path('docs/screenshots/files')
out.mkdir(parents=True,exist_ok=True)
me=dict(id=1,username='Anna',isAdmin=True,permissions=[])
api={'/setup/status':{},'/me':me,'/navigation':dict(items=[]),'/notifications':[],'/notifications/summary':{}}
info=dict(timeMachineAvailable=True,nfsAvailable=True,nfsActive=False,nfs=dict(enabled=False,auto=False,rules={}),users={u:dict(name=u,groups=['Familie'.lower()],disabled=False) for u in ['anna','max']},groups=['familie','studio'],shares=[dict(id=str(i+1),name=n,path='/srv/nexos-volumes/'+str(i+1),description='Gemeinsame Aufnahmen') for i,n in enumerate(['Fotos','Dokumente','Filme','Sicherung'])],rules={'1':dict(smb=True,rights={'g:familie':'ro','u:anna':'rw'})},network=dict(enabled=False,auto=False,server='NEXOS',workgroup='WORKGROUP'),active=False,available=True,effective={'1':dict(anna='rw',max='ro')})
entries=[dict(name=n,directory=i<3,modified='2026-12-20T13:00:00Z',size=i*451981,mode='-rw-------') for i,n in enumerate(['Urlaub','Familie','Rohdaten','Bergsee.jpg','Küste.jpg','Projektplan.pdf','Notizen.txt'])]
actions=[]
retention={}
batches=[]
api['/jobs']=[]
api['/system/status']=dict(hostname='nexos-dev',os='Debian',cpuPercent=8,cpuCount=4,memTotal=8589934592,memAvailable=6442450944,diskTotal=128849018880,diskFree=85899345920,uptimeSeconds=49000,broker=dict(reachable=True))
def answer(route):
    path=urlparse(route.request.url).path
    if path in ['/api/v1/jobs/75/pause','/api/v1/jobs/75/resume']:
        assert route.request.method=='POST'
        api['/jobs'][0].update(state='paused' if path.endswith('pause') else 'running',progress=81,message='',resumable=True,user_id=1)
        return route.fulfill(status=204)
    if path in ['/api/v1/jobs/75/transfer','/api/v1/jobs/76/transfer']:
        name='Küste.jpg' if '/75/' in path else 'Bergsee.jpg'
        return route.fulfill(json=dict(source='1',target='2',path=name,to='Urlaub/'+name,batch='together'))
    if path=='/api/v1/jobs/75/conflict':
        return route.fulfill(json=dict(key='current',source='1',target='2',path='Urlaub/Küste.jpg',to='Archiv/Urlaub/Küste.jpg',sourceBytes=5242880,targetBytes=4194304,sourceTime='2026-12-20T13:00:00Z',targetTime='2025-09-01T14:00:00Z',move=False))
    if path=='/api/v1/jobs/75/resolve':
        assert route.request.post_data_json==dict(rule='newer',key='current',all=True)
        actions.append('resolved')
        api['/jobs'][0].update(state='running',message='')
        return route.fulfill(status=204)
    if path=='/api/v1/storage/transfers':
        if route.request.post_data_json.get('version'):
            assert route.request.post_data_json==dict(source='1',target='2',version='102',path='Archiv.txt',to='Archiv.txt',directory=False,conflict='keep',safety=True)
            actions.append('versionRestore')
            return route.fulfill(status=202,json=dict(id=321))
        if route.request.post_data_json.get('batch'):
            q=route.request.post_data_json
            assert len(q['batch'])==36 and q['path'] in ['Küste.jpg','Bergsee.jpg'] and q['target']=='2'
            batches.append(q['batch'])
            return route.fulfill(status=202,json=dict(id=200+len(batches)))
        if route.request.post_data_json.get('conflict')=='merge':
            assert route.request.post_data_json==dict(source='1',target='2',path='Urlaub',to='Urlaub',directory=True,conflict='merge',fileConflict='ask')
            actions.append('merged')
            return route.fulfill(status=202,json=dict(id=93))
        if route.request.post_data_json.get('move'):
            q=route.request.post_data_json
            assert q==dict(source='1',target='2',path='Küste.jpg',to='Küste.jpg',directory=False,move=True,conflict='keep'),q
            actions.append('move')
            return route.fulfill(status=202,json=dict(id=92))
        n=actions.count('transfer')
        expected=[('2','skip'),('1','keep')][n]
        assert route.request.post_data_json==dict(source='1',target=expected[0],path='Küste.jpg',to='Urlaub/Küste.jpg',directory=False,conflict=expected[1]),route.request.post_data_json
        actions.append('transfer')
        api['/jobs']=[dict(id=74+n,kind='files.copy',state='running',progress=42,message='32 / 76 MiB · 8 MiB/s · ca. 6s',created_at='2026-12-21T11:00:00Z')]
        return route.fulfill(status=202,json=dict(id=74+n))
    if path=='/api/v1/storage/files':
        q=route.request.post_data_json
        op=q['op']
        actions.append(op)
        if op=='versions':return route.fulfill(json=[dict(id='103',name='Abends',created='2026-12-20T19:00:00Z'),dict(id='102',name='Vor der Bearbeitung',created='2026-12-19T13:00:00Z')])
        if q.get('version'):
            if op=='list':return route.fulfill(json=[] if q['path'] else [entries[0],dict(entries[3],size=521466,modified='2026-12-19T12:56:00Z'),dict(entries[-1],name='Archiv.txt',size=3)])
            assert op=='read' and q['path']=='Archiv.txt'
            return route.fulfill(json='YWJj')
        if op=='connections':
            session=dict(user='nx_anna',device='MacBook',address='192.168.1.25',share='Fotos',protocol='SMB3_11',since='2026-12-22T13:03:00+01:00')
            return route.fulfill(json=dict(active=True,sessions=[session],files=[dict(**session,path='Urlaub/Bergsee.jpg',write=False)]))
        if op=='nfsPolicy':
            assert q['enabled'] and q['nfs']==dict(clients=['192.168.1.25','192.168.2.0/24'],write=False)
            info['nfs']['rules'][q['id']]=q['nfs']
        if op=='info':return route.fulfill(json=info)
        if op=='list':return route.fulfill(json=entries if not q['path'] else [])
        if op=='retention':return route.fulfill(json=dict(days=retention.get(q['id'],0)))
        if op=='setRetention':
            retention[q['id']]=q['days']
            return route.fulfill(json=dict(days=q['days']))
        if op=='bin':return route.fulfill(json=[])
        if op=='mkdir':
            assert q['queue']
            return route.fulfill(status=202,json=dict(id=80))
        if op=='policy':assert q['policy']['timeMachine'] and q['policy']['rights']['u:max']=='deny'
        if op=='upload':assert q['data']=='YWJj' and q['final']
        return route.fulfill(json=True)
    if path.startswith('/api/v1/'):return route.fulfill(json=api.get(path[7:],{}))
    if path=='/':return route.fulfill(path='web/dist/index.html',headers={'Content-Security-Policy':"default-src 'self'; style-src 'self'; script-src 'self'"})
    return route.fulfill(path='web/dist'+path)
with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    p=browser.new_page(viewport=dict(width=1320,height=900))
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.route('**/*',answer)
    p.add_init_script('''{
        const Native=window.EventSource;
        window.EventSource=class extends EventTarget {
            constructor(url){
                super();
                if(!url.includes('/jobs/events')) return new Native(url);
                window.jobsFeed=this;
                queueMicrotask(()=>this.dispatchEvent(new Event('open')));
            }
            close(){}
        }
    }''')
    p.set_default_timeout(4000)
    p.goto('http://nexos.test/#/files')
    def click(name):p.get_by_role('button',name=name,exact=True).click()
    def capture(name):
        for width,title in [(1320,'breit'),(375,'schmal')]:
            p.set_viewport_size(dict(width=width,height=920))
            assert p.evaluate('document.documentElement.scrollWidth <= innerWidth'),name
            p.screenshot(path=out/(name+'-'+title+'.png'),full_page=True)
        p.set_viewport_size(dict(width=1320,height=900))
    p.get_by_text('Bergsee.jpg',exact=True).wait_for()
    capture('dateien')
    p.get_by_role('button',name='Bergsee.jpg',exact=True).click(button='right')
    p.get_by_role('group',name='Dateiaktionen').get_by_role('button',name='Frühere Versionen').click()
    versions=p.get_by_role('dialog',name='Frühere Versionen')
    versions.get_by_label('Snapshot',exact=True).select_option('102')
    versions.get_by_text('Nur im Snapshot').wait_for()
    def version_capture(label):
        for width,title in [(1320,'breit'),(375,'schmal')]:
            p.set_viewport_size(dict(width=width,height=920))
            assert versions.evaluate('(el)=>el.scrollWidth<=el.clientWidth')
            versions.screenshot(path=out/(label+'-'+title+'.png'))
        p.set_viewport_size(dict(width=1320,height=900))
    version_capture('versionen')
    versions.get_by_role('button',name='Urlaub öffnen').click()
    versions.get_by_text('Ordner leer').wait_for()
    click('Eine Ebene höher')
    versions.get_by_role('button',name='Archiv.txt').click()
    with p.expect_download() as downloaded:versions.get_by_role('button',name='Download').click()
    assert downloaded.value.path().read_bytes()==b'abc'
    click('Wiederherstellen …')
    versions.get_by_role('combobox',name='Ziel',exact=True).select_option('2')
    versions.get_by_role('checkbox').check()
    version_capture('version-ziel')
    click('Wiederherstellen')
    versions.wait_for(state='hidden')
    assert 'versionRestore' in actions
    p.keyboard.press('Escape')
    click('Zwei Fenster')
    panes=p.get_by_role('region',name='Dateimanager')
    assert panes.count()==2
    assert p.get_by_label('Rechte Freigabe').input_value()=='2'
    left,right=panes.nth(0),panes.nth(1)
    right.get_by_role('button',name='Urlaub',exact=True).click()
    right.get_by_text('Leerer Ordner').wait_for()
    left.get_by_role('button',name='Küste.jpg',exact=True).drag_to(right.get_by_text('Leerer Ordner'))
    splitdialog=p.get_by_role('dialog')
    assert splitdialog.get_by_label('Zielordner').input_value()=='2'
    splitdialog.get_by_text('Urlaub',exact=True).first.wait_for(state='attached')
    click('Schließen')
    left.get_by_role('button',name='Bergsee.jpg',exact=True).click()
    p.keyboard.press('Meta+a')
    assert left.locator('.checked').count()==7 and not right.locator('.checked').count()
    p.keyboard.press('Escape')
    capture('zwei-fenster')
    left.get_by_label('Bergsee.jpg auswählen').check()
    left.get_by_label('Küste.jpg auswählen').check()
    p.keyboard.press('Meta+c')
    right.get_by_role('button',name='Einfügen (2)').click()
    right.get_by_role('button',name='Einfügen (2)').wait_for(state='detached')
    assert len(batches)==2 and len(set(batches))==1,batches
    reads=actions.count('list')
    p.evaluate('''() => window.jobsFeed.dispatchEvent(new MessageEvent('job',{data:JSON.stringify({id:201,kind:'files.copy',state:'done',progress:100,created_at:'2026-12-21T11:00:00Z'})}))''')
    p.wait_for_function("() => !document.querySelector('.indicator')")
    for _ in range(40):
        if actions.count('list')>=reads+2:break
        p.wait_for_timeout(50)
    assert actions.count('list')>=reads+2
    click('Ein Fenster')
    click('Papierkorb')
    assert p.get_by_label('Aufbewahrung').input_value()=='0'
    p.get_by_label('Aufbewahrung').select_option('30')
    p.once('dialog',lambda d:d.accept())
    with p.expect_response('**/storage/files'):
        click('Speichern')
    assert retention=={'1':30}
    click('Zurück')
    p.keyboard.press('Escape')
    def entry(name):return p.get_by_role('button',name=name,exact=True)
    entry('Bergsee.jpg').click()
    entry('Notizen.txt').click(modifiers=['Shift'])
    assert p.locator('.row.checked').count()==3
    entry('Küste.jpg').click(modifiers=['Meta'])
    assert p.locator('.row.checked').count()==2
    p.keyboard.press('Meta+a')
    assert p.locator('.row.checked').count()==7
    p.keyboard.press('Escape')
    entry('Küste.jpg').click()
    p.keyboard.press('F2')
    assert p.get_by_role('dialog').get_by_role('textbox',name='Name').input_value()=='Küste.jpg'
    p.keyboard.press('Escape')
    p.get_by_role('dialog').wait_for(state='hidden')
    entry('Küste.jpg').click(button='right')
    popup=p.get_by_role('group',name='Dateiaktionen')
    popup.get_by_text('Ausschneiden').wait_for()
    p.screenshot(path=out/'kontext.png')
    p.keyboard.press('Escape')
    popup.wait_for(state='hidden')
    entry('Küste.jpg').drag_to(entry('Urlaub'))
    dragdialog=p.get_by_role('dialog')
    assert dragdialog.get_by_label('Zielordner').input_value()=='1'
    dragdialog.get_by_text('Urlaub',exact=True).first.wait_for(state='attached')
    click('Schließen')
    entry('Küste.jpg').drag_to(entry('Dokumente'))
    assert dragdialog.get_by_label('Zielordner').input_value()=='2'
    click('Schließen')
    p.get_by_label('Dateien suchen').fill('Küste')
    p.keyboard.press('Control+a')
    assert not p.locator('.row.checked').count()
    p.get_by_label('Dateien suchen').fill('')
    click('Kacheln')
    capture('kacheln')
    click('Liste')
    p.get_by_label('Dateien suchen').fill('Küste')
    assert not p.get_by_text('Bergsee.jpg',exact=True).count()
    p.get_by_label('Dateien suchen').fill('')
    p.get_by_label('Küste.jpg auswählen').check()
    click('Verschieben nach …')
    dialog=p.get_by_role('dialog')
    assert dialog.get_by_label('Bei gleichem Namen').locator('option').all_text_contents()==['Beide behalten','Überspringen','Nachfragen','Identische überspringen, sonst beide behalten']
    for width,title in [(1320,'breit'),(375,'schmal')]:
        p.set_viewport_size(dict(width=width,height=920))
        assert dialog.evaluate('e=>e.scrollWidth<=e.clientWidth')
        dialog.screenshot(path=out/('verschieben-'+title+'.png'))
    with p.expect_response('**/storage/transfers'):
        click('Verschieben')
    p.get_by_role('button',name='Ausschneiden',exact=True).wait_for(state='detached')
    p.set_viewport_size(dict(width=1320,height=900))
    p.get_by_label('Küste.jpg auswählen').check()
    p.keyboard.press('Control+x')
    entry('Einfügen (1)').wait_for()
    click('Dokumente')
    p.locator('.entry:enabled').first.wait_for()
    with p.expect_response('**/storage/transfers'):
        p.keyboard.press('Control+v')
    p.get_by_role('button',name='Einfügen (1)',exact=True).wait_for(state='detached')
    p.locator('aside').get_by_role('button',name='Fotos',exact=True).click()
    assert actions.count('move')==2,actions
    p.get_by_label('Küste.jpg auswählen').check()
    click('Kopieren nach …')
    dialog.get_by_label('Unterordner').select_option('Urlaub')
    for width,title in [(1320,'breit'),(375,'schmal')]:
        p.set_viewport_size(dict(width=width,height=920))
        assert dialog.evaluate('e=>e.scrollWidth<=e.clientWidth')
        dialog.screenshot(path=out/('transfer-'+title+'.png'))
    assert dialog.get_by_label('Bei gleichem Namen').input_value()=='keep'
    dialog.get_by_label('Bei gleichem Namen').select_option('skip')
    dialog.get_by_role('button',name='Kopieren',exact=True).click()
    p.get_by_role('button',name='Kopieren · 42 %').wait_for()
    assert 'transfer' in actions
    p.set_viewport_size(dict(width=1320,height=900))
    p.get_by_label('Küste.jpg auswählen').check()
    p.keyboard.press('Meta+c')
    click('Urlaub')
    click('Einfügen (1)')
    assert p.get_by_label('Bei gleichem Namen').count()==0 or p.get_by_label('Bei gleichem Namen').input_value()=='keep'
    click('Favorit')
    click('+ Ordner')
    p.get_by_role('dialog').get_by_label('Name').fill('Sommer')
    p.get_by_role('dialog').get_by_role('button',name='Neuer Ordner').click()
    p.get_by_text('Leerer Ordner').wait_for()
    p.locator('input[type=file]').set_input_files(dict(name='test.txt',mimeType='text/plain',buffer=b'abc'))
    p.get_by_text('Leerer Ordner').wait_for()
    click('Freigaben')
    p.evaluate("Object.defineProperty(navigator,'clipboard',{value:{writeText:async t=>window.copied=t}})")
    for name,value in [('Windows',r'\\nexos.test\Fotos'),('macOS','smb://nexos.test/Fotos'),('Linux','//nexos.test/Fotos')]:
        click(name+'-Pfad kopieren')
        assert p.evaluate('window.copied')==value
    p.get_by_label('Time Machine').check()
    capture('rechte')
    p.get_by_label('nx_max',exact=False).select_option('deny')
    click('Rechte speichern')
    p.get_by_text('Gespeichert',exact=True).wait_for()
    click('Dateikonten')
    capture('konten')
    click('SMB')
    capture('smb')
    click('NFS')
    p.get_by_label('Erlaubte Rechner').fill('192.168.1.25\n192.168.2.0/24')
    click('NFS-Regel speichern')
    click('NFS-Pfad kopieren')
    assert p.evaluate('window.copied')=='nexos.test:/Fotos'
    capture('nfs')
    info['active']=True
    click('Aktualisieren')
    p.get_by_text('SMB aktiv',exact=True).wait_for()
    click('Verbindungen')
    p.get_by_text('Fotos/Urlaub/Bergsee.jpg').wait_for()
    capture('verbindungen')
    assert all(op in actions for op in ['upload','mkdir','policy']) and actions.count('transfer')==2,actions
    p.goto('http://nexos.test/#/overview')
    card=p.get_by_role('region',name='Aktive Aufträge')
    card.get_by_role('progressbar').wait_for()
    assert card.get_by_role('progressbar').get_attribute('aria-valuenow')=='42'
    for width,title in [(1320,'breit'),(375,'schmal')]:
        p.set_viewport_size(dict(width=width,height=920))
        assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
        p.screenshot(path=out/('auftraege-'+title+'.png'))
    p.evaluate('''() => window.jobsFeed.dispatchEvent(new MessageEvent('job',{data:JSON.stringify({id:75,kind:'files.copy',state:'running',resumable:true,user_id:1,progress:81,created_at:'2026-12-21T11:00:00Z'})}))''')
    card.get_by_text('81 %').wait_for()
    p.evaluate('''() => window.jobsFeed.dispatchEvent(new MessageEvent('job',{data:JSON.stringify({id:76,kind:'files.copy',state:'running',resumable:true,user_id:1,progress:34,message:'68 / 200 MiB · 12 MiB/s · ca. 11s',created_at:'2026-12-21T11:00:00Z'})}))''')
    p.locator('.indicator').click()
    panel=p.get_by_role('region',name='Laufende Aufträge')
    panel.get_by_text('Kopieren · 2 Einträge').wait_for()
    for width,title in [(1320,'breit'),(375,'schmal')]:
        p.set_viewport_size(dict(width=width,height=920))
        assert panel.evaluate('e=>e.scrollWidth<=e.clientWidth')
        panel.screenshot(path=out/('aktivitaet-'+title+'.png'))
    p.keyboard.press('Escape')
    p.evaluate('''() => window.jobsFeed.dispatchEvent(new MessageEvent('job',{data:JSON.stringify({id:76,kind:'files.copy',state:'done',progress:100,created_at:'2026-12-21T11:00:00Z'})}))''')
    p.get_by_role('button',name='Kopieren · 81 %').click()
    p.get_by_role('region',name='Laufende Aufträge').get_by_text('Alle anzeigen').click()
    p.get_by_role('heading',name='Aufträge').wait_for()
    click('Pausieren')
    p.get_by_text('Pausiert',exact=True).wait_for()
    for width,title in [(1320,'breit'),(375,'schmal')]:
        p.set_viewport_size(dict(width=width,height=920))
        assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
        p.screenshot(path=out/('pause-'+title+'.png'))
    click('Fortsetzen')
    p.get_by_role('button',name='Pausieren').wait_for()
    p.evaluate('''() => window.jobsFeed.dispatchEvent(new MessageEvent('job',{data:JSON.stringify({id:75,kind:'files.copy',needs_decision:true,message:'Dateikonflikt',state:'paused',resumable:true,user_id:1,progress:81,created_at:'2026-12-21T11:00:00Z'})}))''')
    click('Entscheiden')
    dialog.get_by_label('Aktion').select_option('newer')
    dialog.get_by_role('checkbox').check()
    for width,title in [(1320,'breit'),(375,'schmal')]:
        p.set_viewport_size(dict(width=width,height=920))
        assert dialog.evaluate('e=>e.scrollWidth<=e.clientWidth')
        dialog.screenshot(path=out/('konflikt-'+title+'.png'))
    click('Übernehmen')
    dialog.wait_for(state='hidden')
    assert 'resolved' in actions
    p.get_by_role('button',name='Pausieren').wait_for()
    p.evaluate('''() => window.jobsFeed.dispatchEvent(new MessageEvent('job',{data:JSON.stringify({id:75,kind:'files.copy',state:'done',progress:100,created_at:'2026-12-21T11:00:00Z'})}))''')
    p.get_by_role('button',name='Kopieren · 81 %').wait_for(state='detached')
    p.goto('http://nexos.test/#/files')
    p.get_by_label('Urlaub auswählen').check()
    click('Kopieren nach …')
    assert dialog.get_by_label('Bei gleichem Namen').locator('option').all_text_contents()==['Beide behalten','Überspringen','Zusammenführen']
    dialog.get_by_label('Bei gleichem Namen').select_option('merge')
    assert dialog.get_by_label('Gleichnamige Dateien').input_value()=='ask'
    for width,title in [(1320,'breit'),(375,'schmal')]:
        p.set_viewport_size(dict(width=width,height=920))
        assert dialog.evaluate('e=>e.scrollWidth<=e.clientWidth')
        dialog.screenshot(path=out/('zusammenfuehren-'+title+'.png'))
    with p.expect_response('**/storage/transfers'):
        dialog.get_by_role('button',name='Kopieren',exact=True).click()
    assert 'merged' in actions
    me['isAdmin']=False
    p.reload()
    p.get_by_role('navigation',name='Hauptnavigation').wait_for()
    assert not p.locator('a[href="#/files"]').count()
    assert not errors,errors
    browser.close()
    print('Dateidienste erfolgreich')
