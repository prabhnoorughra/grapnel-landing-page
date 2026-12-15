import { test, expect } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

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
