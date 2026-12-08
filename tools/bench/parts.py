#!/usr/bin/env python3
"""One stream vs several parallel range requests on the same file: does splitting a big download help on THIS network?
   python3 parts.py http://PHONE_IP:8080 --pin PIN [--file 'Folder/big.mkv'] [--mb 200] [--streams 1,2,4,6]"""
import argparse, http.cookiejar, json, sys, threading, time, urllib.parse, urllib.request
ap = argparse.ArgumentParser()
ap.add_argument("base"); ap.add_argument("--pin", default=""); ap.add_argument("--file", default="")
ap.add_argument("--mb", type=int, default=200, help="how much of the file to fetch in each run"); ap.add_argument("--streams", default="1,2,4,6")
a = ap.parse_args(); base = a.base.rstrip("/")
op = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
op.open(base + "/api/login", urllib.parse.urlencode({"device": "parts", "name": "Parts", "password": a.pin}).encode(), timeout=15).read()

path, size = a.file, 0
def walk(p, depth, best):
    d = json.loads(op.open(base + "/api/list?path=" + urllib.parse.quote(p), timeout=15).read())
    for e in d.get("entries", []):
        q = (p + "/" if p else "") + e["n"]
        if e.get("d"):
            if depth < 3: walk(q, depth + 1, best)
        elif e.get("s", 0) > best[0]: best[:] = [e["s"], q]
best = [0, ""]
if not path: walk("", 0, best); size, path = best
else:
    r = urllib.request.Request(base + "/api/file?path=" + urllib.parse.quote(path), headers={"Range": "bytes=0-0"})
    size = int(op.open(r, timeout=15).headers["Content-Range"].split("/")[1])
want = min(size, a.mb << 20)
if want < (20 << 20): sys.exit("Need a file of at least 20 MB (pass --file)")
url = base + "/api/file?path=" + urllib.parse.quote(path)
print("file: %s  (%.0f MB total, testing the first %.0f MB each run)" % (path, size / 1e6, want / 1e6))

def fetch(s, e):
    n = 0
    r = urllib.request.Request(url, headers={"Range": "bytes=%d-%d" % (s, e)})
    with op.open(r, timeout=60) as f:
        while True:
            b = f.read(262144)
            if not b: break
            n += len(b)
    return n

for k in [int(x) for x in a.streams.split(",")]:
    step = -(-want // k); tot = [0] * k; t0 = time.perf_counter(); th = []
    def run(i):
        s = i * step; e = min(want, s + step) - 1
        if s <= e: tot[i] = fetch(s, e)
    for i in range(k): t = threading.Thread(target=run, args=(i,)); t.start(); th.append(t)
    for t in th: t.join()
    dt = time.perf_counter() - t0
    print("%d stream%s: %6.1f Mbit/s  (%.1f s)" % (k, " " if k == 1 else "s", sum(tot) * 8 / dt / 1e6, dt))
