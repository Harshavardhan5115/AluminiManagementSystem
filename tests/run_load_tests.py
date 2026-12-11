import os
import time
from concurrent.futures import ThreadPoolExecutor, as_completed
import requests
from excel_reporter import write_excel_report

BASE_URL = os.environ.get("BACKEND_URL", "http://127.0.0.1:8081").rstrip("/")

ENDPOINTS = [
    ("GET", "index.php", None, "Health Check"),
    ("GET", "viewevents.php", None, "Events API"),
    ("GET", "viewjobs.php", None, "Jobs API"),
    ("GET", "viewannouncement.php", None, "Announcements API"),
    ("GET", "view_alumni_directory.php", None, "Directory API"),
    ("GET", "view_communities.php", None, "Communities API"),
    ("GET", "viewfund.php", None, "Funds API"),
    ("GET", "getalumnicount.php", None, "Stats API"),
    ("GET", "getstudentcount.php", None, "Stats API"),
    ("GET", "getactiveeventscount.php", None, "Stats API"),
    ("GET", "getjobpostscount.php", None, "Stats API"),
    ("GET", "getrecentactivity.php", None, "Stats API"),
    ("GET", "viewmentor.php", None, "Mentorship API"),
    ("GET", "get_available_mentors.php", None, "Mentorship API"),
    ("POST", "login.php", {"email": "invalid@test.com", "password": "wrong"}, "Auth Load"),
]


def run_single(idx: int) -> dict:
    method, ep, data, category = ENDPOINTS[(idx - 1) % len(ENDPOINTS)]
    url = f"{BASE_URL}/{ep}"
    start = time.perf_counter()
    try:
        if method == "GET":
            resp = requests.get(url, timeout=15)
        else:
            resp = requests.post(url, data=data, timeout=15)
        elapsed_ms = round((time.perf_counter() - start) * 1000, 2)
        ok = resp.status_code == 200
        return {
            "test_id": f"LOAD-{idx:03d}",
            "category": category,
            "name": f"Concurrent {method} #{idx} -> {ep}",
            "target": url,
            "expected": "HTTP 200 (<5000ms)",
            "actual": f"HTTP {resp.status_code} ({elapsed_ms}ms)",
            "status": "PASS" if ok and elapsed_ms < 5000 else "FAIL",
            "duration_ms": elapsed_ms,
        }
    except Exception as exc:
        elapsed_ms = round((time.perf_counter() - start) * 1000, 2)
        return {
            "test_id": f"LOAD-{idx:03d}",
            "category": category,
            "name": f"Concurrent {method} #{idx} -> {ep}",
            "target": url,
            "expected": "HTTP 200 (<5000ms)",
            "actual": str(exc)[:80],
            "status": "FAIL",
            "duration_ms": elapsed_ms,
        }


def main():
    total = 300
    rows = [None] * total
    with ThreadPoolExecutor(max_workers=15) as pool:
        futures = {pool.submit(run_single, i): i for i in range(1, total + 1)}
        for fut in as_completed(futures):
            idx = futures[fut]
            rows[idx - 1] = fut.result()

    write_excel_report("reports/load_test_results.xlsx", "Load Test (300 Cases)", rows)


if __name__ == "__main__":
    main()
