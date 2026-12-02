#!/usr/bin/env python3
"""Turn a Grocery Planner data file into a link that loads it on a phone.

    python3 scripts/make_link.py data.json --merge   # adds stores/items/prices to existing data
    python3 scripts/make_link.py backup.json         # replaces everything (first-time setup)

The data rides in the URL #fragment, which browsers never send to the web server.
"""
import argparse
import base64
import json
import zlib

ap = argparse.ArgumentParser()
ap.add_argument("json")
ap.add_argument("--merge", action="store_true", help="add to the data already on the phone instead of replacing it")
ap.add_argument("--app", default="https://meems-commits.github.io/Grocery-Planner/")
a = ap.parse_args()
data = json.load(open(a.json))
comp = zlib.compressobj(9, zlib.DEFLATED, -15)
raw = comp.compress(json.dumps(data, separators=(",", ":")).encode()) + comp.flush()
print(a.app.split("#")[0] + ("#merge=" if a.merge else "#import=") + base64.urlsafe_b64encode(raw).decode().rstrip("="))
