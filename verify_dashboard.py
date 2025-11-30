
import asyncio
from playwright.async_api import async_playwright
import sys

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page()

        try:
            # Give the dev server time to start up
            await asyncio.sleep(5)

            await page.goto("http://localhost:5174/#/auth")

            # Wait for the login form to be ready
            await page.wait_for_selector('input[name="email"]', timeout=60000)

            # Login
            await page.fill('input[name="email"]', "test@cvai.com")
            await page.fill('input[name="password"]', "password123")
            await page.click('button[type="submit"]')

            # Wait for navigation to dashboard and verify name change
            await page.wait_for_url("http://localhost:5174/#/dashboard", timeout=60000)
            await page.wait_for_selector('body:has-text("Pro Job Copilot")', timeout=10000)
            await page.screenshot(path="/home/jules/verification/dashboard.png")

            # Navigate to profile page
            await page.goto("http://localhost:5174/#/profile")
            await page.wait_for_url("http://localhost:5174/#/profile", timeout=60000)
            await page.screenshot(path="/home/jules/verification/profile.png")

            # Navigate to home page and verify name change
            await page.goto("http://localhost:5174/")
            await page.wait_for_selector('body:has-text("Pro Job Copilot")', timeout=10000)
            await page.screenshot(path="/home/jules/verification/home.png")

            print("Verification successful!")

        except Exception as e:
            print(f"An error occurred: {e}", file=sys.stderr)
            await page.screenshot(path="/home/jules/verification/error.png")
            # Exit with a non-zero code to indicate failure
            sys.exit(1)

        finally:
            await browser.close()

if __name__ == "__main__":
    asyncio.run(main())
