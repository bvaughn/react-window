import type { Page } from "@playwright/test";

/**
 * Loads a client-rendered page and waits for its rows (or cells) to render.
 *
 * page.goto() resolves on the "load" event, which may be before React has rendered the page;
 * tests that query or scroll the DOM directly (rather than using auto-waiting locators) need to wait for it.
 */
export async function gotoAndRender(page: Page, url: string) {
  await page.goto(url);
  await page.locator("[data-index], [data-row]").first().waitFor();
}
