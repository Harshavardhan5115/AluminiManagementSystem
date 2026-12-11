import os
import time
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.by import By
from excel_reporter import write_excel_report

WEB_URL = os.environ.get("WEB_URL", "http://127.0.0.1:4173")

VIEWPORTS = [
    ("Desktop", 1440, 900),
    ("Laptop", 1280, 800),
    ("Tablet", 768, 1024),
    ("Mobile-Large", 414, 896),
    ("Mobile-Small", 375, 812),
]

PORTALS = ["Student", "Alumni", "Admin"]
MODES = ["Sign In", "Register", "Reset"]


def build_driver():
    opts = Options()
    opts.add_argument("--headless=new")
    opts.add_argument("--no-sandbox")
    opts.add_argument("--disable-dev-shm-usage")
    opts.add_argument("--disable-gpu")
    return webdriver.Chrome(options=opts)


def main():
    driver = build_driver()
    rows = []
    try:
        driver.get(WEB_URL)
        time.sleep(1)

        for idx in range(1, 301):
            start = time.perf_counter()
            portal = PORTALS[(idx - 1) % len(PORTALS)]
            mode = MODES[((idx - 1) // len(PORTALS)) % len(MODES)]
            vp_name, w, h = VIEWPORTS[(idx - 1) % len(VIEWPORTS)]

            try:
                driver.set_window_size(w, h)
                # Click portal tab
                portal_btn = driver.find_element(By.XPATH, f"//button[contains(., '{portal}')]")
                portal_btn.click()

                # Click mode tab
                mode_btn = driver.find_element(By.XPATH, f"//button[normalize-space()='{mode}']")
                mode_btn.click()

                submit_btn = driver.find_element(By.CSS_SELECTOR, "button[type='submit']")
                email_input = driver.find_element(By.CSS_SELECTOR, "input[type='email']")
                ok = submit_btn.is_displayed() and email_input.is_displayed()
                actual = f"Portal={portal}, Mode={mode}, Submit='{submit_btn.text}'"
                status = "PASS" if ok else "FAIL"
            except Exception as exc:
                actual = str(exc)[:70]
                status = "FAIL"

            elapsed = round((time.perf_counter() - start) * 1000, 2)
            rows.append({
                "test_id": f"SEL-{idx:03d}",
                "category": f"React UI ({vp_name})",
                "name": f"Case #{idx}: {portal} / {mode} at {w}x{h}",
                "target": WEB_URL,
                "expected": "Portal & form render cleanly",
                "actual": actual,
                "status": status,
                "duration_ms": elapsed,
            })
    finally:
        driver.quit()

    write_excel_report("reports/selenium_web_test_results.xlsx", "Selenium React Web Test (300 Cases)", rows)


if __name__ == "__main__":
    main()
