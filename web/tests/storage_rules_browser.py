"""Speicherregeln mit simulierten Freigaben und Hintergrundauftrag."""
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

plan = dict(revision=0, rules={})
jobs = []
shares = [dict(id=str(n), name=name, path='/srv/'+name)
          for n,name in enumerate(['Downloads','Filme','Spiele'],1)]
info = dict(shares=shares, network={}, rules={}, users={}, groups=[], nfs={})
api = {'/me':dict(isAdmin=True,id=1,username='Anna',permissions=[]),
       '/navigation':dict(items=[]), '/notifications':[], '/jobs':[]}

def answer(route):
    req = route.request
    path = urlparse(req.url).path
    if path == '/api/v1/jobs/14/transfer':
        return route.fulfill(json=dict(path='Reise.mkv',source='1',target='2',to='Reise.mkv'))
    if path == '/api/v1/jobs/14/release':
        assert req.post_data_json==dict(seedingFinished=True)
        jobs.append('released')
        api['/jobs']=[]
        return route.fulfill(status=204)
    if path == '/api/v1/storage/files':
        if req.post_data_json['op']=='info':
            return route.fulfill(json=info)
        return route.fulfill(json=[dict(name='Reise.mkv',directory=False,size=103141,modified='2026-12-19T13:00:00Z')])
    if path == '/api/v1/storage/rules':
        if req.method=='PUT':
            q=req.post_data_json
            assert q['revision']==plan['revision']
            if q.get('remove'):
                del plan['rules'][q['category']]
            else:
                plan['rules'][q['category']]=q['rule']
            plan['revision']+=1
        return route.fulfill(json=plan)
    if path == '/api/v1/storage/rules/apply':
        jobs.append(req.post_data_json)
        return route.fulfill(status=202,json=dict(id=14))
    if path.startswith('/api/v1/'):
        return route.fulfill(json=api.get(path[7:],{}))
    return route.fulfill(path='web/dist'+('/index.html' if path=='/' else path))

with sync_playwright() as pw:
    browser=pw.chromium.launch()
    p=browser.new_page(viewport=dict(width=1320,height=900))
    errors=[]
    p.on('pageerror',lambda e: errors.append(str(e)))
    p.route('**/*',answer)
    p.set_default_timeout(4000)
    p.goto('http://nexos.test/#/files')
    def click(name):
        p.get_by_role('button',name=name,exact=True).click()
    click('Speicherregeln')
    p.get_by_role('combobox',name='Quelle').select_option('1')
    p.get_by_role('combobox',name='Ziel').select_option('2')
    p.get_by_label('Ausschlüsse').fill('*.part, *.tmp')
    click('Speichern')
    p.get_by_text('Gespeichert',exact=True).wait_for()
    assert plan['rules']['movies']==dict(source='1',target='2',exclude=['*.part','*.tmp'],conflict='ask')
    p.get_by_role('combobox',name='Start',exact=True).select_option('hours')
    p.get_by_label('Mindestalter in Stunden').fill('0')
    assert p.get_by_role('button',name='Speichern').is_disabled()
    p.get_by_role('combobox',name='Start',exact=True).select_option('fill')
    p.get_by_label('Quelle belegt ab (%)').fill('75')
    p.get_by_text('Freiraum und Geschwindigkeit').click()
    p.get_by_label('Am Ziel frei halten (MiB)').fill('16384')
    p.get_by_label('Kopierlimit (MiB/s)').fill('4097')
    assert p.get_by_role('button',name='Speichern').is_disabled()
    p.get_by_label('Kopierlimit (MiB/s)').fill('64')
    click('Speichern')
    p.wait_for_function("document.querySelector('[role=status]')!==null")
    assert plan['rules']['movies']['fill']==75
    assert plan['rules']['movies']['rateMiB']==64 and plan['rules']['movies']['reserveMiB']==16384
    p.get_by_role('combobox',name='Start',exact=True).select_option('window')
    p.get_by_label('Von (Serverzeit)').fill('06:00')
    assert p.get_by_role('button',name='Speichern').is_disabled()
    p.get_by_label('Von (Serverzeit)').fill('22:00')
    p.get_by_role('combobox',name='Quelldatei').select_option(label='Nach Freigabe in den Papierkorb')
    click('Speichern')
    p.get_by_text('Gespeichert',exact=True).wait_for()
    assert plan['rules']['movies']['at']=='22:00' and plan['rules']['movies']['until']=='06:00'
    assert plan['rules']['movies']['release']
    assert 'fill' not in plan['rules']['movies']
    for width in [1320,375,320]:
        p.set_viewport_size(dict(width=width,height=920))
        assert p.evaluate('document.documentElement.scrollWidth <= innerWidth'),width
        p.screenshot(path=f'docs/screenshots/storage/freigabe-{width}.png',full_page=True)
    p.set_viewport_size(dict(width=1320,height=900))
    click('Dateimanager')
    click('Reise.mkv')
    click('Einsortieren')
    click('Kopie einplanen')
    p.get_by_role('dialog').wait_for(state='hidden')
    assert jobs==[dict(source='1',path='Reise.mkv',category='movies',revision=3,modified='2026-12-19T13:00:00Z',size=103141)]
    click('Speicherregeln')
    click('Regel entfernen')
    p.get_by_text('Regel entfernt',exact=True).wait_for()
    assert not plan['rules'] and not errors,errors
    api['/jobs']=[dict(id=14,kind='files.move',waitingRelease=True,state='paused',resumable=True,user_id=1,
                       progress=50,message='Freigabe',created_at='2027-01-01T10:00:00Z')]
    p.goto('http://nexos.test/#/jobs')
    p.reload()
    confirmations=[]
    def confirm(dialog):
        confirmations.append(dialog.message)
        if len(confirmations)==1:
            dialog.dismiss()
        else:
            dialog.accept()
    p.on('dialog',confirm)
    with p.expect_event('dialog'):
        click('Quelle freigeben')
    assert len(jobs)==1 and 'Reise.mkv' in confirmations[0]
    with p.expect_response('**/jobs/14/release'):
        click('Quelle freigeben')
    assert jobs[-1]=='released' and not errors,errors
    browser.close()
