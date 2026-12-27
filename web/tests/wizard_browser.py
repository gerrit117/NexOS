"""Nach beiden Vite-Builds aus dem Projektstamm mit Python und Playwright starten."""
from pathlib import Path
from urllib.parse import urlparse, parse_qs
from playwright.sync_api import sync_playwright
import os, base64

item = dict(plugin='docker', title='Docker', label='Docker', path='/docker',
            element='nexos-plugin-docker', bundle='/plugins/docker/ui/index.js')
api = {'/setup/status': {}, '/me': dict(username='Anna', isAdmin=True, permissions=[]),
       '/navigation': dict(items=[item],settings=[item]), '/notifications': [], '/notifications/summary': {},
       '/plugins/docker/info': dict(containers=dict(total=0, running=0, paused=0, stopped=0), images=0),
       '/plugins/docker/containers': [], '/system/docker/install/42': dict(state='done')}
api['/system/docker/shares']=[dict(id='42',name='Fotos'),dict(id='43',name='Archiv',offline=True)]
migration=dict(guid='',pools=[dict(name='SSD',guid='123')])
moves=[]
appdata=dict(admin=True,id='',path='')
board=dict(revision=0,folders=[],cards={})
api['/plugins/docker/networks']=[]
api['/plugins/docker/images']=[]
made=[]
checks=[]
timers=[]
portable=dict(format='nexos.container.v1',plan=dict(name='web',repo='library/nginx',tag='alpine',digest='sha256:'+'a'*64,network='bridge',restart='always',managedStart=True,env=[dict(key='TZ',value='')],ports=[dict(host=18081,container=80,ip='127.0.0.1',protocol='tcp')],mounts=[dict(type='bind',source='old',target='/data',readOnly=False)],startRule=dict(after={'postgres':True},delay=2)))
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
statRequests=[]

