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
        "browserName":"chrome","goog:loggingPrefs":{"browser":"ALL"},"goog:chromeOptions":{"args":["--headless=new","--no-sandbox",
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
        call("POST","/goog/cdp/execute",{"cmd":"Emulation.setDeviceMetricsOverride","params":{"width":375,"height":812,"deviceScaleFactor":1,"mobile":True}})
        js("""localStorage.clear();
          const orders=DATA.questions.map(q=>q.options.map((_,i)=>i));
          const old={i:19,orders,answers:orders.map(()=>0),age:29,gender:'不透露'};
          for(const key of ['life.cultivation.v1','life.cultivation.everyday.v1'])
            localStorage.setItem(key,JSON.stringify({draft:old,last:old}));""")
        call("POST","/refresh",{})
        assert js("return !db.draft && !db.last && !document.querySelector('#last') && document.querySelector('#start').textContent.includes('开启')")
        click("#start")
        js("document.querySelector('[name=age]').value=29;document.querySelector('form').requestSubmit()")
        wait(lambda: at(1))
        assert js("""return state.orders.every((row,i)=>new Set(row).size===DATA.questions[i].options.length &&
          row.every(k=>Number.isInteger(k)&&k>=0&&k<row.length)) && state.orders.some(row=>row.some((k,i)=>k!==i))""")
        order=js("return [...document.querySelectorAll('.opt')].map(b=>b.textContent)")
        click(".opt");wait(lambda: at(2))
        call("POST","/refresh",{});resume(2)
        click("#prev");wait(lambda: at(1))
        assert js("return [...document.querySelectorAll('.opt')].map(b=>b.textContent)")==order
        assert js("return document.querySelector('.chosen')?.textContent")==order[0]
        click(".opt");wait(lambda: at(2))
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
            assert js("return [...document.querySelectorAll('.opt')].every((b,i)=>b.textContent===String.fromCharCode(65+i)+DATA.questions[state.i].options[state.orders[state.i][i]])")
            click(".opt")
        wait(lambda: js("return !!document.querySelector('#poster')"))
        assert js("return document.querySelector('.report').innerText.includes('系统故障·隐藏结局')")
        js("""window.drawn=[]; const original=CanvasRenderingContext2D.prototype.fillText;
             CanvasRenderingContext2D.prototype.fillText=function(t,...a){window.drawn.push(t);return original.call(this,t,...a)}""")
        click("#poster")
        wait(lambda: js("const im=document.querySelector('dialog[open] img');return im&&im.complete&&im.naturalWidth>0"))
        assert js("return document.querySelector('dialog').textContent.includes('长按图片保存') && !document.querySelector('dialog [download]')")
        src=js("return document.querySelector('dialog img').src")
        assert src.startswith("data:image/png;base64,") and base64.b64decode(src.split(",")[1])[:8]==b"\x89PNG\r\n\x1a\n"
        print("Chrome passed: refresh, previous/edit, browser back, tab switch, freeze/thaw, 20 answers, WeChat-UA PNG preview.")
        assert js("return drawn.join('').includes('易经奖励卡') && drawn.join('').includes('冲击小动作')")
        size=js("const im=document.querySelector('dialog img');return [im.naturalWidth,im.naturalHeight]")
        click(".close")
        assert js("""const style=document.createElement('style');style.textContent='*,*::after{animation:none!important}';document.head.append(style);
          const found=new Set(); let terminal=false;
          for(let i=0;i<3000 && (found.size<4 || !terminal);i++){
            const answers=DATA.questions.map(q=>Math.floor(Math.random()*q.options.length));
            const sample={...state,answers,age:16+Math.floor(Math.random()*45)};
            const result=score(answers,sample.age);
            if(found.has(result.tier) && (terminal||result.stage!==5))continue;
            report(sample);
            const card=document.querySelector('.gcard'),rect=card.getBoundingClientRect();
            if(!card.classList.contains('r'+result.tier)||!card.textContent.includes(rarity[result.tier])||
               !!card.querySelector('.cardnote')!==(result.tier===3) || innerWidth!==375 ||
               rect.right>375.5 || rect.left<0 || card.scrollWidth>card.clientWidth+1)return false;
            if(result.stage===5){if(!card.textContent.includes('见群龙无首，吉'))return false;terminal=true}
            for(const el of card.querySelectorAll('h2,p,small')){
              const range=document.createRange();range.selectNodeContents(el);
              if([...range.getClientRects()].some(r=>r.width && (r.right>rect.right+1||r.left<rect.left-1)))return false;
            }
            const blocks=[...card.children].map(n=>n.getBoundingClientRect());
            if(blocks.some((b,k)=>k && b.top<blocks[k-1].bottom-1))return false;
            found.add(result.tier)
          }
          return found.size===4 && terminal""")
        assert not [x for x in call("POST","/log",{"type":"browser"}) if x["level"]=="SEVERE"]
        print("Passed: v1 isolation, shuffled orders, four rarities, final verse, hidden ending, poster text, 375px layout and error console.")
        print("Preview dimensions:", size)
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
