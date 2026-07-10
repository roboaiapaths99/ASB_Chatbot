from playwright.sync_api import sync_playwright
from urllib.parse import urljoin, urlparse
from pathlib import Path
import re

BASE_URL = "https://asbreports.in"

OUTPUT_DIR = Path("knowledge_base/raw")
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

visited = set()


def sanitize_filename(url):
    path = urlparse(url).path.strip("/")

    if not path:
        return "home.md"

    path = re.sub(r"[^a-zA-Z0-9_-]", "_", path)

    return f"{path}.md"


with sync_playwright() as p:

    browser = p.chromium.launch(headless=True)

    page = browser.new_page()

    page.goto(BASE_URL, wait_until="networkidle")

    links = page.locator("a").evaluate_all(
        """
        els => els.map(e => e.href)
        """
    )

    urls = []

    for link in links:

        if not link:
            continue

        if "asbreports.in" not in link:
            continue

        clean = link.split("#")[0]

        if clean not in urls:
            urls.append(clean)

    urls.insert(0, BASE_URL)

    print(f"Found {len(urls)} URLs")

    for url in urls:

        try:

            page.goto(url, wait_until="networkidle", timeout=30000)

            text = page.locator("body").inner_text()

            filename = sanitize_filename(url)

            filepath = OUTPUT_DIR / filename

            with open(filepath, "w", encoding="utf-8") as f:
                f.write(text)

            print(f"Saved: {filename}")

        except Exception as e:

            print(f"Failed: {url}")
            print(e)

    browser.close()