import { test, expect } from "@playwright/test";

test("terrain links to market detail without presenting research as available", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Derivatives" }).press("Enter");
  await expect(page).toHaveURL(/#markets$/);
  const markets = page.getByRole("group", { name: "Markets and funding" });
  const detail = page.locator("#market-detail");
  await expect(markets.getByRole("button", { name: /Perpetual futures Exploring/ })).toHaveAttribute("aria-pressed", "true");
  await expect(detail).toContainText("aren’t available");
  await markets.getByRole("button", { name: /Perpetual futures Exploring/ }).press("ArrowDown");
  await expect(markets.getByRole("button", { name: /Options Exploring/ })).toBeFocused();
  await expect(detail).toContainText("not part of the current API");
  await markets.getByRole("button", { name: /Stablecoin funding Exploring/ }).press("Enter");
  await expect(detail).toContainText("no deposits or withdrawals");
  await markets.getByRole("button", { name: /Spot crypto Preview/ }).press("Enter");
  await expect(detail).toContainText("Bitcoin");
  expect(await detail.evaluate(el => el.getAnimations({ subtree: true }).length)).toBe(0);
});

test("changing the market keeps the account, endpoint and displayed stage", async ({ page }) => {
  await page.goto("/#order");
  const order = page.locator("#order");
  const json = async () => JSON.parse(await order.locator("pre").innerText());
  const stock = await json();
  await order.getByRole("button", { name: "BTC-USD" }).click();
  expect(await json()).toEqual({ ...stock, symbol: "BTC-USD", quantity: "0.005" });
  await expect(order).toContainText("POST /v1/orders");
  await order.getByText("See the fill").click();
  expect(await json()).toMatchObject({ status: "filled", filled_notional: "500.05" });
  await order.getByText("See the balance").click();
  expect(await json()).toMatchObject({ amount: "99499.95", currency: "USD" });
  await order.getByRole("button", { name: "AAPL" }).click();
  expect(await json()).toMatchObject({ amount: "99424.95", currency: "USD" });
});

test("mobile navigation has keyboard dismissal and valid in-page actions", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  const menu = page.getByRole("button", { name: "Navigation menu" });
  await menu.press("Enter");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Markets", exact: true })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  for (const hash of await page.locator("a").evaluateAll(links => links.map(a => a.hash))) {
    await expect(page.locator(hash)).toHaveCount(1);
  }
});
