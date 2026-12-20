"""Nach beiden Vite-Builds aus dem Projektstamm mit Python und Playwright starten."""
from pathlib import Path
from urllib.parse import urlparse, parse_qs
from playwright.sync_api import sync_playwright
import os

item = dict(plugin='docker', title='Docker', label='Docker', path='/docker',
            element='nexos-plugin-docker', bundle='/plugins/docker/ui/index.js')
api = {'/setup/status': {}, '/me': dict(username='Anna', isAdmin=True, permissions=[]),
       '/navigation': dict(items=[item]), '/notifications': [], '/notifications/summary': {},
       '/plugins/docker/info': dict(containers=dict(total=0, running=0, paused=0, stopped=0), images=0),
       '/plugins/docker/containers': [], '/system/docker/install/42': dict(state='done')}
checks=[]
update_status=dict(busy=False,only='',results={},last=0)
commands=[]
templates = {}
sent = []
cid='c'*64
api['/system/docker/catalog']=[
    dict(title=title,repo='library/'+repo,description=desc,icon=icon,tag=tag,host=host,container=port,target=target,keys=keys)
    for title,repo,desc,icon,tag,host,port,target,keys in [
    ('NGINX','nginx','Webserver für statische Seiten und Reverse Proxies.','web','alpine',8080,80,'/usr/share/nginx/html',[]),
    ('Apache HTTP Server','httpd','Webserver für eigene HTML-Seiten.','web','2.4',8081,80,'/usr/local/apache2/htdocs',[]),
    ('Redis','redis','Speicher für schnelle Datenzugriffe. Ohne Passwort nur lokal betreiben.','db','7-alpine',6379,6379,'/data',[]),
    ('PostgreSQL','postgres','Relationale Datenbank. Passwort für die erste Einrichtung erforderlich.','db','17-alpine',5432,5432,'/var/lib/postgresql/data',['POSTGRES_PASSWORD'])]]
errors = []