def respond(route):
    req = route.request
    url = urlparse(req.url)
    path = url.path
    if path.startswith('/api/v1/'):
        k = path[7:]
        if k.endswith('/stats'):
            statRequests.append(k)
            return route.fulfill(json=dict(id=k.split('/')[-2],cpuPercent=8.5,memoryBytes=134217728,networkRxBytes=1000000*len(statRequests),networkTxBytes=500000*len(statRequests)))
        if k=='/system/docker/target':
            if req.method=='POST':migration.update(req.post_data_json)
            return route.fulfill(json=migration)
        if k=='/plugins/docker/disk':
            return route.fulfill(json=dict(root='/var/lib/docker',driver='overlayfs',
                images=dict(bytes=125829120,reclaimable=10485760,items=[dict(name='alpine:3',bytes=10485760,unused=True),dict(name='nginx:stable',bytes=115343360,users=['web'])]),
                containers=dict(bytes=4194304,reclaimable=0,items=[dict(name='web',bytes=4194304,state='running')]),
                volumes=dict(bytes=52428800,reclaimable=0,items=[dict(name='db',bytes=52428800,users=['web','database'])]),
                cache=dict(bytes=20971520,reclaimable=20971520,items=[dict(name='abc',bytes=20971520,unused=True)])))
        if k=='/system/docker/appdata/move':
            q=req.post_data_json
            moves.append(q)
            if q.get('confirm'):
                return route.fulfill(status=202,json=dict(id=903))
            return route.fulfill(json=dict(bytes=1024,free=32*1024**3,files=2))
        if k=='/system/docker/appdata':
            if req.method=='POST':
                appdata.update(req.post_data_json)
            if url.query=='usage=1':
                return route.fulfill(json=dict(unknown=False,folders=[dict(name='immich',bytes=1024,partial=False,users=['immich']),dict(name='archiv',bytes=0,partial=False,users=[])]))
            return route.fulfill(json=appdata)
        if k=='/system/docker/directory':
            if req.method=='POST':
                made.append(req.post_data_json)
                return route.fulfill(json=True)
            sub=parse_qs(url.query).get('path',[''])[0]
            names={'':['Familie','Reisen','Urlaub 2026'],'Reisen':['Berlin','Köln','Wien']}.get(sub,[])
            return route.fulfill(json=dict(folders=names,users=['immich','jellyfin'],writable=sub!="Familie",mode='0750',uid=998,gid=998,canCreate=True))
        if k=='/system/docker/timers':
            if req.method=='POST':
                if req.post_data_json.get('replace'):timers.clear()
                timers.append(dict(req.post_data_json,id=1,enabled=True))
            if req.method=='PUT':
                if req.post_data_json.get('remove'):timers.clear()
                else:timers[0]['enabled']=req.post_data_json['enabled']
            return route.fulfill(json=dict(zone='CET',timers=timers))
        if k=='/system/docker/transfer':
            return route.fulfill(json=portable)
        if k=='/system/docker/group':
            if req.method=='PUT':
                rules.update(req.post_data_json)
                rules['revision']+=1
            if req.method=='POST':
                groups.append(req.post_data_json)
                return route.fulfill(status=202,json=dict(id=712))
            return route.fulfill(json=rules)
        if k=='/system/docker/install/712':
            return route.fulfill(json=dict(id=712,state='done',message='2 von 2 erfolgreich'))
        if k=='/system/docker/layout':
            if req.method=='PUT':
                board.update(req.post_data_json)
                board['revision']+=1
            return route.fulfill(json=board)
        if k=='/system/docker/network':
            q=req.post_data_json
            if q['action']=='create':
                api['/plugins/docker/networks']=[dict(name=q['name'],idFull='e'*64,id='eeee',driver='bridge',managed=True,containers=[])]
            else:
                assert q['confirm']==q['name'] and q['id']=='e'*64
                api['/plugins/docker/networks']=[]
            return route.fulfill(json={})
        if k == '/system/docker/updates':
            if req.method=='POST':
                which=req.post_data_json.get('id',','.join(req.post_data_json.get('ids',[])))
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
            if appdata['id'] and not moves:
                if not url.query:
                    return route.fulfill(json=[dict(id='f'*64,name='immich',state='running')])
                return route.fulfill(json=dict(plan=dict(mounts=[dict(type='share',source='42',subpath='Reisen/immich',target='/config',readOnly=False)]),running=True))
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
        return route.fulfill(path='web/dist/index.html',headers={'Content-Security-Policy':"default-src 'self'; style-src 'self'; script-src 'self'; img-src 'self' data:"})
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
    page.get_by_role('combobox',name='Typ').select_option('share')
    page.get_by_role('combobox',name='Freigabe').select_option('42')
    assert page.get_by_label('Nur lesen').is_checked()
    click('Durchsuchen')
    assert page.get_by_role('option',name='Archiv · Nicht verfügbar').count()==1 or page.locator('option[value="43"]').is_disabled()
    click('Familie')
    page.get_by_text('Schreibgeschützt',exact=False).wait_for()
    click('Ordner auswählen')
    assert page.get_by_label('Nur lesen').is_disabled()
    click('Durchsuchen')
    page.get_by_role('dialog').get_by_role('button',name='Fotos',exact=True).click()
    click('Reisen')
    picker=page.get_by_role('dialog',name='Ordner auswählen')
    picker.get_by_text('Verwendet von immich, jellyfin').wait_for()
    for width,title in [(1320,'breit'),(375,'schmal')]:
        page.set_viewport_size(dict(width=width,height=920))
        assert picker.evaluate('d=>d.scrollWidth<=d.clientWidth')
        page.screenshot(path=out/('nas-ordner-'+title+'.png'))
    click('+ Ordner')
    fill('Ordnername','Hamburg')
    click('Anlegen')
    picker.get_by_text('Hamburg').wait_for()
    click('Ordner auswählen')
    page.get_by_text('Fotos / Reisen/Hamburg',exact=True).wait_for()
    assert page.get_by_label('Nur lesen').is_enabled()
    assert made==[dict(id='42',path='Reisen',name='Hamburg')]
    fill('Pfad im Container','/photos')
    click('Weiter zur Prüfung')
    page.get_by_text('Fotos/Reisen/Hamburg → /photos (nur lesen)').wait_for()
    click('Zurück')
    page.set_viewport_size(dict(width=1320,height=920))
    page.get_by_role('combobox',name='Typ').select_option('bind')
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
    click('Weitere ▾')
    click('Container & Updates')
    click('Bearbeiten')
    page.get_by_text('Wert bleibt erhalten').wait_for()
    click('Weiter zur Prüfung')
    click('Änderungen übernehmen')
    page.get_by_text('Änderungen übernommen.',exact=False).wait_for()
    assert sent[-1]['replace']==cid and sent[-1]['env'][0]['keep']
    click('Zur Übersicht')
    click('Weitere ▾')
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
    click('Aktionen web')
    page.get_by_role('button',name='Update vorbereiten').wait_for()
    assert checks==['',cid]
    click('Update vorbereiten')
    page.get_by_text('Wert bleibt erhalten').wait_for()
    click('Abbrechen')
    click('Container')
    page.get_by_text('WebUI öffnen ↗').wait_for()
    assert page.get_by_role('link',name='WebUI öffnen ↗').get_attribute('href')=='http://nexos.test:18081/'
    def shots(prefix):
        for width,title in [(1320,'breit'),(375,'schmal')]:
            page.set_viewport_size(dict(width=width,height=920))
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
            page.screenshot(path=out/(prefix+'-'+title+'.png'),full_page=True)
    page.get_by_text('Update verfügbar',exact=True).wait_for()
    click('Updates prüfen für postgres')
    page.get_by_text('✓ Aktuell',exact=True).wait_for()
    assert checks[-1]=='b'*64
    shots('aktionen')
    click('Aktionen web')
    click('Neu starten')
    click('Abbrechen')
    assert not commands
    click('Stoppen')
    click('Stoppen bestätigen')
    page.get_by_role('region',name='web',exact=True).get_by_role('button',name='Starten').click()
    page.get_by_role('button',name='Stoppen',exact=True).wait_for()
    assert [q['action'] for q in commands]==['stop','start']
    click('Aktionen postgres')
    click('Entfernen')
    assert page.get_by_role('button',name='Entfernen bestätigen').is_disabled()
    click('Abbrechen')
    click('Weitere ▾')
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
    click('+ Ordner')
    click('🎬 Medien')
    click('Speichern')
    click('Anpassen web')
    fill('Anzeigename','Mediathek')
    fill('Tags, mit Komma trennen','LAN, Privat')
    page.locator('dialog select').select_option('Medien')
    click('🎬')
    click('Speichern')
    page.get_by_text('Mediathek',exact=True).wait_for()
    page.reload()
    page.get_by_text('Mediathek',exact=True).wait_for()
    group=page.locator('.groupname').first
    group.click()
    page.get_by_text('Mediathek',exact=True).wait_for(state='hidden')
    fill('Container suchen','privat')
    page.get_by_text('Mediathek',exact=True).wait_for()
    assert page.locator('.tile').count()==1
    fill('Container suchen','')
    group.click()
    page.get_by_text('Mediathek',exact=True).wait_for()
    shots('ordner')
    click('Ordner bearbeiten Medien')
    fill('Ordnername','Streaming')
    click('Speichern')
    click('Ordner bearbeiten Streaming')
    click('Ordner auflösen')
    page.locator('.groupname').wait_for(state='detached')
    assert board['cards']['web']['folder']=='' and not board['folders']
    click('Weitere ▾')
    click('Netzwerke')
    fill('Netzwerkname','medien')
    click('Netzwerk erstellen')
    page.get_by_text('nx-medien erstellt.').wait_for()
    click('Container')
    click('Aktionen web')
    page.get_by_role('region',name='web',exact=True).get_by_role('button',name='Bearbeiten').click()
    page.get_by_text('Wert bleibt erhalten').wait_for()
    page.get_by_role('combobox',name='Netzwerk').select_option('nx-medien')
    click('Abbrechen')
    click('Weitere ▾')
    click('Netzwerke')
    click('Entfernen')
    fill('Zum Entfernen nx-medien eingeben','nx-medien')
    click('Entfernen bestätigen')
    page.get_by_text('nx-medien entfernt.').wait_for()
    # Viele Container und Mehrfachauswahl mit vorhandenen persönlichen Einstellungen.
    sets=[('jellyfin','Filme','🎬'),('immich','Fotos','📷'),('navidrome','Musik','🎧'),('redis','Cache',''),('postgres','Datenbank',''),('grafana','Auswertung','📈')]
    folders=[dict(name=n,icon=i,closed=j>1) for j,(n,i) in enumerate([('Medien','🎬'),('Infrastruktur','🌐'),('Smart Home','🏠'),('Entwicklung','🛠️'),('Cloud','☁️')])]
    board.update(folders=folders,cards={})
    rows=[]
    for i in range(60):
        name,alias,icon=sets[i%6]
        tech=name+'-'+str(i+1)
        rows.append(dict(web,name=tech,idFull=cid if i==0 else f'{i:064x}',ports=web['ports'] if i%6 in (0,1,2,5) else [],image=name+':latest',state='exited' if i==4 else 'running'))
        board['cards'][tech]=dict(alias=alias if i<6 else alias+' '+str(i),folder=folders[min(i//3,2+(max(0,i-6)//18))]['name'],tags=['LAN' if i%2 else 'Privat'],icon=icon)
    api['/plugins/docker/containers']=rows
    page.reload()
    page.get_by_text('Filme',exact=True).wait_for()
    shots('dashboard')
    click('Alle zuklappen')
    page.get_by_text('Alle aufklappen').wait_for()
    assert page.locator('.tile').count()==0
    fill('Container suchen','jellyfin')
    assert page.locator('.tile').count()==10
    fill('Container suchen','')
    click('Alle aufklappen')
    page.get_by_text('Alle zuklappen').wait_for()
    assert page.locator('.tile').count()==60
    click('+ Ordner')
    fill('Ordnername','Tests')
    page.locator('.members input').nth(0).check()
    page.locator('.members input').nth(1).check()
    fill('Auswahl durchsuchen','grafana')
    click('Speichern')
    page.get_by_role('button',name='Ordner bearbeiten Tests').wait_for()
    assert all(board['cards'][s]['folder']=='Tests' for s in ['jellyfin-1','immich-2'])
    assert not statRequests
    def button(name):return page.get_by_role('button',name=name,exact=True)
    def change(name):
        with page.expect_response('**/system/docker/layout'):click(name)
        button(name).first.wait_for()
    page.set_viewport_size(dict(width=1320,height=920))
    change('Favorit jellyfin-1')
    change('Anheften immich-2')
    page.get_by_label('Status filtern').select_option('favorites')
    assert page.locator('.tile').count()==1
    page.get_by_label('Status filtern').select_option('')
    click('Alle zuklappen')
    page.get_by_text('Alle aufklappen').wait_for()
    click('Sortieren')
    with page.expect_response('**/system/docker/layout'):
        button('Verschieben Ordner Tests').drag_to(page.locator('.groupbar').first)
    assert board['folders'][0]['name']=='Tests'
    click('Alle aufklappen')
    page.get_by_text('Alle zuklappen').wait_for()
    with page.expect_response('**/system/docker/layout'):
        button('Verschieben navidrome-3').drag_to(page.locator('.groupbar').first)
    assert board['cards']['navidrome-3']['folder']=='Tests'
    with page.expect_response('**/system/docker/layout'):
        button('Verschieben navidrome-3').drag_to(page.locator('.tile').first)
    assert board['cards']['navidrome-3']['rank']==1
    change('navidrome-3 nach unten')
    assert board['cards']['navidrome-3']['rank']==2
    click('Fertig')
    click('Anpassen navidrome-3')
    chooser=page.locator('dialog input[type=file]')
    chooser.set_input_files(dict(name='bad.svg',mimeType='image/svg+xml',buffer=b'<svg xmlns="http://www.w3.org/2000/svg"><script/></svg>'))
    page.get_by_text('Für dieses SVG bitte eine PNG-Version verwenden.').wait_for()
    chooser.set_input_files(dict(name='music.svg',mimeType='image/svg+xml',buffer=b'<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><circle cx="32" cy="32" r="30" fill="#28785a"/><path d="M25 19L47 32L25 45Z" fill="white"/></svg>'))
    page.get_by_alt_text('Eigenes Icon').wait_for()
    click('Speichern')
    page.locator('.tile .symbol img').first.wait_for()
    assert board['cards']['navidrome-3']['picture'].startswith('iVBOR')
    click('Ordner bearbeiten Tests')
    fill('Ordnername','Multimedia')
    png=page.evaluate("""()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.fillStyle='#286854';g.beginPath();g.roundRect(2,12,60,44,8);g.fill();g.fillRect(7,6,23,9);g.fillStyle='white';g.beginPath();g.moveTo(26,22);g.lineTo(26,46);g.lineTo(44,34);g.fill();return c.toDataURL().split(',')[1]}""")
    chooser.set_input_files(dict(name='folder.png',mimeType='image/png',buffer=base64.b64decode(png)))
    page.get_by_alt_text('Eigenes Icon').wait_for()
    click('Speichern')
    page.get_by_role('button',name='Ordner bearbeiten Multimedia').wait_for()
    assert board['cards']['navidrome-3']['rank']==2 and board['folders'][0]['picture'].startswith('iVBOR')
    click('Ansicht ▾')
    for s in ['CPU','RAM','Netzwerk']:change(s)
    page.locator('.usage').first.get_by_text('128 MiB',exact=True).wait_for()
    assert len(set(statRequests))<60
    page.locator('.usage').first.get_by_text('/s').wait_for(timeout=15000)
    click('Alle zuklappen')
    page.get_by_text('Alle aufklappen').wait_for()
    page.locator('.groupname').first.click()
    page.locator('.groupname').nth(2).click()
    page.evaluate('window.scrollTo(0,0)')
    page.locator('.usage').first.get_by_text('/s').wait_for(timeout=15000)
    page.locator('.usage').nth(2).get_by_text('/s').wait_for(timeout=15000)
    for label,title in [('Liste','liste'),('Kompakt','kompakt'),('Kacheln','kacheln')]:
        change(label)
        if label=='Kompakt':click('Ansicht ▾')
        for width,orientation in [(1320,'breit'),(375,'schmal')]:
            page.set_viewport_size(dict(width=width,height=920))
            page.evaluate("window.scrollTo(0,0)")
            page.wait_for_timeout(450)
            assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'),label
            page.screenshot(path=out/('organisation-'+title+'-'+orientation+'.png'))
        if label=='Kompakt':click('Ansicht ▾')
    change('Kompakt')
    page.reload()
    page.locator('.compact .tile').first.wait_for()
    assert page.locator('.pins button').count()==1 and button('Favorit jellyfin-1').get_attribute('aria-pressed')=='true'
    assert board['cards']['navidrome-3']['rank']==2 and board['cpu'] and board['ram'] and board['network']
    groups=[]
    rules=dict(revision=0,entries={})
    page.set_viewport_size(dict(width=1320,height=920))
    click('Startregeln')
    dialog=page.get_by_role('dialog')
    dialog.get_by_role('combobox',name='Container',exact=True).select_option('jellyfin-1')
    dialog.get_by_label('Start nach').select_option('immich-2')
    click('Hinzufügen')
    dialog.get_by_label('Bedingung immich-2').select_option(label='Healthcheck bestanden')
    dialog.get_by_label('Mindestlaufzeit',exact=False).fill('3')
    page.screenshot(path=out/'startregeln.png')
    click('Speichern')
    dialog.wait_for(state='hidden')
    assert rules['entries']['jellyfin-1']==dict(after={'immich-2':True},delay=3)
    click('Aktionen Multimedia')
    dialog.get_by_role('combobox',name='Aktion',exact=True).select_option('check')
    dialog.get_by_role('button',name='Updates prüfen (').click()
    dialog.wait_for(state='hidden')
    assert ',' in checks[-1]
    click('Auswählen')
    for n in ['jellyfin-1','immich-2']:
        page.get_by_label('Auswählen '+n,exact=True).check()
    click('Aktionen (2)')
    dialog.get_by_text('immich-2 → jellyfin-1',exact=True).wait_for()
    dialog.get_by_text('jellyfin-1 → immich-2',exact=True).wait_for()
    for width,title in [(1320,'breit'),(375,'schmal')]:
        page.set_viewport_size(dict(width=width,height=920))
        assert dialog.evaluate('d=>d.scrollWidth<=d.clientWidth')
        page.screenshot(path=out/('gruppe-'+title+'.png'))
    click('Neu starten (2)')
    dialog.wait_for(state='hidden')
    assert groups[-1]['action']=='restart' and len(groups[-1]['members'])==2
    page.set_viewport_size(dict(width=1320,height=920))
    click('Aktionen Multimedia')
    click('Zeitplan anlegen')
    dialog.get_by_label('Serverzeit').fill('07:20')
    click('So')
    click('Sa')
    for width,title in [(1320,'breit'),(375,'schmal')]:
        page.set_viewport_size(dict(width=width,height=920))
        assert dialog.evaluate('d=>d.scrollWidth<=d.clientWidth')
        page.screenshot(path=out/('zeitplan-'+title+'.png'))
    click('Zeitplan speichern')
    click('Pausieren')
    page.get_by_text('Pausiert · Mo, Di, Mi, Do, Fr').wait_for()
    assert len(timers[0]['targets'])==3 and timers[0]['clock']=='07:20' and not timers[0]['enabled']
    click('Aktivieren')
    dialog.get_by_role('button',name='Bearbeiten',exact=True).click()
    dialog.get_by_label('Serverzeit').fill('06:30')
    click('Zeitplan speichern')
    dialog.get_by_text('#1 · Starten · 06:30 CET').wait_for()
    dialog.get_by_role('button',name='Entfernen').click()
    click('Zeitplan entfernen')
    click('Schließen')
    page.set_viewport_size(dict(width=1320,height=920))
    api['/plugins/docker/containers']=[web]
    board.update(folders=[],cards={})
    page.reload()
    click('Aktionen web')
    with page.expect_download() as dl:click('Exportieren')
    import json
    assert json.loads(dl.value.path().read_text())==portable
    click('Duplizieren')
    page.get_by_text('Duplikat · Variablenwerte ergänzen und Datenquellen prüfen.').wait_for()
    assert page.get_by_label('Containername').input_value()=='web-kopie'
    for field in ['Host-Port','Quelle','Wert']:
        assert page.get_by_label(field,exact=True).input_value()==''
    click('Abbrechen')
    click('+ Container hinzufügen')
    page.locator('input[type=file]').first.set_input_files(dict(name='web.json',mimeType='application/json',buffer=json.dumps(portable).encode()))
    page.get_by_text('Import · Variablenwerte ergänzen und Datenquellen prüfen.').wait_for()
    assert page.get_by_label('Host-Port',exact=True).input_value()=='18081'
    fill('Wert','Europe/Berlin')
    page.evaluate('window.scrollTo(0,0)')
    page.screenshot(path=out/'import-container.png')
    click('Weiter zur Prüfung')
    click('Image laden und starten')
    click('Zur Docker-Übersicht')
    assert sent[-1]['managedStart'] and sent[-1]['startRule']==portable['plan']['startRule'] and not sent[-1].get('replace')
    page.goto('http://nexos.test/#/settings/docker')
    page.get_by_label('Speicherort für neue Container').select_option('42')
    click('Durchsuchen')
    click('Reisen')
    click('Ordner auswählen')
    click('Standard speichern')
    page.get_by_text('Standard gespeichert.').wait_for()
    assert appdata==dict(id='42',path='Reisen',admin=True)
    click('Speicher analysieren')
    disk=page.get_by_role('region',name='Docker-Speicher')
    disk.get_by_text('120 MiB',exact=True).wait_for()
    disk.locator('summary').first.click()
    disk.get_by_text('alpine:3',exact=True).wait_for()
    for width,title in [(375,'schmal'),(1320,'breit')]:
        page.set_viewport_size(dict(width=width,height=920))
        assert disk.evaluate('d=>d.scrollWidth<=d.clientWidth')
        disk.screenshot(path=out/('speicher-'+title+'.png'))
    disk.get_by_label('Nur ohne Zuordnung').check()
    disk.get_by_text('alpine:3',exact=True).wait_for()
    assert not disk.get_by_text('nginx:stable',exact=True).count()
    disk.get_by_label('Zielpool für die spätere Migration').select_option('123')
    click('Ziel vormerken')
    disk.get_by_text('Ziel vorgemerkt.').wait_for()
    assert migration['guid']=='123'
    disk.get_by_label('Zielpool für die spätere Migration').select_option('')
    click('Vormerkung entfernen')
    disk.get_by_text('Vormerkung entfernt.').wait_for()
    assert migration['guid']==''
    disk.get_by_label('Nur ohne Zuordnung').uncheck()
    click('Speicher prüfen')
    page.get_by_role('region',name='Appdata').get_by_text('Ohne Zuordnung',exact=True).wait_for()
    page.get_by_role('region',name='Appdata').get_by_text('1 KiB',exact=True).wait_for()
    for width,title in [(375,'schmal'),(1320,'breit')]:
        page.set_viewport_size(dict(width=width,height=920))
        panel=page.get_by_role('region',name='Appdata')
        assert panel.evaluate('d=>d.scrollWidth<=d.clientWidth')
        panel.screenshot(path=out/('appdata-'+title+'.png'))
    click('Appdata von immich verschieben')
    dialog=page.get_by_role('dialog',name='Appdata verschieben')
    dialog.get_by_label('Zielfreigabe').select_option('42')
    click('Zielordner wählen')
    click('Reisen')
    click('Ordner auswählen')
    assert dialog.get_by_role('button',name='Umzug prüfen').is_disabled()
    click('Zielordner wählen')
    page.get_by_role('dialog',name='Ordner auswählen').get_by_role('button',name='Fotos',exact=True).click()
    click('Urlaub 2026')
    click('Ordner auswählen')
    click('Umzug prüfen')
    dialog.get_by_text('2 Dateien · 1 KiB · 32 GiB frei').wait_for()
    assert len(moves)==1 and not moves[0].get('confirm')
    for width,title in [(375,'schmal'),(1320,'breit')]:
        page.set_viewport_size(dict(width=width,height=920))
        assert dialog.evaluate('d=>d.scrollWidth<=d.clientWidth')
        dialog.screenshot(path=out/('umzug-'+title+'.png'))
    dialog.get_by_role('button',name='Verschieben',exact=True).click()
    page.get_by_text('Appdata-Umzug · Auftrag #903').wait_for()
    assert moves[1]==dict(moves[0],confirm='immich')
    assert moves[1]['destination']==dict(id='42',path='Urlaub 2026')
    page.goto('http://nexos.test/#/plugin/docker/docker')
    click('+ Container hinzufügen')
    fill('Image oder Docker-Hub-Link','nginx')
    click('Suchen')
    click('Auswählen: nginx')
    fill('Tag','alpine')
    click('Image prüfen')
    click('+ Appdata')
    fill('Containername','demo')
    fill('Pfad im Container','/config')
    click('Weiter zur Prüfung')
    page.get_by_text('Fotos/Reisen/demo → /config (lesen und schreiben)').wait_for()
    click('Image laden und starten')
    click('Zur Docker-Übersicht')
    assert sent[-1]['appdataTarget']=='/config'
    assert sent[-1]['mounts']==[dict(type='share',source='42',subpath='Reisen/demo',target='/config',readOnly=False)]
    assert not errors,errors
    browser.close()
    print('Assistent erfolgreich')
