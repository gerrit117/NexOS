"""Archiv unabhängig von der alten Systemdatenbank finden, prüfen und als Datei wiederherstellen."""
import json
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

inventory=json.loads(Path(__file__).with_name('storage_vm.json').read_text())
inventory.update(canCheck=True)
name='NexOS-20261231-123000-0123456789abcdef'
data={'/me':dict(isAdmin=True,username='Anna',permissions=[]),'/setup/status':{},
      '/navigation':dict(items=[]),'/notifications':[], '/notifications/summary':{},
      '/storage':inventory,'/storage/options':dict(drives=[],pools=[]),
      '/storage/archives':[dict(device='sda1',identity='archive',mount='/mnt/Archiv',names=[name],partial=1)]}
requests=[]
def respond(route):
    path=urlparse(route.request.url).path
    if not path.startswith('/api/v1/'):
        return route.fulfill(path='web/dist'+('/index.html' if path=='/' else path))
    if route.request.method=='POST':
        body=route.request.post_data_json
        assert body['source']=='archive' and body['archive']==name
        if path.endswith('/archives'):
            if body['password']=='eHh4eHh4eHh4eHh4':
                return route.fulfill(status=409,json=dict(error='Archiv oder Passwort ungültig.'))
            return route.fulfill(json=dict(manifest=dict(size=256*2**30,sha256='a'*64,sector=512),
                targets=[dict(identity='other',device='sdc1',mount='/mnt/Transfer',free=512*2**30)]))
        requests.append(body)
        return route.fulfill(status=202,json={'id':95})
    return route.fulfill(json=data.get(path[7:],{}))

with sync_playwright() as pw:
    browser=pw.chromium.launch()
    for width,title in [(1320,'breit'),(375,'schmal'),(320,'klein')]:
        page=browser.new_page(viewport=dict(width=width,height=890))
        page.set_default_timeout(4500)
        page.route('**/*',respond)
        page.goto('https://nexos.test/#/storage')
        page.get_by_role('button',name='Laufwerksarchive').click()
        dialog=page.get_by_role('dialog',name='Laufwerksarchive')
        dialog.get_by_text(name).click()
        field=dialog.locator('input[type=password]')
        field.fill('x'*12)
        dialog.get_by_text('Archiv öffnen').click()
        dialog.get_by_text('Archiv oder Passwort ungültig.').wait_for()
        assert field.input_value()==''
        field.fill('demo-for-archive')
        dialog.get_by_text('Archiv öffnen').click()
        dialog.get_by_text('SHA-256').click()
        assert field.input_value()==''
        dialog.locator('select').select_option('other')
        field.fill('demo-for-archive')
        assert dialog.get_by_text('Abbilddatei erstellen').is_disabled()
        dialog.get_by_label('Zur Bestätigung',exact=False).fill('sdc1')
        assert dialog.evaluate('e=>e.scrollWidth<=e.clientWidth')
        if width>320:
            dialog.screenshot(path=f'docs/screenshots/storage/archivdatei-{title}.png')
        if width==320:
            dialog.locator('select').select_option('')
            dialog.get_by_text('Archiv prüfen').click()
        else:
            dialog.get_by_text('Abbilddatei erstellen').click()
        dialog.get_by_text('Fortschritt anzeigen').wait_for()
        assert requests[-1]['digest']=='a'*64 and requests[-1]['confirm']==('' if width==320 else 'sdc1')
        page.close()
    browser.close()
