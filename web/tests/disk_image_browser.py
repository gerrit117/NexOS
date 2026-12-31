"""Vorschau mit zwei unabhängigen Zielen, Platzmangel und Gerätewechsel."""
import json
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

inventory=json.loads(Path(__file__).with_name('storage_vm.json').read_text())
inventory.update(canCheck=True)
data={'/me':dict(isAdmin=True,username='Anna',permissions=[]),'/setup/status':{},
      '/navigation':dict(items=[]),'/notifications':[], '/notifications/summary':{},
      '/storage':inventory,'/storage/options':dict(drives=[],pools=[])}
disk=inventory['disks'][0]
disk.update(system=False,kname='nvme0n1',name='nvme0n1',kind='NVMe',size=512*2**30,children=[])
def respond(route):
    path=urlparse(route.request.url).path
    if not path.startswith('/api/v1/'):
        return route.fulfill(path='web/dist'+('/index.html' if path=='/' else path))
    if route.request.method=='POST':
        assert path=='/api/v1/storage/images'
        body=route.request.post_data_json
        assert body['confirm']=='nvme0n1' and body['target']=='ok' and body['source']=='source'
        return route.fulfill(status=202,json={'id':95})
    assert route.request.method=='GET'
    return route.fulfill(json=data.get(path[7:],{}))

with sync_playwright() as pw:
    browser=pw.chromium.launch()
    for width,title in [(1320,'breit'),(375,'schmal'),(320,'klein')]:
        plan=dict(device='nvme0n1',identity='source',size=512*2**30,required=538*2**30,
            parts=[dict(device='nvme0n1p1',size=500*2**30,format='btrfs'),dict(device='nvme0n1p2',size=12*2**30,format='')],
            targets=[dict(identity='ok',device='sdc1',mount='/mnt/Archiv',free=920*2**30),
                     dict(identity='small',device='sdd1',mount='/mnt/Transfer',free=128*2**30,blocked='Zu wenig Platz')])
        data['/storage/images']=[plan]
        page=browser.new_page(viewport=dict(width=width,height=890))
        page.set_default_timeout(4500)
        page.route('**/*',respond)
        page.goto('https://nexos.test/#/storage')
        page.locator('summary').first.click()
        page.get_by_text('Laufwerksabbild prüfen').first.click()
        dialog=page.get_by_role('dialog',name='Laufwerksabbild')
        dialog.get_by_text('Zu wenig Platz').wait_for()
        assert 'Unbekannt' in dialog.inner_text()
        assert dialog.evaluate('e=>e.scrollWidth<=e.clientWidth')
        if width>320:
            dialog.screenshot(path=f'docs/screenshots/storage/abbild-{title}.png')
        dialog.get_by_role('radio').first.check()
        dialog.get_by_label('Archivpasswort').fill('synthetic-example')
        dialog.get_by_label('Passwort wiederholen').fill('different')
        dialog.get_by_label('Zur Bestätigung',exact=False).fill('nvme0n1')
        assert dialog.get_by_text('Abbild sichern').is_disabled()
        dialog.get_by_label('Passwort wiederholen').fill('synthetic-example')
        assert dialog.evaluate('e=>e.scrollWidth<=e.clientWidth')
        if width>320:
            dialog.screenshot(path=f'docs/screenshots/storage/abbild-sichern-{title}.png')
        dialog.get_by_text('Abbild sichern').click()
        dialog.get_by_text('Fortschritt anzeigen').wait_for()
        assert not dialog.locator('input[type=password]').count()
        dialog.get_by_text('Schließen').click()
        page.get_by_text('Laufwerksabbild prüfen').first.click()
        dialog.get_by_text('Zu wenig Platz').wait_for()
        plan['identity']='other'
        dialog.get_by_text('Aktualisieren').click()
        dialog.get_by_text('Laufwerk geändert.',exact=False).wait_for()
        dialog.get_by_text('Schließen').click()
        page.close()
    browser.close()
