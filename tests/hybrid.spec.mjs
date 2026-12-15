import { expect, test } from "@playwright/test";

for (const route of ["fold", "relay", ""]) {
  test(`${route || "home"} connects the drawing and its keyboard controls to real endpoints`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`/${route}`);
    const layers = page.getByRole("group", { name: "Explore the API layers" });
    const choices = layers.getByRole("button");
    const step = page.getByRole("status");
    await expect(step).toContainText("POST /v1/orders");
    await choices.first().hover();
    await expect(step).toContainText("POST /v1/provider-accounts");
    await page.mouse.move(0, 0);
    await expect(step).toContainText("POST /v1/orders");
    await choices.last().press("Enter");
    await expect(step).toContainText("GET /v1/positions");
    await expect(choices.last()).toHaveAttribute("aria-pressed", "true");
    expect(await page.evaluate(() => document.getAnimations().length)).toBe(0);
  });

  test(`${route || "home"} shows the account impact of a simulated fill on a phone`, async ({ browser }) => {
    const page = await browser.newPage({ viewport: { width: 375, height: 812 }, hasTouch: true });
    await page.goto(`/${route}`);
    await page.getByRole("button", { name: /Accounts/ }).tap();
    await expect(page.getByRole("status")).toContainText("$100,000");
    await page.getByText("Follow a test order").tap();
    await expect(page).toHaveURL(/#order$/);
    const json = async () => JSON.parse(await page.locator("pre").innerText());
    expect(await json()).toMatchObject({ symbol: "AAPL", quantity: "2.5" });
    await page.getByText("See the fill").tap();
    expect(await json()).toMatchObject({ status: "filled", filled_notional: "575.05" });
    await page.getByText("See the balance").tap();
    expect(await json()).toMatchObject({ amount: "99424.95", currency: "USD" });
    await page.locator("summary").last().tap();
    await expect(page.locator("details[open]")).toContainText("15 seconds");
    await page.close();
  });
}

test("home uses the selected Relay landscape and preserves previous anchors", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator('[aria-label="Explore the API layers"] #range')).toHaveCount(1);
  for (const id of ["main","headline","developers","access","how-it-works","products","faqs"]) {
    await expect(page.locator(`#${id}`)).toHaveCount(1);
  }
  await expect(page.locator("#developers")).toHaveCSS("height", "0px");
});
