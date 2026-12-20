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
    assert not errors,errors
    browser.close()
    print('Speicher erfolgreich')
