"""Nach beiden Vite-Builds aus dem Projektstamm mit Python und Playwright starten."""
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright
import os

item = dict(plugin='docker', title='Docker', label='Docker',
            element='nexos-plugin-docker', bundle='/plugins/docker/ui/index.js')
nav = dict(items=[dict(item, path='/docker')], settings=[item])
me = dict(username='Anna', isAdmin=True, permissions=['docker.read'])
status = dict(engineVersion='27.0.1', reachable=True, socket='/var/run/docker.sock', pluginVersion='0.2.2~dockerui6')
service = dict(active=True, socket=True, autostart=True, mixed=False, running=2, paused=1)
schedule=dict(enabled=True,notify=True,hour='04:00',interval=24)
writes = []
api = {'/system/docker': service, '/system/docker/shares': [], '/system/docker/appdata': dict(id='',path=''), '/notifications': [], '/notifications/summary': dict(active=0, unacked_critical=0),
       '/setup/status': {}, '/me': me, '/navigation': nav,
       '/plugins/docker/status': status, '/plugins/docker/containers': [],
       '/system/docker/layout':dict(revision=0,folders=[],cards={}),
       '/plugins/docker/info': dict(name='nexos-dev',version='27.0.1',rootDir='/var/lib/docker',storageDriver='overlayfs',containers=dict(total=0, running=0, paused=0, stopped=0), images=0)}
calls = []
errors = []
code = 200

