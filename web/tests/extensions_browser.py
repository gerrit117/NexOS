"""Browser tests for the built web app with isolated API responses."""
import os
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

out = Path('docs/screenshots/extensions')
out.mkdir(exist_ok=True, parents=True)
docker = dict(name='docker',title='Docker',state='aktiv',version='0.1.0',apiVersion=1,
              permissions=[dict(id='docker.read',title='Docker ansehen'),dict(id='docker.admin',title='Container verwalten')])
plugin = dict(plugin='docker',title='Docker',label='Docker',bundle='/plugins/docker/ui/index.js',element='nexos-plugin-docker')
pkg = dict(name='docker',installed='0.2.2~organize5.5~extensions1.1',candidate='0.2.2~organize5.5~extensions1.1',
           update=False,depends='adduser, systemd, nexos-web (>= 0.2.2~organize5.3a), nexos-broker (>= 0.2.2~organize5.3a)',service='active')
me = dict(username='Anna',isAdmin=True,permissions=['docker.read'])
state = dict(fail=False,removed=False)
calls = []

def respond(route):
    path = urlparse(route.request.url).path
    if path == plugin['bundle']:
        return route.fulfill(path='packaging'+path)
    if not path.startswith('/api/v1/'):
        return route.fulfill(path='web/dist'+('/index.html' if path=='/' else path))
    key = path[7:]
    calls.append(key)
    item = plugin if docker['state']=='aktiv' else dict(plugin,state='deaktiviert',bundle='',element='')
    if key in ['/plugins/docker/disable','/plugins/docker/enable']:
        assert route.request.method=='POST'
        docker['state']='aktiv' if key.endswith('enable') else 'deaktiviert'
        return route.fulfill(json=docker)
    if key=='/plugins/scan':
        assert route.request.method=='POST'
        state['removed']=True
    if key=='/extensions/catalog' and state['fail']:
        return route.fulfill(status=503,json={'error':'Paketinformationen nicht verfügbar.'})
    items=[] if state['removed'] else [docker]
    data={
        '/me':me,'/setup/status':{},'/plugins':dict(plugins=items),'/plugins/scan':dict(plugins=items),
        '/navigation':dict(items=[] if state['removed'] else [dict(item,path='/docker')],settings=[] if state['removed'] else [item]),
        '/extensions/catalog':dict(apiVersion=1,core={'nexos-web':pkg['installed'],'nexos-broker':pkg['installed']},packages=[] if state['removed'] else [pkg]),
        '/notifications/summary':dict(active=0),'/notifications':dict(items=[]),'/jobs':dict(jobs=[]),
        '/audit':dict(entries=[dict(time='2026-12-29T13:00:00Z',username='Anna',action='plugins.enable',target='docker',result='ok')])
    }
    return route.fulfill(json=data.get(key,{}),status=200 if key in data else 404)

with sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    for width,theme in [(1360,'light'),(390,'dark'),(320,'light')]:
        state.update(fail=False,removed=False)
        docker['state']='aktiv'
        me.update(isAdmin=True,permissions=['docker.read'])
        page=browser.new_page(viewport=dict(width=width,height=870),color_scheme=theme)
        page.set_default_timeout(4500)
        page.route('**/*',respond)
        errors=[]
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.goto('http://nexos.test/#/extensions')
        main=page.locator('main')
        nav=page.get_by_role('navigation',name='Hauptnavigation')
        active=nav.locator('a[aria-current="page"]')
        assert active.evaluate("el=>getComputedStyle(el).boxShadow==='none' && getComputedStyle(el).borderLeftWidth==='0px'")
        main.get_by_text('Details',exact=True).click()
        main.get_by_text('Läuft',exact=True).wait_for()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        if width>320:
            page.screenshot(path=out/f'katalog-{width}.png',full_page=True)
        if width<680:
            nav.get_by_text('Menü').click()
            nav.get_by_text('Docker').wait_for()
            if width==390: page.screenshot(path=out/'menue.png')
            page.keyboard.press('Escape')
            assert nav.get_by_text('Menü').evaluate('el=>el===document.activeElement')
        main.locator('article').get_by_text('Deaktivieren',exact=True).click()
        page.keyboard.press('Escape')
        assert docker['state']=='aktiv'
        main.locator('article').get_by_text('Deaktivieren',exact=True).click()
        page.get_by_role('dialog').get_by_text('Deaktivieren',exact=True).click()
        main.get_by_text('Deaktiviert',exact=True).wait_for()
        nav.locator('a[href="#/plugin/docker/docker"] span').wait_for(state='attached')
        main.locator('article').get_by_text('Aktivieren',exact=True).click()
        page.get_by_role('dialog').get_by_text('Aktivieren',exact=True).click()
        main.get_by_text('Aktiv',exact=True).wait_for()
        main.get_by_text('Systemkomponenten').click()
        main.get_by_text('Weboberfläche',exact=True).wait_for()
        main.get_by_text('Änderungsprotokoll').click()
        main.get_by_text('docker aktivieren',exact=False).wait_for()
        state['fail']=True
        main.get_by_text('Aktualisieren',exact=True).click()
        main.get_by_role('alert').wait_for()
        state['fail']=False
        main.get_by_text('Neu einlesen').click()
        main.get_by_text('Keine Erweiterungen installiert.').wait_for()
        nav.locator('a[href="#/plugin/docker/docker"]').wait_for(state='detached')
        me.update(isAdmin=False,permissions=['plugins.read'])
        state['removed']=False
        page.reload()
        main.get_by_text('Aktiv',exact=True).wait_for()
        assert not main.locator('article').get_by_text('Deaktivieren',exact=True).count()
        assert not main.get_by_text('Neu einlesen').count()
        me.update(permissions=['docker.read'])
        calls.clear()
        page.goto('about:blank')
        page.goto('http://nexos.test/#/settings/docker')
        nav.locator('a[href="#/plugin/docker/docker"]').wait_for(state='attached')
        assert not nav.get_by_text('Erweiterungen').count()
        assert '/plugins' not in calls and '/extensions/catalog' not in calls
        assert not errors,errors
        print(width,theme,'OK')
        page.close()
    browser.close()
