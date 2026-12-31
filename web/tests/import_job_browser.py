"""Globale Fortschrittsanzeige beim ZFS-Prüfimport mit simulierter API."""
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

job=dict(id=33,kind='storage.check',progress=45,state='running',message='4 von 8 Geräten geprüft',created_at='2026-12-31T12:00:00Z')
data={'/me':dict(isAdmin=True,id=1,username='Anna',permissions=[]),'/setup/status':{},
      '/navigation':dict(items=[]),'/notifications':[], '/notifications/summary':{},'/jobs':[job]}

def respond(route):
    path=urlparse(route.request.url).path
    if path.startswith('/api/v1/'):
        return route.fulfill(json=data.get(path[7:],{}))
    return route.fulfill(path='web/dist'+('/index.html' if path=='/' else path))

with sync_playwright() as pw:
    browser=pw.chromium.launch()
    for width,title in [(1320,'breit'),(375,'schmal'),(320,'klein')]:
        page=browser.new_page(viewport=dict(width=width,height=890))
        page.set_default_timeout(4500)
        page.route('**/*',respond)
        page.add_init_script("""window.EventSource=class extends EventTarget{
          constructor(url){super();if(url.includes('/jobs/events'))window.feed=this;queueMicrotask(()=>this.dispatchEvent(new Event('open')))}
          close(){}
        }""")
        page.goto('https://nexos.test/#/overview')
        card=page.get_by_role('region',name='Aktive Aufträge')
        card.get_by_text('ZFS-Prüfimport').wait_for()
        assert card.get_by_role('progressbar').get_attribute('aria-valuenow')=='45'
        page.locator('.indicator').click()
        panel=page.get_by_role('region',name='Laufende Aufträge')
        panel.get_by_text('ZFS-Prüfimport').wait_for()
        if width>320:
            panel.screenshot(path=Path('docs/screenshots/storage')/f'importauftrag-{title}.png')
        panel.get_by_text('Alle anzeigen').click()
        page.get_by_role('heading',name='Aufträge').wait_for()
        assert not page.get_by_role('button',name='Abbrechen').count()
        page.evaluate("""j=>window.feed.dispatchEvent(new MessageEvent('job',{data:JSON.stringify(j)}))""",
                       dict(job,state='done',message='Prüfimport abgeschlossen',progress=100))
        page.get_by_text('Prüfimport abgeschlossen').wait_for()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        page.close()
    browser.close()
