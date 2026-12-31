"""Storage role editor with simulated inventory and conflicting writes."""
import json
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

out=Path('docs/screenshots/storage')
out.mkdir(exist_ok=True,parents=True)
inventory=json.loads(Path(__file__).with_name('storage_vm.json').read_text())
inventory.update(canCheck=True)
data={'/me':dict(isAdmin=True,username='Anna',permissions=[]),'/setup/status':{},
      '/navigation':dict(items=[]),'/notifications':[], '/notifications/summary':{},
      '/storage':inventory,'/storage/options':dict(drives=[],pools=[])}
calls=[]

def respond(route):
    path=urlparse(route.request.url).path
    if not path.startswith('/api/v1/'):
        return route.fulfill(path='web/dist'+('/index.html' if path=='/' else path))
    key=path[7:]
    if key=='/storage/roles':
        calls.append(route.request.method)
        if route.request.method=='PUT':
            q=route.request.post_data_json
            if q['revision']!=plan['revision']:
                return route.fulfill(status=409,json=dict(error='Zuordnung wurde inzwischen geändert.'))
            target=next(t for t in plan['targets'] if t['id']==q['id'])
            target['roles']=q['roles']
            target['reserveMiB']=q.get('reserveMiB',0)
            plan['revision']+=1
        return route.fulfill(json=plan)
    return route.fulfill(json=data.get(key,{}))

with sync_playwright() as pw:
    browser=pw.chromium.launch()
    for width,title,theme in [(1320,'breit','light'),(375,'schmal','dark'),(320,'klein','light')]:
        plan=dict(revision=0,targets=[
            dict(id='fs:01',name='/',kind='ext4',system=True,free=32*2**30,roles=[]),
            dict(id='pool:42',name='Cache',kind='ZFS-Pool',free=802*2**30,roles=[]),
            dict(id='dataset:42:11',name='Filme · Daten/Filme',kind='Freigabe',roles=['library']),
            dict(id='pool:143',name='Archiv',kind='ZFS-Pool',blocked='Nicht verfügbar',roles=['archive'])])
        page=browser.new_page(viewport=dict(width=width,height=890),color_scheme=theme)
        page.set_default_timeout(4500)
        page.route('**/*',respond)
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.goto('http://nexos.test/#/storage')
        page.get_by_role('button',name='Speicherrollen').click()
        d=page.get_by_role('dialog')
        d.get_by_text('Zuweisen').first.click()
        assert d.get_by_label('System',exact=True).is_disabled()
        d.get_by_text('Abbrechen').click()
        d.get_by_text('Zuweisen').last.click()
        floor=d.get_by_label('Beim Einsortieren frei halten (MiB)')
        floor.fill('-1')
        assert d.get_by_role('alert').is_visible()
        floor.fill('32768')
        for role in ['Appdata','Virtuelle Maschinen','Downloads']:
            d.get_by_label(role,exact=True).check()
        assert d.evaluate('el=>el.scrollWidth<=el.clientWidth')
        if width>320:d.screenshot(path=out/f'poolreserve-auswahl-{title}.png')
        d.get_by_text('Speichern',exact=True).click()
        d.get_by_role('status').wait_for()
        assert plan['targets'][1]['reserveMiB']==32768
        assert plan['targets'][1]['roles']==['appdata','vm','download']
        assert d.evaluate('el=>el.scrollWidth<=el.clientWidth')
        if width>320:d.screenshot(path=out/f'poolreserve-{title}.png')
        d.get_by_text('Bearbeiten').first.click()
        d.get_by_label('Entpacken').check()
        plan['revision']+=1
        d.get_by_text('Speichern',exact=True).click()
        d.get_by_role('alert').wait_for()
        d.get_by_text('Neu laden').click()
        d.get_by_text('Zuordnung entfernen',exact=True).click()
        d.get_by_text('Zuordnung entfernen',exact=True).click()
        d.get_by_role('status').wait_for()
        assert not plan['targets'][-1]['roles']
        d.get_by_text('Schließen').click()
        assert not errors,errors
        print(title,'OK')
        page.close()
    browser.close()
