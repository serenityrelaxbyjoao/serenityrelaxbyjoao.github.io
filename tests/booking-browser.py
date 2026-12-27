"""Tests locaux. Python + playwright + chromium. Aucun accès réseau ni réservation réelle."""
import os
from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
BASE = "http://localhost/"
orders = []
errors = []
receipt = {}  # rempli : la réservation simulée réussit
replayed = False


def scroll_terms_to_end(page):
    # Touche Fin dans les conditions. Sur une machine lente (GitHub), la touche peut arriver avant la fin
    # de la mise en page (polices, hauteur qui grandit) : on la répète jusqu'à 15 s au lieu d'échouer à 4 s.
    at_end = """() => { const el = document.querySelector('.cg-scroll');
      return el.scrollHeight - el.clientHeight - el.scrollTop < 2; }"""
    for _ in range(5):
        page.locator(".cg-scroll").focus()
        page.keyboard.press("End")
        try:
            page.wait_for_function(at_end, timeout=3000)
            return
        except Exception:
            pass
    page.wait_for_function(at_end, timeout=3000)

def serve(route):
    url = urlsplit(route.request.url)
    if url.hostname not in ("localhost", "127.0.0.1"):
        return route.abort()
    path = url.path.lstrip("/")
    if url.query == "warm=1":  # réveil du serveur (reveil.js) : réponse vide
        return route.fulfill(status=204, body="")
    if path.endswith("getBookingConfig"):
        service = dict(id="therapeutique", name="Test", options=[
            dict(minutes=60, price=110), dict(minutes=90, price=150)])
        return route.fulfill(json=dict(today="2026-12-15", lastDate="2027-02-28",
                                       onlineBookingEnabled=True, services=[service]))
    if path.endswith("getSharedSlot"):
        return route.fulfill(json=dict(ok=True, date="2026-12-18", time="17:00",
                                       options=[dict(serviceId="therapeutique", minutes=60)]))
    if path.endswith("getAvailability"):
        promo = route.request.post_data_json.get("code")
        quote = dict(serviceId="therapeutique", service="Test", price=110,
                     minutes=60, totalMinutes=90 if promo else 60, extraMinutes=30 if promo else 0, promo=promo)
        return route.fulfill(json=dict(ok=True, slots=["11:00", "17:00"], quote=quote))
    if path.endswith("createBookingV2"):
        orders.append(route.request.post_data_json)
        if receipt:
            return route.fulfill(json=dict(ok=True, receipt=receipt, repeated=replayed))
        if orders[-1]["code"] == "GOOGLE30":
            return route.fulfill(json=dict(ok=False, code="offer-changed"))
        return route.fulfill(json=dict(ok=False, code="slot-unavailable"))
    file = (ROOT / path).resolve()
    if file.is_dir():
        file = file / "index.html"
    if ROOT in file.parents and file.is_file():
        return route.fulfill(path=file)
    return route.abort()


STEP = {"#durations": 1, "#date": 2, "#slots": 2, "#accepted": 4, "#healthOk": 4, "#submit": 4, "input[name=newsletterChoice]": 4}
for _f in ("firstName", "lastName", "street", "zip", "city", "country", "email", "birthDate", "phoneNumber"):
    STEP["#" + _f] = 3


def here(page, sel):
    """Réservation en 4 étapes : ouvre l'étape qui contient le champ (déjà remplie ou accessible)."""
    n = next((v for k, v in STEP.items() if sel.startswith(k)), None)
    if n and not page.locator("#step%d" % n).is_visible():
        page.locator("#qlSteps li:nth-child(%d)" % n).click()
        page.locator("#step%d" % n).wait_for()