def respond(route):
    path = urlparse(route.request.url).path
    if path.startswith('/api/v1/'):
        key = path[7:]
        calls.append(key)
        if key == '/system/docker/updates':
            if route.request.method=='PUT':
                schedule.update(route.request.post_data_json)
            return route.fulfill(json=dict(schedule=schedule,zone='CET'))
        if key == '/system/docker' and route.request.method == 'POST':
            body = route.request.post_data_json
            writes.append(body)
            action = body['action']
            if action in ('stop', 'restart'):
                assert body == dict(action=action, confirmed=True, running=2, paused=1)
            if action in ('enable', 'disable'):
                service['autostart'] = action == 'enable'
            if action in ('start', 'stop'):
                service.update(active=action == 'start', socket=action == 'start')
                status['reachable'] = service['active']
        if key == '/plugins/docker/status' and code != 200:
            return route.fulfill(status=code, json={'error': 'Zugriff verweigert'})
        return route.fulfill(status=200 if key in api else 404, json=api.get(key, {}))
    if path == item['bundle']:
        return route.fulfill(path='packaging' + path)
    if path == '/':
        return route.fulfill(path='web/dist/index.html', headers={'Content-Security-Policy':"default-src 'self'; style-src 'self'; script-src 'self'; object-src 'none'"})
    return route.fulfill(path='web/dist' + path)

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM'))
    page = browser.new_page()
    page.set_default_timeout(4000)
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('console', lambda m: errors.append(m.text) if 'Content Security Policy' in m.text else None)
    page.route('**/*', respond)
    page.goto('http://nexos.test/#/settings/docker')
    page.get_by_text('Erreichbar', exact=True).wait_for()
    page.get_by_text('Docker auf diesem Server').wait_for()
    assert [k for k in calls if k.startswith('/plugins/')] == ['/plugins/docker/status','/plugins/docker/info'], calls
    out = Path('docs/screenshots/docker-ui')
    out.mkdir(parents=True, exist_ok=True)
    for width, name in [(1320,'breit'), (375,'schmal')]:
        page.set_viewport_size(dict(width=width, height=800))
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.screenshot(path=out / ('einstellungen-' + name + '.png'), full_page=True)
    page.get_by_label('Prüfintervall').select_option(label='Alle 12 Stunden')
    page.get_by_label('Uhrzeit auf dem Server',exact=False).fill('05:30')
    page.get_by_label('Verfügbare Updates in der Meldungszentrale anzeigen').uncheck()
    page.get_by_role('button',name='Prüfplan speichern').click()
    page.get_by_text('Prüfplan gespeichert.').wait_for()
    assert schedule==dict(enabled=True,notify=False,hour='05:30',interval=12),schedule
    switch = page.get_by_role('switch', name='Docker-Dienst')
    switch.click()
    page.get_by_text('Docker stoppen?', exact=True).wait_for()
    assert 'Laufende Container: 2. Pausierte Container: 1.' in page.get_by_role('alert').inner_text()
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.screenshot(path=out / 'docker-stopp.png', full_page=True)
    page.get_by_text('Abbrechen', exact=True).click()
    assert not writes
    switch.click()
    page.get_by_role('button', name='Docker stoppen', exact=True).click()
    page.get_by_text('Nicht erreichbar', exact=True).wait_for()
    assert service['autostart']
    switch.click()
    page.get_by_text('Erreichbar', exact=True).wait_for()
    page.get_by_role('button', name='Neu starten', exact=True).click()
    page.get_by_role('button', name='Docker neu starten', exact=True).click()
    page.get_by_text('Docker wurde neu gestartet.').wait_for()
    page.get_by_role('switch', name='Automatisch starten').click()
    page.get_by_text('Der automatische Start ist ausgeschaltet.').wait_for()
    assert service['active'] and not service['autostart']
    assert [w['action'] for w in writes] == ['stop', 'start', 'restart', 'disable']
    status.update(reachable=False, engineVersion='')
    page.get_by_text('Aktualisieren', exact=True).click()
    page.get_by_text('Nicht erreichbar').wait_for()
    code = 403
    page.get_by_text('Aktualisieren', exact=True).click()
    page.get_by_text('Zugriff verweigert.').wait_for()
    code = 200
    page.get_by_text('Erneut versuchen').click()
    page.get_by_text('Nicht erreichbar').wait_for()
    page.locator('a[href="#/settings"]').last.click()
    page.get_by_role('heading', name='Router', exact=True).wait_for()
    page.get_by_role('button',name='Menü',exact=True).click()
    page.locator('a[href="#/plugin/docker/docker"]').click()
    page.get_by_label('Container suchen').wait_for()
    assert not page.get_by_text('Docker auf diesem Server').count()
    me.update(isAdmin=False)
    calls.clear()
    page.goto('about:blank')
    page.goto('http://nexos.test/#/settings')
    page.get_by_text('Nicht erreichbar').wait_for()
    assert not page.get_by_role('switch').count() and '/system/docker' not in calls
    assert not page.get_by_text('Router', exact=True).count() and '/fritzbox/status' not in calls
    code = 401
    page.get_by_text('Aktualisieren', exact=True).click()
    page.get_by_role('heading', name='Anmelden', exact=True).wait_for()
    code = 200
    me.update(isAdmin=True)
    del nav['settings']
    page.reload()
    page.get_by_role('heading', name='Router', exact=True).wait_for()
    assert not page.locator('a[href="#/settings/docker"]').count()
    # Der Kern zeigt deaktivierte Plugins ohne Bundle oder Plugin-API an.
    inactive = dict(item, state='deaktiviert', bundle='', element='')
    nav.update(items=[dict(inactive, path='/docker')], settings=[inactive])
    calls.clear()
    page.evaluate("window.dispatchEvent(new Event('focus'))")
    page.locator('a[href="#/settings/docker"]').click()
    page.get_by_text('Docker ist deaktiviert').wait_for()
    page.screenshot(path=out / 'einstellungen-deaktiviert.png', full_page=True)
    page.get_by_role('button',name='Menü',exact=True).click()
    page.locator('a[href="#/plugin/docker/docker"]').click()
    page.get_by_text('Docker ist deaktiviert').wait_for()
    assert not any(key.startswith('/plugins/') for key in calls)
    nav.update(items=[], settings=[])
    page.evaluate("window.dispatchEvent(new Event('focus'))")
    page.locator('a[href="#/plugin/docker/docker"]').wait_for(state='detached')
    page.get_by_role('button',name='Menü',exact=True).click()
    page.locator('a[href="#/settings"]').first.click()
    page.get_by_role('heading', name='Router', exact=True).wait_for()
    assert not page.locator('a[href="#/settings/docker"]').count()
    assert not errors, errors
    browser.close()
    print('Browserprüfungen erfolgreich')
