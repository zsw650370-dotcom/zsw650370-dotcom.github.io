"""Run on a machine with Google Chrome and chromedriver on PATH. Uses a fresh profile."""
import base64
import contextlib
import json
from pathlib import Path
import shutil
import socket
import subprocess
import threading
import time
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from urllib.request import Request, urlopen

ROOT = Path(__file__).resolve().parents[2] / "life-stage"

def api(method, url, data=None):
    payload = None if data is None else json.dumps(data).encode()
    req = Request(url, data=payload, method=method, headers={"Content-Type": "application/json"})
    with urlopen(req, timeout=25) as response:
        return json.load(response)["value"]

def wait(probe, timeout=12):
    end = time.monotonic() + timeout
    while time.monotonic() < end:
        value = probe()
        if value:
            return value
        time.sleep(.08)
    raise AssertionError("Browser state did not arrive in time")

def check(driver, site):
    sid = api("POST", driver + "/session", {"capabilities":{"alwaysMatch":{
        "browserName":"chrome","goog:chromeOptions":{"args":["--headless=new","--no-sandbox",
        "--disable-dev-shm-usage","--window-size=390,844","--user-agent=Audit Mobile MicroMessenger/8.0"]}}}})["sessionId"]
    session = driver + "/session/" + sid
    def call(method, path, data=None):
        return api(method, session+path, data)
    def js(script):
        return call("POST", "/execute/sync", {"script":script,"args":[]})
    def click(selector):
        wait(lambda: js("const b=document.querySelector("+json.dumps(selector)+");if(!b||b.disabled)return false;b.click();return true;"))
    def at(n):
        return js("return document.querySelector('[role=progressbar]')?.getAttribute('aria-valuenow')") == str(n)
    def resume(n):
        wait(lambda: js("return !!document.querySelector('#start')"))
        click("#start")
        wait(lambda: at(n))
    try:
        call("POST", "/url", {"url":site})
        click("#start")
        js("document.querySelector('[name=age]').value=29;document.querySelector('form').requestSubmit()")
        wait(lambda: at(1))
        order=js("return [...document.querySelectorAll('.opt')].map(b=>b.textContent)")
        click(".opt");wait(lambda: at(2))
        call("POST","/refresh",{});resume(2)
        click("#prev");wait(lambda: at(1))
        assert js("return [...document.querySelectorAll('.opt')].map(b=>b.textContent)")==order
        assert js("return document.querySelector('.chosen')?.textContent")==order[0]
        click(".opt:nth-of-type(2)");wait(lambda: at(2))
        original=call("GET","/window")
        other=call("POST","/window/new",{"type":"tab"})["handle"]
        call("POST","/window",{"handle":other})
        call("POST","/window",{"handle":original})
        assert at(2)
        call("POST","/goog/cdp/execute",{"cmd":"Page.setWebLifecycleState","params":{"state":"frozen"}})
        call("POST","/goog/cdp/execute",{"cmd":"Page.setWebLifecycleState","params":{"state":"active"}})
        assert at(2)
        call("POST","/url",{"url":"about:blank"});call("POST","/back",{})
        wait(lambda: at(2) or js("return !!document.querySelector('#start')"))
        if not at(2): resume(2)
        # Block the desktop export API to catch accidental fallback in WeChat mode.
        js("HTMLCanvasElement.prototype.toBlob=()=>{throw Error('Unexpected desktop export')}")
        for n in range(2,21):
            wait(lambda: at(n))
            click(".opt")
        wait(lambda: js("return !!document.querySelector('#poster')"))
        click("#poster")
        wait(lambda: js("const im=document.querySelector('dialog[open] img');return im&&im.complete&&im.naturalWidth>0"))
        assert js("return document.querySelector('dialog').textContent.includes('长按图片保存') && !document.querySelector('dialog [download]')")
        src=js("return document.querySelector('dialog img').src")
        assert src.startswith("data:image/png;base64,") and base64.b64decode(src.split(",")[1])[:8]==b"\x89PNG\r\n\x1a\n"
        print("Chrome passed: refresh, previous/edit, browser back, tab switch, freeze/thaw, 20 answers, WeChat-UA PNG preview.")
        print("Preview dimensions:", js("const i=document.querySelector('dialog img');return [i.naturalWidth,i.naturalHeight]"))
        assert js("return performance.getEntriesByType('resource').every(r=>!/^https?:/.test(r.name)||new URL(r.name).origin===location.origin)")
        call("POST","/goog/cdp/execute",{"cmd":"Emulation.setScriptExecutionDisabled","params":{"value":True}})
        call("POST","/refresh",{})
        body=call("POST","/element",{"using":"css selector","value":"main"})
        visible=call("GET","/element/"+next(iter(body.values()))+"/text")
        assert "共20题" in visible and "启用 JavaScript" in visible
        print("Chrome passed: static first screen without scripts, same-origin resources.")
    finally:
        api("DELETE",session)

if __name__ == "__main__":
    with contextlib.ExitStack() as stack:
        server=ThreadingHTTPServer(("127.0.0.1",0),partial(SimpleHTTPRequestHandler,directory=str(ROOT)))
        stack.callback(server.server_close)
        threading.Thread(target=server.serve_forever,daemon=True).start()
        stack.callback(server.shutdown)
        with socket.socket() as sock:
            sock.bind(("127.0.0.1",0))
            port=sock.getsockname()[1]
        driver="http://127.0.0.1:"+str(port)
        proc=subprocess.Popen([shutil.which("chromedriver") or "chromedriver","--port="+str(port)])
        stack.callback(proc.wait)
        stack.callback(proc.terminate)
        def ready():
            try:return api("GET",driver+"/status").get("ready")
            except OSError:return False
        wait(ready)
        check(driver,"http://127.0.0.1:"+str(server.server_port)+"/")
