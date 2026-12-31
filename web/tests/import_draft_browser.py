"""Fortsetzen nach Umnummerierung, fehlendes Gerät und konkurrierender Entwurf."""
import json
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

inventory=json.loads(Path(__file__).with_name('storage_vm.json').read_text())
inventory.update(canCheck=True)
data={'/me':dict(isAdmin=True,username='Anna',permissions=[]),'/setup/status':{},
      '/navigation':dict(items=[]),'/notifications':[], '/notifications/summary':{},
      '/storage':inventory,'/storage/options':dict(drives=[],pools=[])}
writes=[]
def respond(route):
    path=urlparse(route.request.url).path
    if not path.startswith('/api/v1/'):
        return route.fulfill(path='web/dist'+('/index.html' if path=='/' else path))
    key=path[7:]
    if key=='/storage/import-draft':
        if route.request.method=='PUT':
            q=route.request.post_data_json
            if q['revision']!=saved['revision']:
                return route.fulfill(status=409,json=dict(error='Entwurf wurde geändert.'))
            saved.update(revision=saved['revision']+1,draft=q.get('draft'))
            writes.append(q)
        return route.fulfill(json=saved)
    assert route.request.method=='GET'
    return route.fulfill(json=data.get(key,{}))

with sync_playwright() as pw:
    browser=pw.chromium.launch()
    for width,title in [(1320,'breit'),(375,'schmal'),(320,'klein')]:
        saved=dict(revision=0,draft=None)
        inventory['candidates']=[dict(disk='sdb',device='sdb1',identity='stable',uuid='example',layer='LUKS',
            size=12*10**12,blocked='',open=False,pool='')]
        page=browser.new_page(viewport=dict(width=width,height=890))
        page.set_default_timeout(4500)
        page.route('**/*',respond)
        page.goto('https://nexos.test/#/storage')
        def click(label):
            page.get_by_role('button',name=label,exact=True).click()
        click('Import vorbereiten')
        page.get_by_label('Anderes ZFS-System').check()
        click('Geräte anzeigen')
        page.get_by_role('checkbox').check()
        click('Speichern und schließen')
        page.get_by_role('button',name='Import vorbereiten').wait_for()
        assert writes[-1]==dict(revision=0,draft=dict(source='zfs',identities=['stable']))
        inventory['candidates'][0].update(device='sdc1',disk='sdc')
        page.reload()
        click('Import vorbereiten')
        wizard=page.get_by_role('region',name='Importvorprüfung')
        wizard.get_by_text('Auswahl fortsetzen').wait_for()
        if width>320:
            wizard.screenshot(path=f'docs/screenshots/storage/entwurf-{title}.png')
        saved['recovery']=dict(state='managed',message='Pool bereits übernommen.',blocked=True)
        page.reload()
        click('Import vorbereiten')
        wizard.get_by_text('Pool bereits übernommen.').wait_for()
        assert wizard.get_by_text('Auswahl fortsetzen').is_disabled()
        if width>320:
            wizard.screenshot(path=f'docs/screenshots/storage/wiederaufnahme-{title}.png')
        saved['recovery']=dict(state='retry',message='Poolsuche erneut starten.',blocked=False)
        click('Status prüfen')
        wizard.get_by_text('Poolsuche erneut starten.').wait_for()
        click('Auswahl fortsetzen')
        assert wizard.get_by_role('checkbox').is_checked()
        assert '/dev/sdc1' in wizard.inner_text()
        saved['revision']+=1
        click('Speichern und schließen')
        click('Entwurf ersetzen')
        wizard.get_by_text('Entwurf wurde geändert.').wait_for()
        inventory['candidates'][0].update(blocked='Systemlaufwerk')
        page.reload()
        click('Import vorbereiten')
        wizard.get_by_text('Gerät 1 · /dev/sdc1 · Systemlaufwerk').wait_for()
        inventory['candidates']*=2
        page.reload()
        click('Import vorbereiten')
        wizard.get_by_text('Gerät 1 · Kennung mehrfach vorhanden').wait_for()
        if width>320:
            wizard.screenshot(path=f"docs/screenshots/storage/konflikt-{title}.png")
        inventory['candidates']=[]
        page.reload()
        click('Import vorbereiten')
        wizard.get_by_text('Gerät 1 · Nicht gefunden').wait_for()
        assert wizard.get_by_text('Auswahl fortsetzen').is_disabled()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        click('Verwerfen')
        click('Entwurf verwerfen')
        wizard.get_by_text('Auswahl fortsetzen').wait_for(state='detached')
        assert saved['draft'] is None
        page.close()
    browser.close()
