"""Datenbankübersicht mit synthetischen Testdaten."""
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

out = Path('docs/screenshots/databases')
out.mkdir(exist_ok=True,parents=True)
engines = [
    dict(id='postgresql',state='online',port=5432,version='17.12 (Debian)',databases=['immich','inventar']),
    dict(id='mariadb',state='online',port=3306,version='11.8.9-MariaDB',databases=['nextcloud']),
]
engines[0]['usage']=dict(immich=dict(bytes=1048576,connections=1))
engines[1]['usage']=dict(nextcloud=dict(bytes=2097152,connections=4))
me = dict(isAdmin=True,id=1,username='Anna',permissions=[])
api = {'/me':me,'/navigation':dict(items=[]),'/notifications':[],'/jobs':[],'/databases':engines}
api['/databases/apps']=dict(available=True,apps=[dict(id='a'*64,name='fotos-app',state='running')],links=[])
calls=[]
orders=[]
api['/databases/archives']=dict(available=True,targets=[dict(name='Sicherung')],archives=[
    dict(id='test-1',engine='mariadb',database='fotos',target='Sicherung',created='2027-01-02T03:00:00Z',bytes=65536)])

def answer(route):
    path=urlparse(route.request.url).path
    if path.startswith('/api/v1/'):
        calls.append(path[7:])
        if path=='/api/v1/databases/apps' and route.request.method=='PUT':
            q=route.request.post_data_json
            remove=q.pop('remove')
            assert q==dict(engine='mariadb',database='fotos',id='a'*64,name='fotos-app')
            api['/databases/apps']['links']=[] if remove else [q]
        if path=='/api/v1/databases/plan':
            q=route.request.post_data_json
            if q.get('remove'):
                assert q['revision']=='v1'
                api['/databases/archives']['plans']=[]
            else:
                assert q.pop('password')=='Testarchiv-2027' and q['clock']=='03:15'
                api['/databases/archives']['plans']=[dict(q,revision='v1',next=1798938900,last=87,lastState="done",warning="Sicherungsziel fehlt")]
            return route.fulfill(status=204)
        if path=='/api/v1/databases/archives' and route.request.method=='POST':
            order=route.request.post_data_json
            assert order.pop('password')=='Testarchiv-2027'
            orders.append(order)
            return route.fulfill(status=202,json=dict(id=21))
        if path=='/api/v1/databases' and route.request.method=='POST':
            assert route.request.post_data_json==dict(engine='mariadb',database='fotos')
            engines[1]['databases'].append('fotos')
            engines[1]['managed']=['fotos']
            return route.fulfill(status=201,json=dict(user='nx_fotos'))
        if path=='/api/v1/databases/check':
            assert route.request.post_data_json==dict(engine='mariadb',database='fotos')
            if engines[1].get('pending'):
                return route.fulfill(status=409,json=dict(error='Anmeldung fehlgeschlagen'))
            return route.fulfill(status=204)
        if path=='/api/v1/databases/password':
            engines[1]['pending']=[]
            assert route.request.post_data_json==dict(engine='mariadb',database='fotos')
            return route.fulfill(status=204)
        if path=='/api/v1/databases/access':
            assert route.request.post_data_json==dict(engine='mariadb',database='fotos')
            return route.fulfill(json=dict(user='nx_fotos',password='Testwert'))
        return route.fulfill(json=api.get(path[7:],{}))
    return route.fulfill(path='web/dist'+('/index.html' if path=='/' else path))

