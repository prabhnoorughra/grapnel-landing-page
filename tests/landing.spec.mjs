import { expect, test } from "@playwright/test";

test("sample orders stay local and match the displayed API payloads", async ({ page }) => {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
  page.on("request", r => { if (new URL(r.url()).pathname.startsWith("/v1/")) errors.push(r.url()); });
  await page.goto("/wave");
  await page.getByText("Try an example").click();
  await expect(page).toHaveURL(/#developers$/);
  const json = async () => JSON.parse(await page.locator("pre").innerText());
  const button = name => page.getByRole("button", { name, exact: true });
  expect(await json()).toEqual({
    provider_account_id: "pac_01m9m571nvfp8vwa7xrrpaeepf",
    symbol: "AAPL", side: "buy", type: "market", time_in_force: "day", quantity: "2.5",
  });
  await button("Result").click();
  for (const [name, symbol, filled, total, remaining] of [
    ["Replay order", "AAPL", "2.5", "575.05", "$99,424.95"],
    ["BTC-USD", "BTC-USD", "0.005", "500.05", "$99,499.95"],
    ["TEST.REJECT", "TEST.REJECT", "0", "0", "$100,000.00"],
  ]) {
    await button(name).press("Enter");
    await expect(page.locator(".symbol")).toContainText("Pending");
    await expect(page.locator(".symbol")).toContainText(filled === "0" ? "Rejected" : "Filled");
    expect(await json()).toMatchObject({
      symbol, filled_size: filled, filled_notional: total,
      rejection_reason: filled === "0" ? "provider_refused" : null,
    });
    await expect(page.locator(".data")).toContainText(remaining);
  }
  expect(errors).toEqual([]);
});

test("mobile navigation, theme, FAQ and reduced motion work by keyboard", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.emulateMedia({ reducedMotion: "reduce", colorScheme: "light" });
  await page.goto("/wave");
  const menu = page.getByRole("button", { name: "Navigation menu" });
  await menu.press("Enter");
  await page.keyboard.press("Tab");
  await expect(page.locator("nav a").first()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await page.getByLabel("Toggle color theme").press("Space");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await menu.press("Enter");
  await page.getByRole("link", { name: "FAQ" }).press("Enter");
  await expect(page).toHaveURL(/#faqs$/);
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  await page.locator("summary").first().press("Space");
  await expect(page.getByText(/No money moves/)).toBeVisible();
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
});

test("content, anchors and primary actions fit without JavaScript", async ({ browser }) => {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.goto("/wave");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  for (const href of await page.locator("a").evaluateAll(links => links.map(a => a.hash))) {
    await expect(page.locator(href)).toHaveCount(1);
  }
  for (const [width, height] of [[1440,900], [1280,720], [1024,768], [768,1024], [375,812], [320,568]]) {
    await page.setViewportSize({ width, height });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    await expect(page.getByText("Try an example")).toBeInViewport({ ratio: 1 });
  }
  await page.close();
});
