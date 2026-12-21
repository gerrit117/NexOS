"""NexOS Dateidienste mit getrennten Testdaten im Browser prüfen."""
from pathlib import Path
from urllib.parse import urlparse
import os
from playwright.sync_api import sync_playwright

out=Path('docs/screenshots/files')
out.mkdir(parents=True,exist_ok=True)
me=dict(username='Anna',isAdmin=True,permissions=[])
api={'/setup/status':{},'/me':me,'/navigation':dict(items=[]),'/notifications':[],'/notifications/summary':{}}
info=dict(users={u:dict(name=u,groups=['Familie'.lower()],disabled=False) for u in ['anna','max']},groups=['familie','studio'],shares=[dict(id=str(i+1),name=n,path='/srv/nexos-volumes/'+str(i+1),description='Gemeinsame Aufnahmen') for i,n in enumerate(['Fotos','Dokumente','Filme','Sicherung'])],rules={'1':dict(smb=True,rights={'g:familie':'ro','u:anna':'rw'})},network=dict(enabled=False,auto=False,server='NEXOS',workgroup='WORKGROUP'),active=False,available=True,effective={'1':dict(anna='rw',max='ro')})
entries=[dict(name=n,directory=i<3,modified='2026-12-20T13:00:00Z',size=i*451981,mode='-rw-------') for i,n in enumerate(['Urlaub','Familie','Rohdaten','Bergsee.jpg','Küste.jpg','Projektplan.pdf','Notizen.txt'])]
actions=[]
def answer(route):
    path=urlparse(route.request.url).path
    if path=='/api/v1/storage/transfers':
        assert route.request.post_data_json==dict(source='1',target='2',path='Küste.jpg',to='Urlaub/Küste.jpg')
        actions.append('transfer')
        return route.fulfill(status=202,json=dict(id=74))
    if path=='/api/v1/storage/files':
        q=route.request.post_data_json
        op=q['op']
        actions.append(op)
        if op=='info':return route.fulfill(json=info)
        if op=='list':return route.fulfill(json=entries if not q['path'] else [])
        if op=='bin':return route.fulfill(json=[])
        if op=='policy':assert q['policy']['rights']['u:max']=='deny'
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
    click('Kacheln')
    capture('kacheln')
    click('Liste')
    p.get_by_label('Dateien suchen').fill('Küste')
    assert not p.get_by_text('Bergsee.jpg',exact=True).count()
    p.get_by_label('Dateien suchen').fill('')
    p.get_by_label('Küste.jpg auswählen').check()
    click('Im Hintergrund kopieren')
    dialog=p.get_by_role('dialog')
    dialog.get_by_label('Unterordner').select_option('Urlaub')
    for width,title in [(1320,'breit'),(375,'schmal')]:
        p.set_viewport_size(dict(width=width,height=920))
        assert dialog.evaluate('e=>e.scrollWidth<=e.clientWidth')
        dialog.screenshot(path=out/('transfer-'+title+'.png'))
    click('Kopie starten')
    p.get_by_role('link',name='Kopierauftrag #74 ansehen').wait_for()
    assert 'transfer' in actions
    p.set_viewport_size(dict(width=1320,height=900))
    p.get_by_label('Küste.jpg auswählen').check()
    click('Kopieren')
    click('Urlaub')
    click('Einfügen (1)')
    click('Favorit')
    click('+ Ordner')
    p.get_by_role('dialog').get_by_label('Name').fill('Sommer')
    p.get_by_role('dialog').get_by_role('button',name='Neuer Ordner').click()
    p.get_by_text('Leerer Ordner').wait_for()
    p.locator('input[type=file]').set_input_files(dict(name='test.txt',mimeType='text/plain',buffer=b'abc'))
    p.get_by_text('Leerer Ordner').wait_for()
    click('Freigaben')
    capture('rechte')
    p.get_by_label('nx_max',exact=False).select_option('deny')
    click('Rechte speichern')
    p.get_by_text('Gespeichert',exact=True).wait_for()
    click('Dateikonten')
    capture('konten')
    click('SMB')
    capture('smb')
    assert all(op in actions for op in ['upload','copy','mkdir','policy']),actions
    me['isAdmin']=False
    p.reload()
    p.get_by_role('navigation',name='Hauptnavigation').wait_for()
    assert not p.locator('a[href="#/files"]').count()
    assert not errors,errors
    browser.close()
    print('Dateidienste erfolgreich')
