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
  await expect(choices).toHaveText(["Stocks & ETFs","Crypto","Perpetual Futures","Options","Funding & Withdrawal"]);
  const detail = page.locator("#market-detail");
  await choices.first().press("ArrowDown");
  await expect(detail).toContainText("Buy and sell crypto with fiat currency");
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

test("the customer journey and service routes respect reduced motion", async ({page}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  await page.locator("#sections").getByText("How It Works").click();
  await expect(page).toHaveURL(/#how-it-works$/);
  await expect(page.locator("#how-it-works h3")).toHaveText(["Deposit","Trade","Withdraw"]);
  const animations = () => page.locator("#how-it-works, #benefits").evaluateAll(sections =>
    sections.map(section => section.getAnimations({subtree:true}).length));
  await expect.poll(animations).toEqual([3,4]);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect.poll(animations).toEqual([0,0]);
  await expect(page.locator("#developers")).toContainText("quote.ts");
  await expect(page.locator("#developers code")).toContainText("grapnel.trades.quote");
});

test("the comparison updates all four services without shifting the layout", async ({ page }) => {
  await page.goto("/#benefits");
  const section = page.locator("#benefits");
  await expect(section.locator("h3")).toHaveText(["Funding","Trading","Portfolio","Operations"]);
  const grapnel = section.getByRole("radio", { name: "With Grapnel" });
  const separate = section.getByRole("radio", { name: "Separate providers" });
  const copy = section.locator("p:visible");
  const headings = () => section.locator("h3").evaluateAll(items =>
    items.map(item => item.getBoundingClientRect().top - item.closest("section").getBoundingClientRect().top));
  for (const width of [320,390,768,1440]) {
    await page.setViewportSize({width,height:844});
    await expect(grapnel).toBeChecked();
    await expect(copy).toHaveCount(4);
    const initial = await copy.allInnerTexts();
    const positions = await headings();
    await separate.check();
    await expect(copy).toHaveCount(4);
    const alternative = await copy.allInnerTexts();
    expect(alternative.every((text,i) => text !== initial[i])).toBe(true);
    expect(await headings()).toEqual(positions);
    await separate.press("ArrowLeft");
    await expect(grapnel).toBeChecked();
    expect(await copy.allInnerTexts()).toEqual(initial);
    expect(await section.evaluate(el => el.scrollWidth <= el.clientWidth)).toBe(true);
  }
});

test("the six funding stages stay aligned with the route at every width", async ({page}) => {
  await page.goto("/#how-it-works");
  const flow = page.locator("#how-it-works");
  await expect(flow.locator("h4")).toHaveText([
    "Fiat funding","Stablecoin conversion","Venue funding",
    "Order execution","Positions & exit","Fiat withdrawal",
  ]);
  for (const width of [320,390,768,1024,1280,1440]) {
    await page.setViewportSize({width,height:900});
    const offsets = await flow.evaluate(section => {
      const line = [...section.querySelectorAll("svg")].find(el =>
        el.querySelector("path[pathLength]") && el.getBoundingClientRect().width > 0
      ).getBoundingClientRect();
      const [axis,size] = line.width > line.height ? ["x","width"] : ["y","height"];
      return [...section.querySelectorAll("li")].map((li,i) => {
        const step = li.getBoundingClientRect();
        return Math.abs(step[axis]+step[size]/2-line[axis]-line[size]*(i+.5)/6);
      });
    });
    expect(Math.max(...offsets)).toBeLessThan(2);
  }
});

test("hero pauses and resumes when the motion preference changes", async ({page}) => {
  await page.emulateMedia({reducedMotion:"no-preference"});
  await page.goto("/");
  const canvas = page.locator("#headline canvas");
  const frame = () => canvas.evaluate(el => {
    const copy = document.createElement("canvas");
    copy.width = 100;
    copy.height = 60;
    copy.getContext("2d").drawImage(el, 0, 0, 100, 60);
    return copy.toDataURL();
  });
  await page.mouse.move(420,230);
  const initial = await frame();
  await expect.poll(frame).not.toBe(initial);
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  const still = await frame();
  await page.mouse.click(520,230);
  await page.mouse.move(540,310,{steps:8});
  expect(await frame()).toBe(still);
  await page.emulateMedia({reducedMotion:"no-preference"});
  await expect.poll(frame).not.toBe(still);
});