def booking(page):
    page.goto(BASE + "reservation/?lang=fr#creneau=" + "a"*22)
    page.locator("#shareBanner").wait_for()
    page.locator("#ckNo").click()
    # Ancien lien anglais : la page reste en français et garde le créneau.
    for lang in ("en", "fr"):
        page.goto("about:blank")
        page.goto(BASE + "reservation/?lang=" + lang + "#creneau=" + "a"*22)
        page.locator("#shareBanner").wait_for()
        assert page.evaluate("document.documentElement.lang") == "fr"
        assert page.input_value("#date") == "2026-12-18"
        assert "17:00" in page.inner_text("#shareBanner")
        assert "creneau" not in page.url

    page.goto(BASE + "reservation/?lang=fr&service=therapeutique&code=NOEL30")
    here(page, "#durations button"); page.locator("#durations button").first.click()
    here(page, "#date"); page.fill("#date", "2026-12-18")
    here(page, "#slots button"); page.locator("#slots button").first.click()
    fields = dict(firstName="Test", lastName="Fictif", street="Test", zip="1000",
                  city="Test", country="Suisse", email="test@example.invalid",
                  birthDate="1990-01-01", phoneNumber="791234567")
    for field, value in fields.items():
        here(page, "#" + field); page.fill("#" + field, value)
    here(page, "#accepted"); page.locator("#accepted").click()
    page.locator(".cg-scroll:focus").wait_for()
    scroll_terms_to_end(page)
    assert page.locator(".cg-ok").evaluate("b=>b.getBoundingClientRect().bottom <= innerHeight")
    # Liens des conditions : jamais vers /reservation/… (page introuvable).
    assert not [h for h in page.eval_on_selector_all(".cg-body a[href]", "as=>as.map(a=>a.href)") if "/reservation/" in h]
    page.keyboard.press("Escape")
    assert not page.is_checked("#accepted")
    here(page, "#accepted"); page.locator("#accepted").click()
    page.locator(".cg-ok").click()
    assert page.is_checked("#accepted")
    # Question newsletter : sans réponse, aucun envoi.
    here(page, "#healthOk"); page.check("#healthOk")
    assert page.locator("input[name=newsletterChoice]:checked").count() == 0
    here(page, "#submit"); page.click("#submit")
    assert "« Oui » ou « Non »" in page.inner_text("#msg") and not orders
    here(page, "input[name=newsletterChoice][value=no]"); page.check("input[name=newsletterChoice][value=no]")
    for field, bad in [("phoneNumber", "------"), ("phoneNumber", "abc123456def"),
                       ("birthDate", "2027-01-01"), ("birthDate", "1800-01-01")]:
        here(page, "#" + field); page.fill("#" + field, bad)
        here(page, "#submit"); page.click("#submit")
        assert page.inner_text("#msg") and not orders
        here(page, "#" + field); page.fill("#" + field, fields[field])
    here(page, "#submit"); page.click("#submit")
    page.wait_for_function("document.querySelector('#msg').textContent.includes('plus disponible')")
    page.locator("#slots button").first.wait_for()
    assert len(orders) == 1 and orders[0]["code"] == "NOEL30"
    assert "plus disponible" in page.inner_text("#msg")
    assert not page.is_visible("#summary")
    for day in ("2026-12-01", "2027-03-01"):
        here(page, "#date"); page.fill("#date", day)
        page.locator("#date").blur()
        assert not page.is_visible("#slotsBlock")
        assert "période" in page.inner_text("#msg")


def recover(page, lang):
    page.goto(BASE + "reservation/?lang=" + lang + "&service=therapeutique&code=GOOGLE30")
    here(page, "#durations button"); page.locator("#durations button").first.click()
    here(page, "#date"); page.fill("#date", "2026-12-18")
    here(page, "#slots button"); page.locator("#slots button").first.click()
    fields = dict(firstName="Test", lastName="Fictif", street="Test", zip="1000",
                  city="Test", country="Suisse", email="test@example.invalid",
                  birthDate="1990-01-01", phoneNumber="791234567")
    for field, value in fields.items():
        here(page, "#" + field); page.fill("#" + field, value)
    here(page, "#accepted"); page.locator("#accepted").click()
    page.locator(".cg-scroll:focus").wait_for()
    scroll_terms_to_end(page)
    assert page.locator(".cg-ok").evaluate("b=>b.getBoundingClientRect().bottom <= innerHeight")
    page.keyboard.press("Escape")
    assert not page.is_checked("#accepted")
    here(page, "#accepted"); page.locator("#accepted").click()
    page.locator(".cg-ok").click()
    assert page.is_checked("#accepted")
    here(page, "#healthOk"); page.check("#healthOk")
    here(page, "input[name=newsletterChoice][value=yes]"); page.check("input[name=newsletterChoice][value=yes]")
    here(page, "#submit"); page.click("#submit")
    page.wait_for_function("document.querySelector('#msg').textContent.includes('GOOGLE30')")
    assert "retiré" in page.inner_text("#msg")
    assert orders[-1]["expectedMinutes"] == 90 and orders[-1]["expectedPrice"] == 110
    assert page.input_value("#codeGift") == ""
    here(page, "#slots button"); page.locator("#slots button").first.click()
    assert "60 min" in page.inner_text("#summary")
    # Le téléphone est affiché groupé (79 123 45 67) depuis #135 : on compare les chiffres.
    assert all(page.input_value("#"+k).replace(" ", "") == v for k,v in fields.items())
    here(page, "#submit"); page.click("#submit")
    page.wait_for_function("document.querySelector('#msg').textContent.length > 0")
    assert orders[-1]["expectedMinutes"] == 60 and not orders[-1]["code"]


