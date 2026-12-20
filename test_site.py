"""Run with Python 3.10+, websocket-client and an installed Edge or Chromium."""
import json
import os
import re
import subprocess
import tempfile
import threading
import time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.request import urlopen

import websocket


class Handler(SimpleHTTPRequestHandler):
    def handle(self):
        try:
            super().handle()
        except ConnectionResetError:
            # Edge closes idle HTTP connections when switching pages.
            pass

    def log_message(self, *args):
        pass


def validate():
    source = Path("resources.js").read_text(encoding="utf8")
    data = json.loads(source.split("window.catalog = ")[1].strip().rstrip(";"))
    items = data["resources"]
    cats = data["categories"]
    ids = {r["id"] for r in items}
    assert len(ids) == len(items) == len({r["url"].rstrip("/") for r in items})
    assert set(data["featured"]) <= ids
    for r in items:
        assert re.fullmatch("[a-z0-9-]+", r["id"]), r
        assert r["categories"] and set(r["categories"]) <= cats.keys(), r
        assert len(set(r["categories"])) == len(r["categories"]), r["id"]
        assert r["url"].startswith("https://") and " " not in r["url"]
        assert {"license", "price", "eligibility", "certificateCost"} <= r.keys()
    for key, c in cats.items():
        members = {r["id"] for r in items if key in r["categories"]}
        assert members and c["description"] and c["page"], key
        assert not {"steps", "stages", "project"}.intersection(c)
    assert (len(items), len(cats)) == (296, 33)
    paths = subprocess.check_output(["git", "ls-files", "--cached", "--others",
                                     "--exclude-standard"], text=True).splitlines()
    for f in paths:
        if not f.endswith(".html"):
            continue
        for path in re.findall(r'(?:href|src)="([^"]*)"', Path(f).read_text(encoding="utf8")):
            if not path.startswith(("https:", "mailto:", "#")):
                assert path.split("?")[0] in paths, (f, path)
    print(len(items), "unique resources,", len(cats), "categories")
    return data


