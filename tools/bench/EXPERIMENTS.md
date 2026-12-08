# LocalShare measurements (free, ~1 hour)
Setup: phone = host (LocalShare running, screen on, plugged OUT of charger), PC on same Wi-Fi. Put one 100-300 MB video in the shared folder.
Note first: phone model, Android version, router model, 2.4/5 GHz, distance (m).

1. Battery: note battery % and time. Run step 2. Note battery % after.
2. PC: `python bench.py http://PHONE_IP:PORT --secs 20 --out run1.csv` (add `--pin 1234` if set). Repeat 3 times (run1..run3).
3. Two real devices: open the web UI on a 2nd phone, play the video while step 2 runs; note whether it stutters.
4. Game sync: open Retro Racer room on 2 devices, note how many seconds until the ghost car moves after Start (stopwatch), 5 tries.
5. Send me: the 3 CSVs, the console output, your notes. I write the paper.

## Does splitting a big download help? (parts.py)
`python3 tools/bench/parts.py http://PHONE_IP:8080 --pin PIN --mb 200 --streams 1,2,4,6`
Fetches the same 200 MB with 1, 2, 4 and 6 parallel range requests and prints Mbit/s. Run it on 2.4 GHz, 5 GHz and the hotspot. If the numbers are about equal, the radio is the limit; if more streams are faster, the big-file download in the browser (pdl.js) is worth it on that network.