def confirmed(page, review, url=None, repeated=False):
    """Réservation simulée réussie : agenda si l'horaire est acquis, jamais de bouton de fiche sans adresse."""
    global replayed
    replayed = repeated
    receipt.update(serviceId="therapeutique", service="Test", totalMinutes=60, price=110,
                   date="2026-12-18", time="17:00", location="Cointrin, Genève", review=review)
    if url: receipt["anamnesisUrl"] = url
    page.goto("about:blank")
    page.goto(BASE + "reservation/?lang=fr&service=therapeutique")
    here(page, "#durations button"); page.locator("#durations button").first.click()
    here(page, "#date"); page.fill("#date", "2026-12-18")
    here(page, "#slots button"); page.locator("#slots button").last.click()
    for field, value in dict(firstName="Test", lastName="Fictif", street="Test", zip="1000", city="Test", country="Suisse",
                             email="test@example.invalid", birthDate="1990-01-01", phoneNumber="791234567").items():
        here(page, "#" + field); page.fill("#" + field, value)
    here(page, "#accepted"); page.locator("#accepted").click()
    page.locator(".cg-scroll:focus").wait_for()
    scroll_terms_to_end(page)
    page.locator(".cg-ok").click()
    page.check("#healthOk"); page.check("input[name=newsletterChoice][value=no]")
    page.click("#submit")
    page.locator("#doneCard").wait_for()
    visible = bool(url and url.startswith("https://serenityrelaxbyjoao.ch/fiche/#") and not review and not repeated)
    assert page.locator("#anamRow").is_visible() is visible
    if visible: assert page.get_attribute("#anamLink", "href") == url
    assert page.locator("#doneAgenda").is_visible() is (not review)
    if not review:
        assert "dates=20261218T170000/20261218T180000" in page.get_attribute("[data-agenda=google]", "href")
        ics = page.evaluate("fetch(document.querySelector('[data-agenda=ics]').href).then(r=>r.text())")
        assert "DTSTART;TZID=Europe/Zurich:20261218T170000" in ics and "Fictif" not in ics
    if os.getenv("CAPTURE"):
        page.screenshot(path=os.path.join(os.environ["CAPTURE"], "done_%s_%d.png" % (review, page.viewport_size["width"])))
    receipt.clear()
    replayed = False


def mobile(page):
    page.goto(BASE)
    for width in (320, 390, 667, 1280):
        page.set_viewport_size(dict(width=width, height=568))
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.goto(BASE + "en/gift-vouchers/?lang=en&offre=noel#acheter")
    page.wait_for_url("**/bons-cadeaux/?offre=noel#acheter")
    assert page.locator(":target").count() == 1
    page.set_viewport_size(dict(width=568, height=250))
    page.goto(BASE + "bons-cadeaux/")
    # Avis unique (consent.js) : rien de Meta avant l'accord, finalités séparées, retrait possible.
    page.evaluate("localStorage.clear()")
    page.reload()
    assert page.locator("#cookieBar").bounding_box()["y"] >= 0
    assert page.evaluate("!window.fbq")
    page.locator("#ckMore").click()
    assert not page.is_checked("#ckAudience") and not page.is_checked("#ckAds")
    page.check("#ckAudience")
    page.locator("#ckSave").click()
    assert page.evaluate("localStorage.getItem('sr-consent')==='a1p0' && !window.fbq")
    page.locator("[data-cookies]").click()
    page.locator("#ckOk").click()
    page.locator("#fullName").evaluate("e=>e.value='Test'")
    page.locator("[data-cookies]").click()
    page.locator("#ckNo").click()
    assert page.input_value("#fullName") == "Test"
    assert page.evaluate("localStorage.getItem('sr-consent')==='a0p0'")
    assert page.evaluate("Array.from(fbq.queue.at(-1)).join(',')==='consent,revoke'")


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
    tab = browser.new_page(service_workers="block")
    tab.set_default_timeout(4000)
    tab.route("**/*", serve)
    tab.on("pageerror", lambda err: errors.append(str(err)))
    booking(tab)
    recover(tab, "fr")
    recover(tab, "en")
    confirmed(tab, False)
    confirmed(tab, True)
    token_url = "https://serenityrelaxbyjoao.ch/fiche/#" + "A"*43
    confirmed(tab, False, token_url)
    confirmed(tab, True, token_url)
    confirmed(tab, False, token_url, repeated=True)
    confirmed(tab, False, "https://evil.invalid/fiche/#" + "A"*43)
    mobile(tab)
    browser.close()
    assert not errors, errors
    print("OK : réservation, conditions, créneau, saisie, conflit, mobile et consentement")