def run(ws, root, data):
    sequence = 0
    errors = []

    def call(method, **params):
        nonlocal sequence
        sequence += 1
        ws.send(json.dumps(dict(id=sequence, method=method, params=params)))
        while True:
            msg = json.loads(ws.recv())
            if msg.get("method") == "Runtime.exceptionThrown":
                errors.append(msg["params"]["exceptionDetails"])
            if msg.get("id") == sequence:
                assert "error" not in msg, msg
                return msg["result"]

    def js(code):
        result = call("Runtime.evaluate", expression=code, returnByValue=True, awaitPromise=True)
        assert "exceptionDetails" not in result, result
        return result["result"].get("value")

    def go(path):
        url = root + path
        call("Page.navigate", url=url)
        for _ in range(100):
            if js("location.href === " + json.dumps(url) + " && document.readyState === 'complete'"):
                return
            time.sleep(.04)
        raise AssertionError(path)

    def key(name):
        call("Input.dispatchKeyEvent", type="keyDown", key=name, code=name,
             text="\r" if name == "Enter" else "",
             windowsVirtualKeyCode=9 if name == "Tab" else 13)
        call("Input.dispatchKeyEvent", type="keyUp", key=name, code=name)

    call("Page.enable")
    call("Runtime.enable")
    call("Network.enable")
    call("Network.setBlockedURLs", urls=["https://*", "http://formspree.io/*"])
    call("Page.addScriptToEvaluateOnNewDocument", source="""
      window.fetch = async () => {window.mockCalls = (window.mockCalls || 0) + 1; return {ok:true}};
      window.q = selector => document.querySelector(selector);
      window.count = () => document.querySelectorAll('#results article').length;
    """)
    cats = data["categories"]
    routes = {f + ".html": None for f in ("about", "contact", "index", "submit", "categories", "platforms")}
    routes.update({c["page"]: k for k, c in cats.items()})
    layout = []
    for width in (360, 1366):
        call("Emulation.setDeviceMetricsOverride", width=width, height=850,
             deviceScaleFactor=1, mobile=width < 500)
        for path, topic in routes.items():
            go(path)
            if js("document.documentElement.scrollWidth > innerWidth + 1"):
                layout.append((path, width, js("document.documentElement.scrollWidth")))
            assert js("!!q('nav.site') && !!q('main')"), path
            if topic:
                expected = sum(topic in r["categories"] for r in data["resources"])
                assert js("count()") == expected and js("!!q('h1 .graphic')"), path
                assert cats[topic]["description"] == js("q('h1 + p').textContent")
                assert js("document.querySelectorAll('article .visit').length") == expected
                assert not js("q('progress, article button, [name=list]') !== null")
            if path == "categories.html":
                assert set(js("Array.from(document.querySelectorAll('a.entry'), a=>a.getAttribute('href'))")) == {c["page"] for c in cats.values()}
                assert js("document.querySelectorAll('.entry').length") == len(cats)
            if path == "index.html":
                assert js("document.querySelectorAll('article').length") == len(data["featured"])
        print(width, len(routes), "routes checked", flush=True)
    assert not layout, layout
    go("platforms.html")
    key("Tab")
    assert js("document.activeElement.classList.contains('skip')")
    key("Enter")
    assert js("location.hash") == "#main"
    key("Tab")
    assert js("document.activeElement.name === 'query'")
    js("q('#filters summary').focus()")
    assert js("document.activeElement.tagName") == "SUMMARY"
    key("Enter")
    time.sleep(.1)
    assert js("q('#filters details').open")
    key("Tab")
    assert js("document.activeElement.name") == "topics"
    assert js("count()") == len(data["resources"])
    js("""window.setFilter = (name,value) => {
      const field = q('#filters').elements[name];
      if (field.type === 'checkbox') field.checked = value;
      else field.value = value;
      if (field.type !== 'checkbox' && field.value !== value) throw Error(name);
      field.dispatchEvent(new Event('input',{bubbles:true}));
    }""")
    for name, value in dict(query="python", category="languages", level="Beginner",
                            price="Free to Learn", type="Course", languages="Python",
                            duration="Multiple weeks", certificate="Available",
                            account="For submissions or labs", format="Video",
                            instruction="English", project=True, browser=True).items():
        js(f"setFilter('{name}',{json.dumps(value)})")
    assert js("count()") == 1 and js("q('article h3').textContent") == "Harvard CS50P"
    js("setFilter('query','xxxnoresult')")
    assert js("count()") == 0
    js("q('#filters').reset()")
    assert js("count()") == len(data["resources"])
    js("setFilter('openSource',true)")
    assert js("count()") == sum(r["openSource"] for r in data["resources"])
    go("platforms.html?subtopic=Competitive%20Programming")
    assert js("count()") == sum("Competitive Programming" in r["topics"] for r in data["resources"])
    js("q('#filters').reset()")
    assert js("count()") == len(data["resources"])
    go("index.html")
    assert "296 resources" in js("q('.eyebrow').textContent")
    assert js("q('.shortcuts a') !== null && q('.universal a').getAttribute('href') === 'categories.html'")
    js("q('.universal input').value='Harvard CS50P';q('.universal button').click()")
    for _ in range(100):
        if js("location.pathname.endsWith('/platforms.html') && !!q('#results')"):
            break
        time.sleep(.04)
    assert js("count()") == 1 and js("q('article h3').textContent") == "Harvard CS50P"
    assert js("q('article .badges').innerText.includes('Video')")
    js("q('article summary').click()")
    assert "Certificate cost" in js("q('article details').innerText")
    assert js("localStorage.length") == 0
    go("categories.html?topic=unknown")
    assert js("q('h1').textContent") == "Category unavailable"
    partial = call("Page.addScriptToEvaluateOnNewDocument", source="""
      Object.defineProperty(window, 'catalog', {
        set(data) {
          const item = data.resources[0];
          for (const field of ['topics','languages','format','instruction','price','level'])
            delete item[field];
          Object.defineProperty(window, 'catalog', {value:data});
        }, configurable:true
      });
    """)
    go("platforms.html")
    assert js("count()") == len(data["resources"])
    assert js("q('article .badges').innerText.includes('Unverified')")
    call("Page.removeScriptToEvaluateOnNewDocument", identifier=partial["identifier"])
    call("Network.setBlockedURLs", urls=["https://*", "*resources.js"])
    call("Network.setCacheDisabled", cacheDisabled=True)
    go("index.html")
    assert js("q('main').innerText.includes('Loading the directory')")
    call("Network.setBlockedURLs", urls=["https://*"])
    for path in ("submit.html", "contact.html"):
        go(path)
        assert not js("q('form').checkValidity()")
        js("""for(const el of q('form').elements){
          if(el.type==='select-one') el.selectedIndex=1;
          else if(el.type==='email') el.value='test@example.org';
          else if(el.type==='url') el.value='javascript:void(0)';
          else if(el.required) el.value='Example';
          el.dispatchEvent(new Event('input',{bubbles:true}));
        }""")
        if path == "submit.html":
            assert not js("q('form').checkValidity()")
            js("q('[name=url]').value='https://example.org';q('[name=url]').dispatchEvent(new Event('input',{bubbles:true}))")
        assert js("q('form').checkValidity()")
        js("q('form').requestSubmit()")
        assert js("window.mockCalls") == 1
        assert "success" in js("q('#form-message').textContent")
    assert not errors, errors[:1]
    print("Keyboard, filters, reset, homepage search, cards, fallback and simulated forms passed")


if __name__ == "__main__":
    data = validate()
    edge = os.getenv("BROWSER_BIN", r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe")
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as profile, ThreadingHTTPServer(("127.0.0.1", 0), Handler) as server:
        threading.Thread(target=server.serve_forever, daemon=True).start()
        proc = subprocess.Popen([edge, "--headless", "--disable-gpu", "--no-first-run",
                                 "--user-data-dir=" + profile, "--remote-debugging-port=0",
                                 "about:blank"], stderr=subprocess.DEVNULL)
        try:
            port_file = Path(profile, "DevToolsActivePort")
            for _ in range(150):
                if port_file.exists():
                    break
                time.sleep(.1)
            port = port_file.read_text().splitlines()[0]
            tabs = json.load(urlopen(f"http://127.0.0.1:{port}/json/list", timeout=5))
            tab = next(t for t in tabs if t["type"] == "page")
            socket = websocket.create_connection(tab["webSocketDebuggerUrl"], suppress_origin=True, timeout=15)
            run(socket, f"http://127.0.0.1:{server.server_port}/", data)
        finally:
            proc.terminate()
            proc.wait(timeout=10)
            server.shutdown()
