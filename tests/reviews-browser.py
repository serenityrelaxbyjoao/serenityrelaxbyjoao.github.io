"""Local only. Google Places is blocked or faked here: no real (billable) call."""
from pathlib import Path
import os
from urllib.parse import urlsplit
from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parents[1]
calls, errors = [], []

def serve(route):
    url = urlsplit(route.request.url)
    if url.hostname == 'places.googleapis.com':
        calls.append(url.path)
        return route.abort()
    if url.hostname != 'localhost':
        return route.abort()
    f = (root / url.path.lstrip('/')).resolve()
    if f.is_dir():
        f = f/'index.html'
    if root not in f.parents or not f.is_file():
        return route.abort()
    return route.fulfill(path=f)

with sync_playwright() as pw:
    # Accueil 2027 : 6 avis Google en cartes, défilement automatique, liens vers Google, un appel Google par visite (quota 32 par jour).
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    for width in (1440, 390):
        calls.clear()
        p = browser.new_page(viewport=dict(width=width,height=900),reduced_motion='reduce')
        p.set_default_timeout(3000)
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.route('**/*',serve)
        p.goto('http://localhost/')
        p.locator('.avis-home').scroll_into_view_if_needed()
        p.wait_for_timeout(450)
        assert len(calls)==1,calls  # Google injoignable (bloqué ici) : les avis de la page restent
        assert p.locator('.avis-home figure.q').count()==6
        assert p.locator('.avis-home a[href*="search.google.com/local/reviews"]').count()==7
        x=lambda: p.evaluate('document.getElementById("rvCar").scrollLeft')
        p.mouse.move(0,0)
        before=x(); p.wait_for_timeout(5600)
        assert x()>before,'le carrousel ne défile pas seul'
        p.get_by_role('button',name='Arrêter le défilement').click()
        before=x(); p.wait_for_timeout(5600)
        assert x()==before,'la pause ne fonctionne pas'
        for t in p.locator('.avis-home figure.q p').all_inner_texts():
            assert len(t.strip())>20,t
        assert p.evaluate('document.documentElement.scrollWidth<=window.innerWidth'),'débordement horizontal'
        print('fr',width,'OK')
        p.close()
    # Avec clé (réponse fictive, aucun appel réel) : avis de Google affichés ; quota atteint : avis de la page conservés.
    import json
    html=(root/'index.html').read_text(encoding='utf-8');assert 'data-cle="AIza' in html
    def rev(n,**k):
        t=dict(text='Texte fictif <b>x</b> '+'mot '*n,languageCode='fr')
        return dict(rating=5,text=t,originalText=dict(t,languageCode=k.get('lang','fr')),relativePublishTimeDescription='il y a 2 mois',
            googleMapsUri='https://maps.google.com/r',authorAttribution=dict(displayName='Test '+str(n),uri='https://maps.google.com/a',photoUri=''))
    data=dict(rating=4.9,userRatingCount=23,reviews=[rev(3),rev(200),rev(10,lang='pt'),rev(20),rev(5)])
    for width,status in ((1440,200),(390,200),(390,429)):
        hits=[]
        p=browser.new_page(viewport=dict(width=width,height=900)); p.set_default_timeout(3000)
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.route('**/*',serve)
        p.route('http://localhost/',lambda r:r.fulfill(body=html,content_type='text/html; charset=utf-8'))
        def google(r):
            if r.request.method!='OPTIONS': hits.append(1)
            r.fulfill(status=status,body=json.dumps(data),content_type='application/json',headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*'})
        p.route('https://places.googleapis.com/**',google)
        p.goto('http://localhost/'); p.locator('.avis-home').scroll_into_view_if_needed(); p.wait_for_timeout(900)
        ok=status==200
        assert len(hits)==1,hits
        assert p.locator('#rvCar figure.q').count()==(5 if ok else 6)
        assert ('4,9 · 23 avis' if ok else '5,0 · 17 avis') in p.locator('#rvTotal').text_content()
        assert p.locator('#rvNote').is_visible()==ok
        assert p.locator('#rvCar p b').count()==0
        if ok: assert ', traduit' in p.locator('#rvCar cite').nth(2).text_content()
        assert p.evaluate('document.documentElement.scrollWidth<=window.innerWidth')
        if os.getenv('SHOT') and ok: p.locator('.avis-home').screenshot(path=os.environ['SHOT']+f'/google_{width}.png')
        print('google',width,status,'OK'); p.close()
    assert not errors,errors
