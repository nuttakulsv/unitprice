"""Run with Python 3. Change UNITPRICE_BASE_URL to use a local server."""

import json
import os
import urllib.error
import urllib.parse
import urllib.request

base = os.environ.get("UNITPRICE_BASE_URL", "https://unitprice.nuttakulsv.workers.dev").rstrip("/")
params = urllib.parse.urlencode([("offer", "3@750g"), ("offer", "3.80@1kg")])
try:
    with urllib.request.urlopen(base + "/v1/compare?" + params, timeout=10) as response:
        result = json.load(response)
    print(result["verdict"])
    print(json.dumps(result, indent=2, ensure_ascii=False))
except urllib.error.HTTPError as error:
    print(json.load(error)["error"]["message"])
    raise SystemExit(1)
except (urllib.error.URLError, TimeoutError) as error:
    print("Request failed:", error)
    raise SystemExit(1)
