"""Run from the repository after building both web bundles."""
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
import os

item = dict(plugin='docker', title='Docker', label='Docker', element='nexos-plugin-docker', bundle='/plugins/docker/ui/index.js')
apps = '/system/docker/appdata'
names = ['photos','files']
api = {
    '/setup/status':{}, '/me':dict(id=1,username='Anna',isAdmin=True,permissions=['docker.read']),
    '/navigation':dict(items=[dict(item,path='/docker')],settings=[item]),
    '/notifications':[], '/notifications/summary':{}, '/jobs':[],
    '/system/docker':dict(active=True,socket=True,autostart=True,running=1),
    '/plugins/docker/status':dict(reachable=True,engineVersion='27.0.1'),
    '/plugins/docker/containers':[], '/system/docker/updates':dict(enabled=False,notify=True,hour='04:00',interval=24),
    '/system/docker/shares':[dict(id='42',name='Cache'),dict(id='43',name='SSD')],
    '/system/docker/managed':[dict(name=n,id=n) for n in names],
    apps:dict(id='42',path='Apps'), apps+'/batch':dict(moves=None,setDefault=False)
}

def respond(route):
    url=urlparse(route.request.url)
    path=url.path
    if path.startswith('/api/v1/'):
        key=path[7:]
        if key==apps and url.query:
            return route.fulfill(json=dict(unknown=False,folders=[dict(name=n,users=[n],bytes=128) for n in names]+[dict(name='shared',users=names,bytes=20)]))
        if key=='/system/docker/managed' and url.query:
            name=url.query.split('=')[1]
            return route.fulfill(json=dict(running=name=='photos',plan=dict(mounts=[dict(type='share',source='42',subpath='Apps/'+name,target='/config',readOnly=False)])))
        if key=='/system/docker/engine' and 'confirm' in route.request.post_data_json:
            assert route.request.post_data_json==dict(guid='42',confirm='confirmed')
            return route.fulfill(status=202,json=dict(id=20))
        if key=='/backups':
            return route.fulfill(json=dict(options=dict(available=True,targets=[
                dict(name='intern',hasArchive=False,marked=False,free=100),
                dict(name='Backup',hasArchive=False,marked=True,free=2**34),
                dict(name='Archiv',hasArchive=True,marked=True,free=2**34)])))
        if key==apps+'/plans':
            data=route.request.post_data_json
            action=data['action']
            if action=='list':
                return route.fulfill(json=dict(plans=plans,zone='CET'))
            if action=='create':
                config=data['config']
                assert config['names']==names and config['target']=='Archiv'
                assert config['interval']=='weekly' and config['day']==5
                assert config['before'] and config['keep']==7
                plans.append(dict(**config,id='a'*32,next=1800000000,paused=False))
            elif action=='pause':
                plans[0]['paused']=True
            elif action=='delete':
                plans.clear()
            else:
                raise AssertionError(action)
            return route.fulfill(json=dict(id='a'*32))
        if key==apps+'/restore':
            data=route.request.post_data_json
            action=data['action']
            assert data['target']=='Archiv' and len(data['password'])>=12
            if action=='list':
                return route.fulfill(json=[dict(time='2026-12-28T07:30:00Z',id='a'*64)])
            assert data['snapshot']=='a'*64
            if action=='inspect':
                return route.fulfill(json=dict(source=api[apps],apps=[dict(name=n,image='library/nginx:alpine',bytes=8192,variables=2,mounts=2,migration=dict(version=1,local=True,reference='library/nginx@sha256:'+'1'*64,network='bridge',keys=['USER','TOKEN'],rule=dict(after={'db':True},delay=0),storage=[dict(included=True,target='/config',purpose='appdata'),dict(included=False,target='/media',purpose='share')])) for n in names]))
            assert data['names']==['photos']
            if action=='preview':
                if not data['replace']:
                    return route.fulfill(status=409,json=dict(error='Ziel existiert bereits.'))
                assert data['destination']==api[apps]
                return route.fulfill(json=dict(bytes=8192,free=2**34,existing=['photos'],attached=['photos'],running=['photos'],confirm='b'*64))
            assert action=='restore' and data['confirm']=='b'*64
            return route.fulfill(status=202,json=dict(id=22))
        if key==apps+'/backup':
            data=route.request.post_data_json
            assert data['names']==names and data['source']==api[apps]
            if 'confirm' not in data:
                assert 'password' not in data
                return route.fulfill(json=dict(bytes=1024,free=2**34,running=['photos'],confirm='selection'))
            assert data['confirm']=='selection' and data['initialize'] and data['target']=='Backup'
            assert len(data['password'])>=12
            return route.fulfill(status=202,json=dict(id=21))
        if key==apps+'/batch' and route.request.method=='POST':
            data=route.request.post_data_json
            writes.append(data)
            if 'confirm' in data:
                return route.fulfill(status=202,json=dict(id=19))
            return route.fulfill(json=dict(estimate=dict(bytes=256,files=2,free=2**34),confirm='preview'))
        return route.fulfill(json=api.get(key,{}))
    if path==item['bundle']:
        return route.fulfill(path='packaging'+path)
    return route.fulfill(path='web/dist'+('/index.html' if path=='/' else path))

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for width,label in [(1380,'breit'),(390,'schmal')]:
        api[apps+'/batch']=dict(moves=None,setDefault=False)
        writes=[]
        plans=[]
        page=browser.new_page(viewport=dict(width=width,height=860))
        page.set_default_timeout(4500)
        page.route('**/*',respond)
        page.goto('http://nexos.test/#/settings/docker')
        api['/system/docker/target']=dict(guid='42',pools=[dict(guid='42',name='Cache',auto=False)])
        api['/plugins/docker/disk']=dict(root='/var/lib/docker',driver='overlayfs',
            **{k:dict(bytes=1024,items=[]) for k in ['images','containers','cache','volumes']})
        api['/system/docker/engine']=dict(guid='42',pool='Cache',running=2,containers=3,free=2**34,
            sizes=dict(docker=2**20,containerd=350*2**20),confirm='confirmed')
        storage=page.get_by_role('region',name='Docker-Speicher',exact=True)
        storage.get_by_text('Speicher analysieren').click()
        storage.get_by_text('Umzug prüfen',exact=True).click()
        preview=storage.get_by_role('region',name='Docker-Speicher verschieben')
        preview.get_by_text('/var/lib/containerd',exact=True).wait_for()
        preview.scroll_into_view_if_needed()
        assert preview.evaluate('d=>d.scrollWidth<=d.clientWidth')
        page.screenshot(path='docs/screenshots/docker-ui/engine-'+label+'.png')
        preview.get_by_text('Abbrechen').click()
        storage.get_by_text('Umzug prüfen',exact=True).click()
        preview.get_by_text('Speicher verschieben').click()
        storage.get_by_text('Auftrag #20',exact=False).wait_for()
        panel=page.get_by_role('region',name='Appdata')
        panel.get_by_text('Wiederherstellen',exact=True).click()
        restore=page.get_by_role('dialog',name='Appdata wiederherstellen')
        restore.locator('select').select_option('Archiv')
        restore.get_by_label('Archivpasswort').fill(os.urandom(16).hex())
        restore.get_by_text('Archiv öffnen').click()
        restore.get_by_label('Sicherungsstand').select_option('a'*64)
        restore.get_by_text('Inhalt anzeigen').click()
        restore.get_by_role('checkbox',name='photos').check()
        restore.get_by_text('Umzug prüfen',exact=True).click()
        restore.get_by_text('Start nach db',exact=False).wait_for()
        restore.get_by_text('Freigabe neu zuordnen',exact=False).wait_for()
        assert restore.evaluate('d=>d.scrollWidth<=d.clientWidth')
        restore.get_by_text('Manifest herunterladen').scroll_into_view_if_needed()
        page.screenshot(path='docs/screenshots/docker-ui/migration-'+label+'.png')
        with page.expect_download() as downloaded:
            restore.get_by_text('Manifest herunterladen').click()
        import json
        doc=json.loads(downloaded.value.path().read_text())
        assert [x['name'] for x in doc['apps']]==['photos'] and 'local' not in doc['apps'][0]
        assert 'password' not in doc and 'TOKEN' in doc['apps'][0]['keys']
        restore.get_by_text('Umzug prüfen',exact=True).click()
        restore.get_by_role('combobox',name='Freigabe',exact=True).select_option('43')
        restore.get_by_text('Ziel prüfen').click()
        restore.get_by_text('Ziel existiert bereits.').wait_for()
        restore.locator('select').first.select_option('original')
        restore.get_by_text('Ziel prüfen').click()
        restore.get_by_text('Vorhandener Ordner',exact=False).wait_for()
        assert restore.evaluate('d=>d.scrollWidth<=d.clientWidth')
        page.screenshot(path='docs/screenshots/docker-ui/restore-'+label+'.png')
        restore.get_by_text('Wiederherstellen',exact=True).click()
        panel.get_by_text('Auftrag #22',exact=False).wait_for()
        panel.get_by_text('Speicher prüfen',exact=True).click()
        for name in names:
            panel.get_by_role('checkbox',name=name).check()
        assert panel.get_by_role('checkbox',name='shared').count()==0
        panel.get_by_text('Zeitplan erstellen',exact=True).click()
        plan=page.get_by_role('dialog')
        plan.get_by_label('Profilname').fill('Mediathek')
        plan.get_by_label('Rhythmus').select_option(label='Wöchentlich')
        plan.get_by_label('Wochentag').select_option(label='Freitag')
        plan.get_by_label('Letzte Sicherungen behalten').fill('7')
        plan.get_by_label('Vor Updates zusätzlich sichern').check()
        assert plan.evaluate('d=>d.scrollWidth<=d.clientWidth')
        page.screenshot(path='docs/screenshots/docker-ui/appdata-zeitplan-'+label+'.png')
        plan.get_by_label('Archivpasswort').fill(os.urandom(16).hex())
        plan.get_by_text('Zeitplan speichern').click()
        plan.get_by_text('Pausieren').click()
        plan.get_by_text('Fortsetzen').wait_for()
        plan.get_by_text('Entfernen').click()
        plan.get_by_text('Nur Zeitplan löschen').click()
        plan.get_by_text('Unter „Speicher prüfen“',exact=False).wait_for()
        plan.get_by_text('Schließen').click()
        panel.get_by_text('Sichern',exact=True).click()
        backup=page.get_by_role('dialog',name='Appdata sichern')
        assert backup.locator('option[value=intern]').count()==0
        backup.locator('select').select_option('Archiv')
        backup.get_by_text('Auswahl prüfen').click()
        backup.get_by_label('Archivpasswort').wait_for()
        assert backup.locator('input').count()==1
        backup.get_by_text('Zurück').click()
        backup.locator('select').select_option('Backup')
        backup.get_by_text('Auswahl prüfen').click()
        save=backup.get_by_text('Archiv anlegen und sichern')
        save.wait_for()
        assert backup.evaluate('d=>d.scrollWidth<=d.clientWidth')
        page.screenshot(path='docs/screenshots/docker-ui/backup-'+label+'.png')
        sample=os.urandom(16).hex()
        backup.get_by_label('Neues Archivpasswort').fill(sample)
        assert not save.is_enabled()
        backup.get_by_label('Passwort wiederholen').fill(sample)
        save.click()
        panel.get_by_text('Auftrag #21',exact=False).wait_for()
        for name in names:
            panel.get_by_role('checkbox',name=name).check()
        panel.get_by_text('2 ausgewählt',exact=False).click()
        dialog=page.get_by_role('dialog',name='Appdata verschieben')
        dialog.locator('select').select_option('43')
        dialog.get_by_role('checkbox').check()
        dialog.get_by_text('Umzug prüfen',exact=True).click()
        dialog.get_by_text('2 Dateien',exact=False).wait_for()
        assert dialog.evaluate('d=>d.scrollWidth<=d.clientWidth')
        page.screenshot(path='docs/screenshots/docker-ui/sammelumzug-'+label+'.png')
        dialog.get_by_role('button',name='Verschieben',exact=True).click()
        panel.get_by_text('Auftrag #19',exact=False).wait_for()
        assert len(writes)==2 and writes[1]==dict(writes[0],confirm='preview')
        assert writes[0]['setDefault'] and [m['name'] for m in writes[0]['moves']]==names
        remaining=writes[0]['moves'][1:]
        api[apps+'/batch']=dict(moves=remaining,setDefault=True)
        panel.get_by_text('Speicher prüfen',exact=True).click()
        panel.get_by_text('Fortsetzung prüfen').click()
        dialog.get_by_text('Umzug prüfen',exact=True).click()
        dialog.get_by_text('2 Dateien',exact=False).wait_for()
        assert writes[-1]['moves']==remaining
        dialog.get_by_text('Zurück').click()
        dialog.get_by_text('Abbrechen').click()
        remaining[0]['container']='stale'
        panel.get_by_text('Speicher prüfen',exact=True).click()
        panel.get_by_text('Fortsetzung prüfen').click()
        dialog.get_by_text('wurde geändert',exact=False).wait_for()
        page.close()
        print(label,'OK')
    browser.close()
