from playwright.sync_api import sync_playwright
from pathlib import Path

OUTPUT_DIR = Path("knowledge_base/raw")
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

URL = "https://asbreports.in"

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)

    page = browser.new_page()

    page.goto(URL, wait_until="networkidle")

    text = page.locator("body").inner_text()

    with open(
        OUTPUT_DIR / "home.md",
        "w",
        encoding="utf-8"
    ) as f:
        f.write(text)

    browser.close()

print("SUCCESS")