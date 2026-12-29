"""Browserprüfung mit dem lesenden Inventar der NexOS-Entwicklungs-VM."""
import json, os
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

data=json.loads(Path(__file__).with_name('storage_vm.json').read_text())
me=dict(username='Anna',isAdmin=True,permissions=[])
api={'/setup/status':{},'/me':me,'/navigation':dict(items=[]),'/notifications':[],
     '/storage/options':dict(drives=[],pools=[]),'/notifications/summary':{},'/storage':data}
data['stats']=[dict(name='nexdata',size=213674622976,alloc=6838286848,free=206836336128,readonly=False,groups=['Einzellaufwerk'],errors='0')]
calls=[]
actions=[]
errors=[]
code=200

def answer(route):
    path=urlparse(route.request.url).path
    if path.startswith('/api/v1/'):
        key=path[7:]
        if key=='/storage/manage':
            body=route.request.post_data_json
            assert body['confirm']==body['op']+' '+body['name']
            actions.append(body['op'])
            if body['op']=='impact':return route.fulfill(json=impact)
            if body['op']=='detach':
                assert body['revision']==impact['revision']
                row.update(maintenance=True,state='pending')
            if body['op']=='reconnect':row.update(maintenance=False,state='ready')
            if body['op']=='plan':
                assert body['prune'] and body['rule']==dict(every='daily',hour=2,keep=7)
            if body['op']=='recover':
                assert body['snapshotId']=='111' and body['child']=='Probe'
            if body['op']=='scrubPlan':
                assert body['rule']==dict(every='weekly',hour=2,keep=0)
            if body['op']=='resume':
                assert body['key']=='dGVzdA==' and body['datasetId']=='123' and not body['remember']
            if body['op']=='import':
                assert body['input']['guid']=='42' and body['input']['identities']=={'sdc1':'c'*64}
                return route.fulfill(json=dict(name='archiv',guid='42',count=1,checked=True,groups=['Einzellaufwerk'],datasets=2,encrypted=0))
            return route.fulfill(json=True)
        if key=='/storage/check':
            body=route.request.post_data_json
            assert route.request.method=='POST' and body['key']=='dGVzdA=='
            assert body['identities']=={'sdc1':'c'*64}
            assert (body['guid'],body['confirm']) in [('',''),('42','archiv')]
            return route.fulfill(json=dict(name='archiv',guid='42',count=1,checked=bool(body['guid']),groups=['Einzellaufwerk'],datasets=2,encrypted=0))
        if key=='/storage':
            calls.append(route.request.method)
            if code!=200:
                return route.fulfill(status=code,json={'error':'nicht verfügbar'})
        return route.fulfill(status=200 if key in api else 404,json=api.get(key,{}))
    if path=='/':
        return route.fulfill(path='web/dist/index.html',headers={'Content-Security-Policy':"default-src 'self'; style-src 'self'; script-src 'self'; object-src 'none'"})
    return route.fulfill(path='web/dist'+path)

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    page=browser.new_page()
    page.set_default_timeout(4000)
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.route('**/*',answer)
    page.goto('http://nexos.test/#/storage')
    page.get_by_text('ONLINE',exact=True).wait_for()
    assert page.get_by_text('Systemlaufwerk',exact=True).count()==1
    assert page.locator('article').count()==3
    out=Path('docs/screenshots/storage')
    out.mkdir(parents=True,exist_ok=True)
    for width,title in [(1320,'breit'),(375,'schmal')]:
        page.set_viewport_size(dict(width=width,height=950))
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.screenshot(path=out/('speicher-'+title+'.png'),full_page=True)
    original=data['disks'][0]
    part='aaaabbbb-cccc-4000-8000-0123456789ab'
    data['disks'][0]=dict(original,wwn='0x0000000000000001',pttype='gpt',identityConflict=True,
        children=[dict(original['children'][0],boot=True,mountpoint='/run/live/medium',
            partuuid=part,uuid='11112222-3333-4444-8555-123456789abc')])
    page.reload()
    page.get_by_text('Gerätekennung mehrfach vorhanden').wait_for()
    page.get_by_label('Datenträger suchen').fill(part.upper())
    assert page.get_by_role('region',name='Datenträger',exact=True).locator('article').count()==1
    page.locator('summary').first.click()
    page.get_by_text(part,exact=True).wait_for()
    page.get_by_text('Bootmedium',exact=False).wait_for()
    for width,title in [(1320,'breit'),(320,'schmal')]:
        page.set_viewport_size(dict(width=width,height=950))
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.locator('article').first.screenshot(path=out/('kennung-'+title+'.png'))
    page.set_viewport_size(dict(width=375,height=950))
    data['disks'][0]=original
    page.get_by_text('Nicht verfügbar').first.wait_for()
    page.get_by_label('Datenträger suchen').fill('nexdata')
    assert page.locator('summary').count()==1
    assert not page.get_by_text('/dev/vda',exact=True).count()
    code=503
    page.get_by_role('button',name='Aktualisieren').click()
    page.get_by_text('Letzter gelesener Stand',exact=False).wait_for()
    code=403
    page.get_by_role('button',name='Aktualisieren').click()
    page.locator('article').first.wait_for(state='detached')
    assert calls==['GET']*4
    me.update(isAdmin=False,permissions=[])
    page.reload()
    page.get_by_role('heading',name='Profil',exact=False).first.wait_for()
    assert not page.locator('a[href="#/storage"]').count() and len(calls)==4
    code=200
    me.update(permissions=['storage.read'])
    page.goto('about:blank')
    page.goto('http://nexos.test/#/storage')
    page.get_by_text('ONLINE',exact=True).wait_for()
    def click(name):
        page.get_by_role('button',name=name,exact=True).click()
    click('Import vorbereiten')
    click('Geräte anzeigen')
    assert page.get_by_role('checkbox').first.is_disabled()
    assert page.get_by_role('button',name='Auswahl prüfen').is_disabled()
    # Synthetischer Importbestand, keine echten Kennungen oder Schlüssel.
    data['candidates']=[dict(disk='sd'+c,device='sd'+c+'1',identity=c*64,layer='LUKS',size=12*10**12,
        uuid='00000000-0000-4000-8000-00000000000'+str(i),open=i==0,pool='archiv' if i==0 else '',blocked='') for i,c in enumerate('bcdefghi')]
    data['disks']=[data['disks'][0]]+[dict(data['disks'][1],name=c['disk'],kname=c['disk'],kind='HDD',tran='sata',size=c['size'],pools=[],children=[dict(name=c['device'],kname=c['device'],fstype='crypto_LUKS',type='part',size=c['size'])]) for c in data['candidates']]
    data['pools']=[]
    page.reload()
    click('Import vorbereiten')
    click('Geräte anzeigen')
    wizard=page.get_by_role('region',name='Importvorprüfung')
    lock=wizard.get_by_role('button',name='LUKS gesperrt · sdc1')
    click('UUIDs anzeigen')
    assert wizard.locator('code').count()==8
    click('UUIDs ausblenden')
    # Tab erreicht das Symbol ohne die Auswahl zu ändern.
    wizard.get_by_role('checkbox').nth(1).focus()
    page.keyboard.press('Tab')
    wizard.get_by_role('tooltip').get_by_text('LUKS gesperrt').wait_for()
    page.keyboard.press('Escape')
    wizard.get_by_role('tooltip').wait_for(state='detached')
    lock.hover()
    wizard.get_by_role('tooltip').get_by_text('LUKS gesperrt').wait_for()
    lock.focus()
    lock.press('Escape')
    wizard.get_by_role('tooltip').wait_for(state='detached')
    lock.click()
    wizard.get_by_role('tooltip').wait_for()
    assert not page.get_by_role('checkbox').nth(1).is_checked()
    lock.click()
    wizard.get_by_role('tooltip').wait_for(state='detached')
    assert wizard.get_by_role('button',name='LUKS entsperrt · sdb1').count()==1
    assert 'LUKS geschlossen' not in wizard.inner_text()
    for box in page.get_by_role('checkbox').all():
        box.check()
    assert not page.locator('input[type=password],input[type=file]').count()
    for width,title in [(1320,'breit'),(375,'schmal')]:
        page.set_viewport_size(dict(width=width,height=950))
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.screenshot(path=out/('unraid-'+title+'.png'),full_page=True)
    page.set_viewport_size(dict(width=1320,height=950))
    wizard.scroll_into_view_if_needed()
    lock.hover()
    wizard.get_by_role('tooltip').wait_for()
    wizard.screenshot(path=out/'schloss.png')
    click('Auswahl prüfen')
    page.get_by_text('8 ausgewählt · 7 noch zu entsperren').wait_for()
    click('Fertig')
    data['canCheck']=True
    page.reload()
    click('Import vorbereiten')
    click('Geräte anzeigen')
    wizard.get_by_role('checkbox').nth(1).check()
    click('Auswahl prüfen')
    password=wizard.locator('[type=password]')
    password.fill('test')
    click('Entsperren und Pool suchen')
    confirm=wizard.get_by_label('Poolname zur Bestätigung')
    confirm.wait_for()
    assert not password.input_value()
    assert wizard.get_by_text('Prüfimport starten').is_disabled()
    confirm.fill('archiv')
    wizard.screenshot(path=out/'pruefimport.png')
    password.fill('test')
    click('Prüfimport starten')
    wizard.get_by_text('Prüfung abgeschlossen',exact=False).wait_for()
    assert not password.count()
    click('Übernahme vorbereiten')
    confirm.fill('archiv')
    password.fill('test')
    click('Mit Schreibzugriff übernehmen')
    wizard.get_by_text('Pool übernommen',exact=False).wait_for()
    click('Fertig')
    data['canCheck']=False
    # Simulierte Messwerte für SATA und NVMe.
    a,b=data['disks'][1:3]
    data.update(candidates=[],disks=[a,b])
    a.update(model='Datenplatte',temperature=36,children=[],smart=dict(state='warning',at=data['at'],hours=18634,cycles=128,reallocated=4,pending=2,offline=0))
    b.update(model='System-SSD',kind='NVMe',tran='nvme',kname='nvme0n1',system=True,temperature=41,children=[],smart=dict(state='passed',at=data['at'],mediaErrors=0,critical=0,used=8,spare=100))
    page.reload()
    page.get_by_text('SMART · Warnung').wait_for()
    page.get_by_text('SMART · OK').wait_for()
    for summary in page.locator('summary').all():
        summary.click()
    page.get_by_text('Schwebende Sektoren').wait_for()
    page.get_by_text('8 %',exact=True).wait_for()
    for width,title in [(1320,'breit'),(375,'schmal')]:
        page.set_viewport_size(dict(width=width,height=950))
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.screenshot(path=out/('smart-'+title+'.png'),full_page=True)
    from datetime import datetime,timezone,timedelta
    import math
    now=datetime.now(timezone.utc)
    a['smart']['id']='b'*64
    api['/storage/history']=[dict(at=(now-timedelta(minutes=i*10)).isoformat(),temperature=round(36+3*math.sin(i/9)),pending=0 if i>52 else 2) for i in range(200)]
    page.reload()
    page.get_by_text('SMART-Verlauf',exact=True).click()
    page.get_by_text('Max. 39 °C').wait_for()
    page.get_by_label('Zeitraum').select_option(label='7 Tage')
    page.get_by_label('Messwert',exact=True).select_option(label='Schwebende Sektoren')
    page.get_by_text('Max. 2',exact=True).wait_for()
    page.get_by_label('Messzeitpunkt').press('Home')
    page.get_by_label('Messwert',exact=True).select_option(label='Temperatur')
    for width,title in [(1320,'breit'),(375,'schmal')]:
        page.set_viewport_size(dict(width=width,height=950))
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.screenshot(path=out/('verlauf-'+title+'.png'),full_page=True)
    a.update(temperature=None,smart=dict(state='standby',at=data['at']))
    b.update(temperature=None,smart=dict(state='stale',at=data['at']))
    page.reload()
    page.get_by_text('SMART · Standby').wait_for()
    page.get_by_text('SMART · Veraltet').wait_for()
    assert not page.get_by_text('SMART · OK').count()
    assert set(calls)=={'GET'}
    touch=browser.new_page(viewport=dict(width=375,height=820),has_touch=True)
    touch.set_default_timeout(4000)
    touch.route('**/*',answer)
    data['candidates']=[dict(disk='sdb',device='sdb1',layer='LUKS',size=12*10**12,uuid='test',open=False,pool='',blocked='')]
    touch.goto('http://nexos.test/#/storage')
    touch.get_by_role('button',name='Import vorbereiten').tap()
    touch.get_by_role('button',name='Geräte anzeigen').tap()
    region=touch.get_by_role('region',name='Importvorprüfung')
    region.get_by_role('button',name='LUKS gesperrt · sdb1').tap()
    region.get_by_role('tooltip').wait_for()
    assert not region.get_by_role('checkbox').is_checked()
    region.get_by_role('button',name='LUKS gesperrt · sdb1').tap()
    region.get_by_role('tooltip').wait_for(state='detached')
    touch.close()
    me.update(isAdmin=True)
    data.update(canCheck=True,pools=[dict(name='archiv',members=['sd'+c+'1' for c in 'bcdefghi'],state='ONLINE',datasets=[])])
    fs=dict(name='archiv',id='76',used=1000000000,available=14000000000000,limit=0,compression='lz4',root='-',keyState='-',mounted=False,snapshots=['gestern'])
    layout=[dict(label='raidz1-'+str(j)+' · 4 Geräte',state='ONLINE',devices=[dict(path='/dev/sd'+c+'1',state='ONLINE',read_errors='0',write_errors='0',checksum_errors='0') for c in group]) for j,group in enumerate(['bcde','fghi'])]
    data['stats']=[dict(name='archiv',guid='42',health='ONLINE',size=80000000000000,alloc=31000000000000,free=49000000000000,groups=[g['label'] for g in layout],layout=layout,filesystems=[fs])]
    data['disks']=[dict(a,kname='sd'+c,size=10**13,temperature=33+i,children=[dict(name='sd'+c+'1',kname='sd'+c+'1',size=10**13,type='part',fstype='zfs_member')]) for i,c in enumerate('bcdefghi')]
    api['/storage/options']=dict(pools=[dict(name='archiv',guid='42')],drives=[dict(device='sd'+c,serial='DEMO-'+c,seq=str(i+1),size=10**13) for i,c in enumerate('jklm')])
    page.reload()
    click('Pooldetails')
    pools=page.get_by_role('region',name='ZFS-Pools')
    for width,title in [(1320,'breit'),(375,'schmal')]:
        page.set_viewport_size(dict(width=width,height=950))
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        pools.screenshot(path=out/('pool-'+title+'.png'))
    click('Pool erstellen')
    new=page.get_by_role('region',name='Pool erstellen')
    new.get_by_label('Poolname',exact=True).fill('medien')
    new.get_by_role('combobox').select_option('raidz1')
    for i in range(4):new.get_by_role('checkbox').nth(i).check()
    assert new.get_by_role('button').is_disabled()
    new.get_by_label('Poolname zur Bestätigung').fill('medien')
    for width,title in [(1320,'breit'),(375,'schmal')]:
        page.set_viewport_size(dict(width=width,height=950))
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        new.screenshot(path=out/('anlage-'+title+'.png'))
    new.get_by_role('button').click()
    new.wait_for(state='detached')
    click('+ Dataset')
    page.get_by_label('Dataset-Name').fill('daten')
    click('Dataset anlegen')
    click('Snapshot')
    page.get_by_label('Snapshot-Name').fill('heute')
    click('Snapshot erstellen')
    click('+ Gemeinsamer Ordner')
    page.get_by_label('Ordnername').fill('Fotos')
    page.get_by_label('Limit in GiB',exact=False).fill('500')
    page.get_by_label('Symbol').select_option(label='Fotos')
    page.get_by_label('Beschreibung').fill('Familienbilder')
    for width,title in [(1320,'breit'),(375,'schmal')]:
        page.set_viewport_size(dict(width=width,height=950))
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        pools.screenshot(path=out/('ordner-'+title+'.png'))
    click('Gemeinsamen Ordner anlegen')
    page.get_by_label('Ordnername').wait_for(state='detached')
    assert actions==['import','create','dataset','snapshot','folder'],actions
    api['/storage/options']['startup']=[dict(guid='42',name='archiv',state='locked',auto=True,
        keys=[dict(id='123',name='archiv',format='passphrase',saved=False,locked=True)],
        links=[dict(id='234',name='Fotos',dataset='archiv/Fotos',mounted=False,docker=True,smb=True,containers=['immich'])])]
    page.reload()
    start=page.get_by_role('region',name='Poolstart')
    start.get_by_text('immich').wait_for()
    for width,title in [(1320,'breit'),(375,'schmal')]:
        page.set_viewport_size(dict(width=width,height=950))
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        start.screenshot(path=out/('poolstart-'+title+'.png'))
    start.get_by_role('button',name='Entsperren').click()
    dialog=page.get_by_role('dialog')
    assert not dialog.get_by_role('checkbox').is_checked()
    dialog.get_by_label('Passphrase').fill('test')
    dialog.get_by_label('Poolname zur Bestätigung').fill('archiv')
    dialog.get_by_role('button',name='Bestätigen').click()
    dialog.wait_for(state='hidden')
    assert actions[-1]=='resume'
    fs.update(snapshotIds={'gestern':'111'},snapshotBytes=12345678,plan=dict(every='daily',hour=2,keep=0,last=1797818400,next=1797904800))
    data['stats'][0]['scan']=dict(function='SCRUB',state='FINISHED',end_time='1797818400',errors='0')
    page.reload()
    protect=page.get_by_role('group',name='Snapshot-Schutz archiv')
    protect.get_by_role('button',name='Snapshot-Zeitplan').click()
    protect.get_by_label('Letzte Snapshots behalten').fill('7')
    check=protect.get_by_role('checkbox')
    assert not check.is_checked()
    protect.get_by_role('button',name='Zeitplan speichern').click()
    assert actions[-1]=='resume'
    check.check()
    for width,title in [(1320,'breit'),(375,'schmal')]:
        page.set_viewport_size(dict(width=width,height=950))
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        protect.screenshot(path=out/('zeitplan-'+title+'.png'))
    def send(region,button,op):
        region.get_by_role('button',name=button).click()
        region.get_by_role('button',name=button).wait_for(state='detached')
        assert actions[-1]==op
    send(protect,'Zeitplan speichern','plan')
    protect.get_by_role('button',name='Als Klon wiederherstellen').click()
    protect.get_by_label('Neues Dataset').fill('Probe')
    send(protect,'Klon erstellen','recover')
    poolcheck=page.get_by_role('group',name='Poolprüfung archiv')
    poolcheck.get_by_role('button',name='Scrub-Zeitplan').click()
    poolcheck.get_by_label('Intervall').select_option('weekly')
    send(poolcheck,'Zeitplan speichern','scrubPlan')
    poolcheck.get_by_role('button',name='Jetzt prüfen').click()
    send(poolcheck,'Scrub starten','scrub')
    data['stats'][0]['scan'].update(state='SCANNING',examined='4',to_examine='10',errors='1')
    page.reload()
    poolcheck.get_by_text('1 Fehler').wait_for()
    assert poolcheck.get_by_role('button',name='Jetzt prüfen').is_disabled()
    assert poolcheck.get_by_role('progressbar').get_attribute('value')=='40'
    session=dict(user='nx_anna',address='192.168.1.25',share='Fotos')
    row=api['/storage/options']['startup'][0]
    row.update(state='ready',keys=[])
    row['links'][0].update(id=fs['id'],mounted=True,nfs=True,running=['immich'],sessions=[session],trashBytes=10485760)
    fs.update(used=314572800000,available=222298112000,limit=536870912000,mounted=True,folder=dict(icon='Medien',description='Familie',path='/srv/nexos-volumes/76',name='Fotos',docker=True))
    impact=dict(revision='a'*64,folders=[dict(name='Fotos')],smb=True,nfs=True,containers=[dict(name='immich',blocked=False)],sessions=[session],files=[dict(**session,path='Sommer.jpg')])
    api['/jobs']=[dict(kind='files.copy',id=8,progress=35,state='running')]
    page.reload()
    pools.get_by_text('Papierkorb · 10 MiB').wait_for()
    start.get_by_role('button',name='Freigaben aushängen').click()
    dialog.get_by_text('nx_anna · Fotos/Sommer.jpg').wait_for()
    dialog.get_by_text('#8 · Kopieren · 35 %').wait_for()
    assert dialog.get_by_role('button',name='Bestätigen').is_disabled()
    for width,title in [(1320,'breit'),(375,'schmal')]:
        page.set_viewport_size(dict(width=width,height=950))
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        dialog.screenshot(path=out/('wartung-'+title+'.png'))
    impact.update(files=[])
    api['/jobs']=[]
    dialog.get_by_role('button',name='Erneut prüfen').click()
    dialog.get_by_label('Poolname zur Bestätigung').fill('archiv')
    dialog.get_by_role('button',name='Bestätigen').click()
    start.get_by_role('button',name='Freigaben verbinden').click()
    dialog.get_by_label('Poolname zur Bestätigung').fill('archiv')
    dialog.get_by_role('button',name='Bestätigen').click()
    dialog.wait_for(state='hidden')
    assert actions[-4:]==['impact','impact','detach','reconnect'],actions
    for width,title in [(1320,'breit'),(375,'schmal')]:
        page.set_viewport_size(dict(width=width,height=950))
        pools.get_by_role('region',name='Dataset-Verwaltung').screenshot(path=out/('belegung-'+title+'.png'))
    assert not errors,errors
    browser.close()
    print('Speicher erfolgreich')
