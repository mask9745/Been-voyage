"""Responsive check (optional, needs: pip install playwright && playwright install chromium).
Opens every main page as a visitor, a customer, the admin and the stock manager at phone, tablet and
desktop widths, and fails if any page scrolls sideways or has no <h1>.
Run with the site on http://localhost:8000:   python docs/qa/mobile-check.py
"""
import sys
from playwright.sync_api import sync_playwright

BASE = "http://localhost:8000"
WIDTHS = {"phone": 390, "tablet": 768, "desktop": 1280}
PAGES = {
    None: ["/", "/coffee", "/coffee/view?id=2", "/story", "/origins", "/origins/view?country=Kenya",
           "/flavours?flavour=sweet", "/brewing?method=pour-over", "/login", "/signup", "/nothing-here"],
    ("emma.larsen@example.com", "Customer@123"): ["/dashboard", "/shop", "/cart", "/cart/checkout", "/profile", "/profile/edit", "/account/password"],
    ("dipsagar", "Dipsagar@123"): ["/admin/dashboard", "/admin", "/admin?page=2", "/admin/customers/new", "/admin/customers/view?id=1", "/account"],
    ("aswin", "Aswin@123"): ["/stock/dashboard", "/stock", "/stock/orders", "/stock/beans/new", "/account"],
}

def run(executable=None):
    problems, checked = [], 0
    with sync_playwright() as p:
        browser = p.chromium.launch(executable_path=executable, args=["--no-sandbox"]) if executable else p.chromium.launch()
        for login, pages in PAGES.items():
            for label, width in WIDTHS.items():
                page = browser.new_page(viewport={"width": width, "height": 800})
                if login:
                    page.goto(BASE + "/login")
                    page.fill("input[name=username]", login[0])
                    page.fill("input[name=password]", login[1])
                    page.click("button[type=submit]")
                    page.wait_for_load_state()
                for path in pages:
                    page.goto(BASE + path)
                    checked += 1
                    wide = page.evaluate("document.documentElement.scrollWidth")
                    who = login[0] if login else "visitor"
                    if wide > width + 1:
                        problems.append(f"{who} {label} {path}: page is {wide}px wide")
                    if not page.query_selector("h1"):
                        problems.append(f"{who} {label} {path}: no heading")
                page.close()
        browser.close()
    return checked, problems

if __name__ == "__main__":
    n, bad = run(sys.argv[1] if len(sys.argv) > 1 else None)
    print(f"{n} page views checked, {len(bad)} problems")
    for line in bad:
        print(" -", line)
    sys.exit(1 if bad else 0)