def respond(route):
    req = route.request
    url = urlparse(req.url)
    path = url.path
    if path.startswith('/api/v1/'):
        k = path[7:]
        if k == '/system/docker/updates':
            if req.method=='POST':
                which=req.post_data_json['id']
                checks.append(which)
                update_status.update(last=1797735600,results={
                    cid:dict(installed='old',latest='new',checked=1797735600),
                    'b'*64:dict(installed='same',latest='same',checked=1797735600)})
                return route.fulfill(status=202,json=dict(update_status,busy=True,only=which))
            return route.fulfill(json=update_status)
        if k == '/system/docker/container':
            q=req.post_data_json
            commands.append(q)
            if q['action'] in ('start','stop'):
                api['/plugins/docker/containers'][0]['state']='running' if q['action']=='start' else 'exited'
            return route.fulfill(json={'ok':True})
        if k == '/system/docker/templates':
            if req.method=='POST':
                data=req.post_data_json
                if data.get('remove'):
                    templates.pop(data['name'])
                else:
                    templates[data['name']]=data['plan']
            return route.fulfill(json=templates)
        if k == '/system/docker/folders':
            return route.fulfill(json=[] if parse_qs(url.query) else ['webtest','medien'])
        if k == '/system/docker/managed':
            if not url.query:
                return route.fulfill(json=[dict(id=cid,name='nexos-webtest',state='running')])
            p=dict(sent[0],digest='sha256:'+'b'*64,replace=cid,env=[dict(key='TZ',value='',keep=True)])
            return route.fulfill(json=dict(plan=p,running=True))
        if k == '/system/docker/hub':
            q = parse_qs(url.query)
            if 'q' in q:
                return route.fulfill(json={'results':[dict(repo_name='nginx',short_description='Official build of Nginx.',is_official=True,star_count=21451)]})
            if 'tag' not in q:
                return route.fulfill(json=['latest','alpine'])
            return route.fulfill(json=dict(digest='sha256:'+'a'*64, ports=['80/tcp'], volumes=[], keys=['NGINX_VERSION','NJS_VERSION']))
        if k == '/system/docker/install':
            sent.append(req.post_data_json)
            return route.fulfill(status=202,json={'id':42})
        return route.fulfill(status=200 if k in api else 404,json=api.get(k,{}))
    if path == item['bundle']:
        return route.fulfill(path='packaging'+path)
    if path == '/':
        return route.fulfill(path='web/dist/index.html',headers={'Content-Security-Policy':"default-src 'self'; style-src 'self'; script-src 'self'"})
    return route.fulfill(path='web/dist'+path)

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    page=browser.new_page(viewport=dict(width=1320,height=900))
    page.route('**/*',respond)
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.set_default_timeout(4000)
    page.goto('http://nexos.test/#/plugin/docker/docker')
    def click(name):
        page.get_by_role('button',name=name,exact=True).click()
    def fill(name,value):
        page.get_by_label(name,exact=True).fill(value)
    out=Path('docs/screenshots/docker-ui')
    out.mkdir(parents=True,exist_ok=True)
    click('+ Container hinzufügen')
    fill('Image oder Docker-Hub-Link','nginx')
    click('Suchen')
    click('Auswählen: nginx')
    fill('Tag','alpine')
    click('Image prüfen')
    fill('Containername','nexos-webtest')
    fill('Host-Port','18081')
    assert page.get_by_label('Container-Port').input_value() == '80'
    click('+ Variable')
    fill('Name','TZ')
    fill('Wert','Europe/Berlin')
    click('+ Mount')
    click('Durchsuchen')
    click('webtest ›')
    page.get_by_text('/nexdata/appdata/webtest',exact=True).wait_for()
    fill('Neuer Unterordner','site')
    click('Ordner übernehmen')
    assert page.get_by_label('Quelle',exact=True).input_value()=='webtest/site'
    fill('Quelle','webtest')
    fill('Pfad im Container','/data')
    page.get_by_label('Nur lesen').check()
    for width,title in [(1320,'breit'),(375,'schmal')]:
        page.set_viewport_size(dict(width=width,height=920))
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.screenshot(path=out/('assistent-'+title+'.png'),full_page=True)
    click('Weiter zur Prüfung')
    assert 'Europe/Berlin' not in page.locator('main').inner_text() and not sent
    click('Zurück')
    assert page.get_by_label('Host-Port').input_value()=='18081'
    click('Weiter zur Prüfung')
    fill('Vorlagenname','Webserver')
    click('Vorlage speichern')
    page.get_by_text('Vorlage „Webserver“ gespeichert.').wait_for()
    assert templates['Webserver']['env']==[dict(key='TZ',value='')]
    click('Image laden und starten')
    page.get_by_text('Container gestartet.',exact=False).wait_for()
    assert len(sent)==1 and sent[0]['mounts'][0]['readOnly'] and sent[0]['ports'][0]['host']==18081
    assert sent[0]['env']==[dict(key='TZ',value='Europe/Berlin')]
    click('Zur Übersicht')
    click('+ Container hinzufügen')
    click('Übernehmen')
    assert page.get_by_label('Wert',exact=True).input_value()==''
    click('Abbrechen')
    click('Container & Updates')
    click('Bearbeiten')
    page.get_by_text('Wert bleibt erhalten').wait_for()
    click('Weiter zur Prüfung')
    click('Änderungen übernehmen')
    page.get_by_text('Änderungen übernommen.',exact=False).wait_for()
    assert sent[-1]['replace']==cid and sent[-1]['env'][0]['keep']
    click('Zur Übersicht')
    click('Container & Updates')
    click('Update prüfen')
    click('Update vorbereiten')
    click('Weiter zur Prüfung')
    click('Update laden und übernehmen')
    page.get_by_text('Änderungen übernommen.',exact=False).wait_for()
    assert sent[-1]['digest']=='sha256:'+'a'*64
    click('Zur Übersicht')
    click('App-Katalog')
    page.get_by_text('PostgreSQL',exact=True).wait_for()
    for width,title in [(1320,'breit'),(375,'schmal')]:
        page.set_viewport_size(dict(width=width,height=920))
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.screenshot(path=out/('katalog-'+title+'.png'),full_page=True)
    fill('Apps suchen','postgres')
    click('Einrichten')
    assert page.get_by_label('Host-Port').input_value()=='5432'
    assert page.get_by_label('Name',exact=True).input_value()=='POSTGRES_PASSWORD'
    click('Abbrechen')
    bid='a'*64
    backup='nx-backup-'+bid[:12]+'-n-web'
    web=dict(idFull=cid,id=cid[:12],name='web',image='nginx:alpine',managed=True,state='running',status='Up 5 minutes',ports=[dict(type='tcp',privatePort=80,publicPort=18081,ip='0.0.0.0')],created='2026-12-20T09:00:00Z')
    api['/plugins/docker/containers']=[web,dict(web,idFull='b'*64,name='postgres',state='exited',status='Exited (0)',ports=[],image='postgres:17-alpine'),
        dict(web,idFull=bid,name=backup,state='exited',backup=True,original='web',originalPolicy='no',status='Exited (0)',ports=[])]
    api['/plugins/docker/info'].update(name='nexos-dev',version='29.10.2',storageDriver='overlayfs',rootDir='/var/lib/docker',images=3,containers=dict(total=3,running=1,paused=0,stopped=2))
    page.reload()
    click('Alle Updates prüfen')
    page.get_by_text('Update verfügbar',exact=True).wait_for()
    assert checks==[''] and not commands
    assert page.get_by_role('button',name='Updates prüfen für').count()==2
    for width,title in [(1320,'breit'),(375,'schmal')]:
        page.set_viewport_size(dict(width=width,height=920))
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.screenshot(path=out/('updates-'+title+'.png'),full_page=True)
    click('Updates prüfen für web')
    page.get_by_role('button',name='Update vorbereiten').wait_for()
    assert checks==['',cid]
    click('Update vorbereiten')
    page.get_by_text('Wert bleibt erhalten').wait_for()
    click('Abbrechen')
    click('Alle Container anzeigen')
    page.get_by_text('WebUI öffnen ↗').wait_for()
    assert page.get_by_role('link',name='WebUI öffnen ↗').get_attribute('href')=='http://nexos.test:18081/'
    def shots(prefix):
        for width,title in [(1320,'breit'),(375,'schmal')]:
            page.set_viewport_size(dict(width=width,height=920))
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            page.screenshot(path=out/(prefix+'-'+title+'.png'),full_page=True)
    page.get_by_text('Update verfügbar',exact=True).wait_for()
    click('Updates prüfen für postgres')
    page.get_by_text('Aktuell',exact=True).wait_for()
    assert checks[-1]=='b'*64
    shots('aktionen')
    click('Neu starten')
    click('Abbrechen')
    assert not commands
    click('Stoppen')
    click('Stoppen bestätigen')
    page.get_by_role('region',name='web',exact=True).get_by_role('button',name='Starten').click()
    page.get_by_role('button',name='Stoppen',exact=True).wait_for()
    assert [q['action'] for q in commands]==['stop','start']
    click('Entfernen')
    assert page.get_by_role('button',name='Entfernen bestätigen').is_disabled()
    click('Abbrechen')
    click('Sicherungen')
    click('Wiederherstellen')
    shots('sicherungen')
    click('Wiederherstellen bestätigen')
    page.get_by_text('Wiederhergestellt als web.').wait_for()
    assert commands[-1]['current']==cid and commands[-1]['id']==bid
    click('Sicherung entfernen')
    page.get_by_label('Zum Bestätigen den Namen eingeben').fill(backup)
    click('Sicherung entfernen bestätigen')
    assert commands[-1]['action']=='discard'
    click('Container')
    page.get_by_role('region',name='web',exact=True).get_by_role('button',name='Bearbeiten').click()
    page.get_by_text('Wert bleibt erhalten').wait_for()
    assert not errors,errors
    browser.close()
    print('Assistent erfolgreich')