with sync_playwright() as pw:
    browser=pw.chromium.launch()
    p=browser.new_page()
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.route('**/*',answer)
    p.set_default_timeout(5000)
    p.goto('http://nexos.test/#/databases')
    p.get_by_text('immich',exact=False).wait_for()
    p.get_by_text('1,0 MB · 1 Verbindung',exact=True).wait_for()
    p.get_by_text('≈ 2,0 MB · 4 Verbindungen',exact=True).wait_for()
    for width in [1320,375,320]:
        p.set_viewport_size(dict(width=width,height=890))
        p.emulate_media(color_scheme='dark' if width==375 else 'light')
        assert p.evaluate('document.documentElement.scrollWidth <= innerWidth'),width
        if width>320:
            p.screenshot(path=out/f'inventar-{width}.png',full_page=True)
    search=p.get_by_label('Datenbanken suchen')
    search.fill('NEXT')
    assert p.get_by_text('nextcloud',exact=False).is_visible()
    assert not p.get_by_text('immich',exact=False).count()
    search.fill('')
    def click(text):
        p.get_by_role('button',name=text,exact=True).click()
    click('Neue Datenbank')
    p.get_by_role('combobox',name='Server').select_option('mariadb')
    p.get_by_label('Datenbankname').fill('fotos')
    for width in [1320,375,320]:
        p.set_viewport_size(dict(width=width,height=890))
        p.emulate_media(color_scheme='dark' if width==375 else 'light')
        assert p.get_by_role('dialog').evaluate('el=>el.scrollWidth<=el.clientWidth')
        if width>320:
            p.screenshot(path=out/f'anlegen-{width}.png')
    click('Anlegen')
    p.get_by_text('127.0.0.1',exact=False).wait_for()
    assert '/databases/access' not in calls
    click('Zugang prüfen')
    p.get_by_text('Anmeldung erfolgreich').wait_for()
    assert '/databases/access' not in calls
    click('Passwort anzeigen')
    assert p.get_by_label('Passwort',exact=True).input_value()=='Testwert'
    click('Schließen')
    click('Zugang')
    assert not p.get_by_label('Passwort',exact=True).count()
    click('Passwort ändern')
    click('Abbrechen')
    assert '/databases/password' not in calls
    click('Passwort ändern')
    p.screenshot(path=out/'passwort-320.png')
    click('Neues Passwort erzeugen')
    p.get_by_text('Passwort geändert',exact=True).wait_for()
    assert calls.count('/databases/password')==1
    assert not p.get_by_label('Passwort',exact=True).count()
    click('Schließen')
    engines[1]['pending']=['fotos']
    click('Aktualisieren')
    p.get_by_text('Passwortwechsel offen',exact=True).wait_for()
    click('Zugang')
    click('Zugang prüfen')
    p.get_by_role('dialog').get_by_role('alert').wait_for()
    p.screenshot(path=out/'fortsetzen-320.png')
    click('Passwortwechsel fortsetzen')
    click('Neues Passwort erzeugen')
    p.get_by_text('Passwort geändert',exact=True).wait_for()
    click('Schließen')
    p.get_by_text('Passwortwechsel offen',exact=True).wait_for(state='hidden')
    click('Apps')
    p.get_by_role('combobox',name='Docker-Container').select_option('a'*64)
    click('Zuordnen')
    dialog=p.get_by_role('dialog')
    dialog.get_by_text('Läuft',exact=True).wait_for()
    click('Schließen')
    api['/databases/apps']['apps'][0]['id']='b'*64
    click('Apps')
    dialog.get_by_text('Container fehlt oder wurde ersetzt').wait_for()
    assert dialog.evaluate('el=>el.scrollWidth<=el.clientWidth')
    p.screenshot(path=out/'apps-320.png')
    click('Zuordnung lösen')
    dialog.get_by_text('Zuordnung lösen').wait_for(state='hidden')
    click('Schließen')
    click('Sichern')
    dialog=p.get_by_role('dialog')
    dialog.get_by_label('Archivpasswort').fill('Testarchiv-2027')
    dialog.get_by_role('button',name='Sichern',exact=True).click()
    dialog.wait_for(state='hidden')
    click('Wiederherstellen')
    assert dialog.get_by_label('Archivpasswort').input_value()==''
    dialog.get_by_label('Neue Datenbank').fill('fotos')
    assert dialog.get_by_role('button',name='Als Kopie wiederherstellen').is_disabled()
    dialog.get_by_label('Neue Datenbank').fill('fotos_kopie')
    p.screenshot(path=out/'wiederherstellen-320.png')
    dialog.get_by_label('Archivpasswort').fill('Testarchiv-2027')
    click('Als Kopie wiederherstellen')
    dialog.wait_for(state='hidden')
    assert orders==[dict(engine='mariadb',database='fotos',target='Sicherung'),
                    dict(engine='mariadb',database='fotos',target='Sicherung',id='test-1',destination='fotos_kopie')]
    click('Sichern')
    dialog.get_by_role('combobox',name='Intervall').select_option(label='Täglich')
    dialog.get_by_label('Serverzeit').fill('03:15')
    p.screenshot(path=out/'zeitplan-320.png')
    dialog.get_by_label('Archivpasswort').fill('Testarchiv-2027')
    click('Zeitplan speichern')
    p.get_by_text('Zeitplan gespeichert',exact=True).wait_for()
    p.get_by_text('Sicherungsziel fehlt',exact=True).wait_for()
    p.get_by_text('Erfolgreich',exact=False).first.wait_for()
    assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
    p.screenshot(path=out/'warnung-320.png',full_page=True)
    click('Bearbeiten')
    assert dialog.get_by_label('Archivpasswort').input_value()==''
    assert dialog.get_by_label('Serverzeit').input_value()=='03:15'
    click('Abbrechen')
    p.once('dialog',lambda dialog:dialog.accept())
    click('Zeitplan entfernen')
    p.get_by_text('Zeitplan entfernt',exact=True).wait_for()
    engines[0].update(state='missing',databases=[],version=None)
    engines[1].update(state='unavailable',databases=[],version=None)
    p.get_by_role('button',name='Aktualisieren').click()
    p.get_by_text('Nicht installiert',exact=True).wait_for()
    assert p.get_by_text('Nicht erreichbar',exact=True).is_visible()
    me.update(isAdmin=False,permissions=['jobs.read'])
    calls.clear()
    p.reload()
    p.get_by_text('Abmelden',exact=True).first.wait_for()
    assert '/databases' not in calls and not p.get_by_role('link',name='Datenbanken').count()
    assert not errors,errors
    browser.close()
