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
me = dict(isAdmin=True,id=1,username='Anna',permissions=[])
api = {'/me':me,'/navigation':dict(items=[]),'/notifications':[],'/jobs':[],'/databases':engines}
calls=[]

def answer(route):
    path=urlparse(route.request.url).path
    if path.startswith('/api/v1/'):
        calls.append(path[7:])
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
    p.get_by_text('immich',exact=True).wait_for()
    for width in [1320,375,320]:
        p.set_viewport_size(dict(width=width,height=890))
        p.emulate_media(color_scheme='dark' if width==375 else 'light')
        assert p.evaluate('document.documentElement.scrollWidth <= innerWidth'),width
        if width>320:
            p.screenshot(path=out/f'inventar-{width}.png',full_page=True)
    search=p.get_by_label('Datenbanken suchen')
    search.fill('NEXT')
    assert p.get_by_text('nextcloud',exact=True).is_visible()
    assert not p.get_by_text('immich',exact=True).count()
    search.fill('')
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
