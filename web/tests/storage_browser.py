"""Browserprüfung mit dem lesenden Inventar der NexOS-Entwicklungs-VM."""
import json, os
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

data=json.loads(Path(__file__).with_name('storage_vm.json').read_text())
me=dict(username='Anna',isAdmin=True,permissions=[])
api={'/setup/status':{},'/me':me,'/navigation':dict(items=[]),'/notifications':[],
     '/notifications/summary':{},'/storage':data}
calls=[]
errors=[]
code=200

def answer(route):
    path=urlparse(route.request.url).path
    if path.startswith('/api/v1/'):
        key=path[7:]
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
    page.locator('summary').first.click()
    page.get_by_text('Nicht ausgelesen').first.wait_for()
    page.get_by_label('Datenträger suchen').fill('nexdata')
    assert page.locator('summary').count()==1
    assert not page.get_by_text('/dev/vda',exact=True).count()
    code=503
    page.get_by_role('button',name='Aktualisieren').click()
    page.get_by_text('Letzter gelesener Stand',exact=False).wait_for()
    code=403
    page.get_by_role('button',name='Aktualisieren').click()
    page.locator('article').first.wait_for(state='detached')
    assert calls==['GET']*3
    me.update(isAdmin=False,permissions=[])
    page.reload()
    page.get_by_role('heading',name='Profil',exact=False).first.wait_for()
    assert not page.locator('a[href="#/storage"]').count() and len(calls)==3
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
    data['candidates']=[dict(disk='sd'+c,device='sd'+c+'1',layer='LUKS',size=12*10**12,
        uuid='00000000-0000-4000-8000-00000000000'+str(i),open=i==0,pool='archiv' if i==0 else '',blocked='') for i,c in enumerate('bcdefghi')]
    data['disks']=[data['disks'][0]]+[dict(data['disks'][1],name=c['disk'],kname=c['disk'],kind='HDD',tran='sata',size=c['size'],pools=[],children=[dict(name=c['device'],kname=c['device'],fstype='crypto_LUKS',type='part',size=c['size'])]) for c in data['candidates']]
    data['pools']=[]
    page.reload()
    click('Import vorbereiten')
    click('Geräte anzeigen')
    for box in page.get_by_role('checkbox').all():
        box.check()
    assert not page.locator('input[type=password],input[type=file]').count()
    for width,title in [(1320,'breit'),(375,'schmal')]:
        page.set_viewport_size(dict(width=width,height=950))
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.screenshot(path=out/('unraid-'+title+'.png'),full_page=True)
    click('Auswahl prüfen')
    page.get_by_text('8 ausgewählt · 7 noch zu entsperren').wait_for()
    click('Fertig')
    assert set(calls)=={'GET'}
    assert not errors,errors
    browser.close()
    print('Speicher erfolgreich')
