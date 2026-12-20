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
sent = []
errors = []

def respond(route):
    req = route.request
    url = urlparse(req.url)
    path = url.path
    if path.startswith('/api/v1/'):
        k = path[7:]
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
    click('Image laden und starten')
    page.get_by_text('Container gestartet.',exact=False).wait_for()
    assert len(sent)==1 and sent[0]['mounts'][0]['readOnly'] and sent[0]['ports'][0]['host']==18081
    assert sent[0]['env']==[dict(key='TZ',value='Europe/Berlin')]
    assert not errors,errors
    browser.close()
    print('Assistent erfolgreich')
