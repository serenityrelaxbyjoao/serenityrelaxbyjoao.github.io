"""Local only. Any request to Google Places fails the test (no paid API call)."""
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
    # Accueil 2027 : 6 avis Google en cartes, défilement automatique, liens vers Google, sans API payante.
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
        assert not calls,calls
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
    assert not errors,errors
