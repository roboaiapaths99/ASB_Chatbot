from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(headless=True)

    page = browser.new_page()

    page.goto("https://asbreports.in", wait_until="networkidle")

    print("TITLE:", page.title())

    print("\nFIRST 500 CHARS:\n")
    print(page.locator("body").inner_text()[:500])

    browser.close()