import { test, expect } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

test("atlas traces fills and rejections, then shows corresponding API operations", async ({ page }) => {
  await page.goto("/atlas");
  await page.getByRole("link", { name: "Trace a test order" }).press("Enter");
  await expect(page).toHaveURL(/#flow$/);
  for (const [symbol, cash, status] of [
    ["AAPL", "$99,424.95", "order.filled"],
    ["BTC-USD", "$99,499.95", "order.filled"],
    ["TEST.REJECT", "$100,000.00", "order.rejected"],
  ]) {
    await page.getByRole("button", { name: symbol, exact: true }).press("Enter");
    await expect(page.locator("#flow strong")).toHaveText(cash);
    await expect(page.getByRole("status")).toContainText(status);
  }
  await page.getByRole("button", { name: /Check holdings/ }).press("Enter");
  await expect(page.locator("#guide code")).toHaveText("GET /v1/positions");
  expect(JSON.parse(await page.locator("pre").innerText())).toMatchObject({ symbol: "AAPL", quantity: "2.5" });
});

test("folio connects its three layers and walks through the example", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/folio");
  for (const name of ["Accounts", "Orders", "Holdings"]) {
    const layer = page.getByRole("button", { name: new RegExp(name) });
    await layer.press("Enter");
    await expect(layer).toHaveAttribute("aria-pressed", "true");
  }
  await page.getByText("See an order").press("Enter");
  const payload = async () => JSON.parse(await page.locator("pre").innerText());
  expect(await payload()).toMatchObject({ symbol: "AAPL", quantity: "2.5", side: "buy" });
  await page.getByText("See the fill").press("Enter");
  expect(await payload()).toMatchObject({ status: "filled", filled_notional: "575.05" });
  await page.getByText("See the balance").press("Enter");
  expect(await payload()).toMatchObject({ amount: "99424.95", currency: "USD" });
  await page.getByText("Start over").press("Enter");
  await expect(page.locator("#anatomy")).toContainText("POST /v1/orders");
  await page.locator("summary").first().press("Space");
  await expect(page.locator("details[open]")).toContainText("provider_refused");
});
