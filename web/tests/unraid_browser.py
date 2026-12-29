"""Prüfung der lokalen Dateiauswahl mit künstlicher Bootkonfiguration."""
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

inventory=json.loads(Path(__file__).with_name('storage_vm.json').read_text())
inventory.update(canCheck=True,candidates=[dict(disk='sd'+c,device='sd'+c+'1',uuid='00000000-0000-4000-8000-00000000000'+str(i),
        size=12*10**12,layer='LUKS',open=False,pool='',blocked='') for i,c in enumerate('bcdefghi')])
data={'/me':dict(isAdmin=True,username='Anna',permissions=[]),'/setup/status':{},
      '/navigation':dict(items=[]),'/notifications':[], '/notifications/summary':{},
      '/storage':inventory,'/storage/options':dict(drives=[],pools=[])}
requests=[]

def respond(route):
    path=urlparse(route.request.url).path
    if not path.startswith('/api/v1/'):
        return route.fulfill(path='web/dist'+('/index.html' if path=='/' else path))
    key=path[7:]
    if key=='/storage/check':
        body=route.request.post_data_json
        assert body['unraid']==requests[-1]['pools'][0] and len(body['devices'])==8
        return route.fulfill(status=409,json=dict(error='ZFS-Gruppen weichen ab.'))
    if key=='/storage/unraid':
        requests.append(route.request.post_data_json)
        if len(requests)%2==0:
            return route.fulfill(json=dict(pools=[dict(name='Archiv',expected=8,
                members=[dict(device='sd'+c) for c in 'bcdefghi'])],shares=[]))
        return route.fulfill(json=dict(pools=[dict(name='Archiv',expected=8,issue='Gerätezuordnung offen',
            members=[dict(device='sd'+c) for c in 'bcdefgh']+[dict(issue='Gerät fehlt oder Kennung unbekannt')])],
            shares=[dict(name='Fotos',locations=['Archiv'],uses=[],issue='Speicherort prüfen')]))
    return route.fulfill(json=data.get(key,{}))

with sync_playwright() as pw,TemporaryDirectory(dir='web') as temp:
    root=Path(temp).resolve()/'config'
    (root/'pools').mkdir(parents=True)
    (root/'shares').mkdir()
    (root/'pools/Archiv.cfg').write_text('diskFsType="luks:zfs"\ndiskFsProfile="raidz1"\ndiskFsWidth=4\ndiskFsGroups=2\n'+
        ''.join(f'diskId.{i}=demo{i}\n' for i in range(8)))
    (root/'shares/Fotos.cfg').write_text('shareUseCache="only"\nshareCachePool="Archiv"')
    (root/'docker.cfg').write_text('UNKNOWN=exclude')
    (root/'keyfile').write_text('exclude')
    browser=pw.chromium.launch()
    for width,title in [(1320,'breit'),(375,'schmal'),(320,'klein')]:
        page=browser.new_page(viewport=dict(width=width,height=890))
        page.set_default_timeout(4500)
        page.route('**/*',respond)
        page.goto('https://nexos.test/#/storage')
        page.get_by_role('button',name='Import vorbereiten').click()
        wizard=page.get_by_role('region',name='Importvorprüfung')
        wizard.get_by_text('Unraid-Konfiguration vergleichen').click()
        wizard.locator('input[webkitdirectory]').set_input_files(root)
        wizard.get_by_text('7 von 8 Geräten zugeordnet').click()
        wizard.get_by_text('Speicherort prüfen').wait_for()
        assert 'exclude' not in json.dumps(requests)
        assert len(requests[-1]['pools'][0]['ids'])==8
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        if width>320:
            wizard.screenshot(path=f'docs/screenshots/storage/abgleich-{title}.png')
        assert not wizard.get_by_text('Archiv auswählen').count()
        wizard.locator('input[webkitdirectory]').set_input_files(root)
        wizard.get_by_text('Archiv auswählen').click()
        assert wizard.locator('input[type=checkbox]:checked:disabled').count()==8
        if width>320:
            wizard.screenshot(path=f'docs/screenshots/storage/poolauswahl-{title}.png')
        wizard.get_by_text('Auswahl prüfen').click()
        wizard.locator('input[type=password]').fill('demo')
        wizard.get_by_text('Entsperren und Pool suchen').click()
        wizard.get_by_text('ZFS-Gruppen weichen ab.').wait_for()
        assert not wizard.get_by_text('Übernahme vorbereiten').count()
        wizard.get_by_text('Zurück').click()
        wizard.get_by_text('Zurück').click()
        wizard.get_by_text('Geräte anzeigen').click()
        assert not wizard.locator('input[type=checkbox]:checked').count()
        page.close()
    browser.close()
