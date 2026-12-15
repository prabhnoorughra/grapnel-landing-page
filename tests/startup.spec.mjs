import { test, expect } from "@playwright/test";

test("home shows the global trading offer and all five markets", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle("Grapnel | Open infrastructure for global trading");
  await expect(page.locator("#headline canvas")).toBeVisible();
  await expect(page.locator("#sections a")).toHaveText(["Markets","How It Works","Developers","FAQs"]);
  await expect(page.locator("main")).not.toContainText(/simulat|preview|exploring|virtual USD|dashboard example/i);
  await page.getByText("Explore the infrastructure").click();
  await expect(page).toHaveURL(/#markets$/);
  const choices = page.getByRole("group", { name: "Markets and funding" }).getByRole("button");
  await expect(choices).toHaveText(["Stocks & ETFs","Crypto","Perpetual futures","Options","Funding"]);
  const detail = page.locator("#market-detail");
  await choices.first().press("ArrowDown");
  await expect(detail).toContainText("Ethereum");
  await choices.nth(1).press("End");
  await expect(choices.last()).toBeFocused();
  await expect(detail).toContainText("local currency");
  await expect(detail.locator('[data-visible=true] text')).toHaveText(["£","¥","$","€","₹"]);
  await expect(page.locator("#developers")).not.toContainText(/AAPL|BTC|virtual/);
  await expect(page.locator("summary")).toHaveCount(5);
  await page.locator("summary").last().click();
  await expect(page.locator("details[open]")).toContainText("Availability varies by market.");
});

test("developer console builds account-scoped commands", async ({ page }) => {
  await page.goto("/");
  await page.locator("#sections").getByText("Developers").click();
  await expect(page).toHaveURL(/docs#console$/);
  await expect(page.locator("pre")).toContainText("/v1/me");
  await page.getByLabel("Endpoint").selectOption({label:"Positions"});
  await expect(page.locator("pre")).toContainText("/v1/positions?provider_account_id=$ACCOUNT_ID");
  await expect(page.locator("pre")).toContainText("Bearer $GRAPNEL_API_KEY");
});

test("mobile navigation has keyboard dismissal and valid in-page actions", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  const menu = page.getByRole("button", { name: "Navigation menu" });
  await menu.press("Enter");
  await page.keyboard.press("Tab");
  await expect(page.locator("#sections a").first()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(menu).toBeFocused();
  await expect(menu).toHaveAttribute("aria-expanded", "false");
  for (const hash of await page.locator('a[href^="#"]').evaluateAll(links => links.map(a => a.hash))) {
    await expect(page.locator(hash)).toHaveCount(1);
  }
});
