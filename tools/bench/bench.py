#!/usr/bin/env python3
"""LocalShare benchmark: run on a PC on the same Wi-Fi as the phone. Standard library only.
  python bench.py http://192.168.1.5:8088 [--pin 1234] [--secs 20] [--out results.csv]
Measures (1) request latency, (2) download throughput with 1/2/4/8 parallel clients.
Record phone battery % and room temperature yourself before and after (see EXPERIMENTS.md)."""
import argparse, csv, http.cookiejar, json, statistics, sys, threading, time, urllib.parse, urllib.request

ap = argparse.ArgumentParser()
ap.add_argument("base"); ap.add_argument("--pin", default=""); ap.add_argument("--secs", type=int, default=20)
ap.add_argument("--pings", type=int, default=200); ap.add_argument("--out", default="results.csv")
ap.add_argument("--clients", default="1,2,4,8"); ap.add_argument("--file", default="", help="path of a big file on the phone, default: largest in the root folder")
a = ap.parse_args(); base = a.base.rstrip("/")

_op = []
def session(n):
    if _op: return _op[0]  # one login only: the server rate-limits logins (HTTP 429)
    cj = http.cookiejar.CookieJar()
    op = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(cj))
    body = urllib.parse.urlencode({"device": "bench%d" % n, "name": "Bench%d" % n, "password": a.pin}).encode()
    op.open(base + "/api/login", body, timeout=15).read()
    _op.append(op); return op

def pct(v, p): v = sorted(v); return v[min(len(v) - 1, int(len(v) * p / 100))]
rows = []; main = session(0)

# 1. latency
lat = []
for _ in range(a.pings):
    t = time.perf_counter(); main.open(base + "/api/ping", timeout=15).read(); lat.append((time.perf_counter() - t) * 1000)
    time.sleep(0.02)
print("latency ms  median %.1f  p95 %.1f  p99 %.1f  (n=%d)" % (statistics.median(lat), pct(lat, 95), pct(lat, 99), len(lat)))
rows.append(["latency", 1, "median_ms", round(statistics.median(lat), 2)]); rows.append(["latency", 1, "p95_ms", round(pct(lat, 95), 2)]); rows.append(["latency", 1, "p99_ms", round(pct(lat, 99), 2)])

# 2. pick a file
path = a.file
if not path:
    best = (0, "")
    def walk(p, depth):
        global best
        d = json.loads(main.open(base + "/api/list?path=" + urllib.parse.quote(p), timeout=15).read())
        for e in d.get("entries", []):
            q = (p + "/" if p else "") + e["n"]
            if e.get("d"):
                if depth < 3: walk(q, depth + 1)
            elif e.get("s", 0) > best[0]: best = (e["s"], q)
    walk("", 0)
    if best[0] < 1_000_000: sys.exit("No file over 1 MB found; pass --file 'Folder/name.ext'")
    path = best[1]
print("file:", path)
url = base + "/api/file?path=" + urllib.parse.quote(path)

# 3. throughput vs parallel clients
def worker(op, stop, out):
    got = 0; slow = []
    while time.time() < stop:
        try:
            r = op.open(url, timeout=30); t0 = time.perf_counter()
            while time.time() < stop:
                b = r.read(65536)
                if not b: break
                got += len(b)
            r.close()
        except Exception as e:
            slow.append(str(e))
    out.append((got, slow))
for n in [int(x) for x in a.clients.split(",")]:
    ops = [session(i + 1) for i in range(n)]; out = []; stop = time.time() + a.secs
    th = [threading.Thread(target=worker, args=(o, stop, out)) for o in ops]
    [t.start() for t in th]; [t.join() for t in th]
    tot = sum(g for g, _ in out); errs = sum(len(e) for _, e in out)
    mbps = tot * 8 / a.secs / 1e6
    print("%d client(s): %.1f Mbit/s total, %.1f Mbit/s each, %d errors" % (n, mbps, mbps / n, errs))
    rows.append(["throughput", n, "total_mbit_s", round(mbps, 2)]); rows.append(["throughput", n, "per_client_mbit_s", round(mbps / n, 2)]); rows.append(["throughput", n, "errors", errs])
    # latency while busy
    lat2 = []
    th = [threading.Thread(target=worker, args=(o, time.time() + 6, [])) for o in ops]
    [t.start() for t in th]
    for _ in range(40):
        t = time.perf_counter(); main.open(base + "/api/ping", timeout=30).read(); lat2.append((time.perf_counter() - t) * 1000); time.sleep(0.1)
    [t.join() for t in th]
    print("   ping while %d clients download: median %.0f ms  p95 %.0f ms" % (n, statistics.median(lat2), pct(lat2, 95)))
    rows.append(["busy_latency", n, "median_ms", round(statistics.median(lat2), 2)]); rows.append(["busy_latency", n, "p95_ms", round(pct(lat2, 95), 2)])
with open(a.out, "w", newline="") as f:
    w = csv.writer(f); w.writerow(["test", "clients", "metric", "value"]); w.writerows(rows)
print("saved", a.out)
