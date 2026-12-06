#!/usr/bin/env python3
"""LocalShare connection check. Run on the PC that cannot open the page. Standard library only.
  python3 check.py 10.147.210.18 8080
Says whether the phone is reachable, whether the app answers, and whether the page speaks http or https."""
import socket, ssl, sys, time, urllib.request

host = sys.argv[1] if len(sys.argv) > 1 else input("Phone IP: ")
port = int(sys.argv[2]) if len(sys.argv) > 2 else 8080
T = 4

def line(ok, msg): print(("  OK   " if ok else "  FAIL ") + msg)

print("Checking %s:%d from this computer\n" % (host, port))
t0 = time.time()
try:
    s = socket.create_connection((host, port), timeout=T); s.close()
    line(True, "TCP connect works (%.0f ms): the phone is reachable and the app is listening" % ((time.time() - t0) * 1000))
except socket.timeout:
    line(False, "TCP connect TIMED OUT. Nothing answers. Likely: this PC and the phone are not on the same network, or the Wi-Fi / hotspot blocks devices from talking to each other (client isolation), or the IP changed. The app cannot fix this.")
    sys.exit(1)
except ConnectionRefusedError:
    line(False, "TCP connect REFUSED. The phone is reachable but LocalShare is not listening on this port: start sharing, and check the port number in the app."); sys.exit(1)
except OSError as e:
    line(False, "Cannot connect (%s). Usually: wrong IP, or this PC has no route to it." % e); sys.exit(1)

def get(url):
    ctx = ssl.create_default_context(); ctx.check_hostname = False; ctx.verify_mode = ssl.CERT_NONE
    return urllib.request.urlopen(url, timeout=T, context=ctx)

try:
    r = get("http://%s:%d/api/info" % (host, port)); line(True, "http:// works (status %d). Open  http://%s:%d/  in the browser" % (r.status, host, port))
except Exception as e:
    line(False, "http:// did not answer normally (%s)" % e)
try:
    r = get("https://%s:%d/api/info" % (host, port)); line(True, "https:// works (status %d). The browser will warn about the certificate once: choose Advanced, then Continue" % r.status)
except ssl.SSLError as e:
    line(False, "https:// fails (%s). The phone is serving plain http:// on this port, so open http://, not https://" % (e.reason or e))
except Exception as e:
    line(False, "https:// did not answer (%s)" % e)
