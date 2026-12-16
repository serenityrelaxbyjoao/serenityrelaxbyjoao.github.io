"""Local only. Intercept every request, including Google Places."""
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
        if mode == 'error':
            return route.abort()
        review = dict(rating=4, originalText=dict(text='Example <img>',languageCode='en'),
                      authorAttribution=dict(displayName='Test'))
        return route.fulfill(json=dict(rating=4.2,userRatingCount=24,reviews=[review]),
                             headers={'Access-Control-Allow-Origin':'*'})
    if url.hostname != 'localhost':
        return route.abort()
    f = (root / url.path.lstrip('/')).resolve()
    if f.is_dir():
        f = f/'index.html'
    if root not in f.parents or not f.is_file():
        return route.abort()
    if mode and f.name == 'index.html':
        return route.fulfill(content_type='text/html',body=f.read_text(encoding='utf8').replace('id="avis"', 'id="avis" data-places-key="fake"'))
    return route.fulfill(path=f)

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH'))
    for mode, path, width, columns in [('', '',1440,3), ('','en/',390,1), ('error','',390,1), ('mock','en/',1440,3)]:
        calls.clear()
        p = browser.new_page(viewport=dict(width=width,height=900),reduced_motion='reduce')
        p.set_default_timeout(3000)
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.route('**/*',serve)
        p.goto('http://localhost/'+path)
        p.locator('#avis').scroll_into_view_if_needed()
        p.wait_for_timeout(450)
        assert len(calls)==int(bool(mode)),calls
        if mode=='mock':
            assert '24 Google Maps reviews' in p.inner_text('#avis .score')
            assert p.inner_text('#avis blockquote')=='Example <img>'
        else:
            assert p.locator('#avis figure').count()==6
            size=p.eval_on_selector('.reviews','e=>e.clientWidth/e.firstElementChild.offsetWidth')
            assert round(size)==columns,size
            p.locator('.rail button').last.click()
            p.wait_for_function("document.querySelector('.reviews').scrollLeft>10")
            p.locator('.review button:visible').first.click()
            assert p.locator('.review.open').count()==1
        print(mode or 'offline',width,'OK')
        p.close()
    assert not errors,errors
    browser.close()
