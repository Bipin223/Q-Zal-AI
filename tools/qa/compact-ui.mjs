const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE || "playwright"
);
import fs from "node:fs";
const out = "docs/qa/compact-ui";
fs.mkdirSync(out, { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || undefined,
  headless: true,
  args: ["--no-sandbox"],
});
const context = await browser.newContext({
  viewport: { width: 1440, height: 1000 },
});
await context.addInitScript(() =>
  localStorage.setItem(
    "qzal-user",
    JSON.stringify({ name: "QA", email: "qa@local.test" }),
  ),
);
const page = await context.newPage(),
  passed = [],
  errors = [];
page.on("pageerror", (e) => errors.push(e.message));
const check = (n, v) => {
  if (!v) throw Error(n);
  passed.push(n);
  console.log("PASS", n);
};
const bounded = async () =>
  page.locator("dialog").evaluate((el) => {
    const r = el.getBoundingClientRect();
    return {
      width: r.width,
      height: r.height,
      x: r.x,
      y: r.y,
      right: r.right,
      bottom: r.bottom,
      viewport: innerWidth,
      viewHeight: innerHeight,
      scroll: el.scrollHeight > el.clientHeight,
    };
  });
try {
  await page.goto("http://localhost:5173/dashboard");
  await page.getByText("114 files", { exact: true }).waitFor();
  check(
    "All resource groups collapsed on initial load",
    (await page.locator(".resource-disclosure[open]").count()) === 0,
  );
  check(
    "Resources remain available in collapsed groups",
    (await page
      .locator('.resource-section[aria-label="Notes"] .resource-row')
      .count()) === 16,
  );
  const notes = page.locator('.resource-section[aria-label="Notes"] > details');
  await notes.locator(":scope > summary").click();
  check("Notes expands on click", (await notes.getAttribute("open")) !== null);
  await notes.getByRole("button", { name: "Show more", exact: true }).click();
  check(
    "More notes accessible inside expanded group",
    (await notes.locator(".resource-row").count()) === 32,
  );
  await notes.locator(":scope > summary").focus();
  await page.keyboard.press("Enter");
  check(
    "Notes collapses with keyboard",
    (await notes.getAttribute("open")) === null,
  );
  await page.locator(".resource-add-menu>summary").click();
  check(
    "Add menu uses icon cards rather than native grey rows",
    await page
      .locator(".resource-add-menu nav button")
      .first()
      .evaluate(
        (el) =>
          getComputedStyle(el).display === "flex" &&
          getComputedStyle(el).flexDirection === "column",
      ),
  );
  check(
    "All six existing import routes retained",
    (await page.locator(".resource-add-menu nav button").count()) === 6,
  );
  await page.screenshot({ path: out + "/desktop-add.png" });
  await page
    .locator(".resource-add-menu nav")
    .getByRole("button", { name: "Document", exact: true })
    .click();
  await page.locator("dialog[open]").waitFor();
  let r = await bounded();
  check(
    "Desktop import is compact and inside workspace",
    r.width <= 520 && r.x >= 248 && r.y >= 0 && r.bottom <= 1000,
  );
  check(
    "Empty PDF dialog hides unnecessary text editor",
    (await page.getByLabel("Extracted study text").count()) === 0,
  );
  check(
    "Cannot save before valid source text exists",
    await page.locator("dialog .study-import-footer button").isDisabled(),
  );
  await page.screenshot({ path: out + "/desktop-import.png" });
  await page.getByRole("button", { name: "Text", exact: true }).click();
  await page
    .locator('dialog input[maxlength="160"]')
    .fill("Compact test notes");
  await page
    .getByLabel("Extracted study text")
    .fill(
      "Unit --1 Mobile Device and its Feature: A mobile device is portable. Personal: A mobile device can be personalized. Its features:- 1. Portable: Easy to carry. Companion: Always available.",
    );
  await page.locator("dialog .study-import-footer button").click();
  await page.locator("dialog").waitFor({ state: "detached" });
  check(
    "Text source saves through existing shared importer",
    (await page.getByText("Compact test notes", { exact: true }).count()) > 0,
  );
  await page.goto("http://localhost:5173/dashboard");
  await page.getByText("115 files", { exact: true }).waitFor();
  check(
    "Groups return collapsed on reload",
    (await page.locator(".resource-disclosure[open]").count()) === 0,
  );
  // Find and open saved source through resource search, not a separate demo.
  await page.getByLabel("Search library resources").fill("Compact test notes");
  await page
    .locator('.resource-section[aria-label="References"] > details > summary')
    .click();
  await page
    .getByRole("button", { name: "Read Compact test notes", exact: true })
    .click();
  await page.waitForURL("**/learn?source=*");
  await page.locator(".formatted-source").waitFor();
  check(
    "Saved flattened text has real heading elements",
    (await page.locator(".formatted-source h2").count()) >= 1 &&
      (await page.locator(".formatted-source h3").count()) >= 1,
  );
  check(
    "Saved flattened text has explicit numbered point",
    (await page.locator(".formatted-source ol li").count()) === 1,
  );
  await page.getByRole("button", { name: "Raw text", exact: true }).click();
  check(
    "Raw view retains flattened original text",
    await page
      .locator(".reader-raw")
      .innerText()
      .then((t) => t.includes("Personal: A mobile device")),
  );
  await page.getByRole("button", { name: "Formatted", exact: true }).click();
  await page.screenshot({ path: out + "/flattened-reader.png" });
  await page.goto("http://localhost:5173/dashboard");
  await page.getByText("115 files", { exact: true }).waitFor();
  await page.setViewportSize({ width: 390, height: 900 });
  await page.locator(".resource-add-menu>summary").click();
  check(
    "Mobile Add popover stays within viewport",
    await page
      .locator(".resource-add-menu .quick-menu-content")
      .evaluate((el) => {
        const r = el.getBoundingClientRect();
        return r.x >= 0 && r.right <= innerWidth;
      }),
  );
  await page.screenshot({ path: out + "/mobile-add.png" });
  await page
    .locator(".resource-add-menu nav")
    .getByRole("button", { name: "Document", exact: true })
    .click();
  r = await bounded();
  check(
    "Mobile dialog stays inside viewport",
    r.width <= 366 && r.x >= 0 && r.right <= 390 && r.y >= 0 && r.bottom <= 900,
  );
  await page
    .getByLabel("Study document")
    .setInputFiles({
      name: "bad.exe",
      mimeType: "application/octet-stream",
      buffer: Buffer.from("invalid"),
    });
  await page.getByRole("button", { name: "Extract text", exact: true }).click();
  await page.getByRole("alert").waitFor();
  check(
    "Invalid file produces visible error without enabling save",
    (await page.getByRole("alert").isVisible()) &&
      (await page.locator("dialog .study-import-footer button").isDisabled()),
  );
  await page.screenshot({ path: out + "/mobile-invalid.png" });
  await page.keyboard.press("Escape");
  check(
    "Escape closes idle import without clearing resources",
    (await page.locator("dialog").count()) === 0,
  );
  await page.goto("http://localhost:5173/dashboard");
  await page
    .getByText("115 files", { exact: true })
    .waitFor({ state: "attached" });
  await page
    .locator('.resource-section[aria-label="Notes"] > details > summary')
    .click();
  check(
    "Mobile resource groups expand",
    await page
      .locator('.resource-section[aria-label="Notes"] .resource-row')
      .first()
      .isVisible(),
  );
  check(
    "Mobile document has no horizontal overflow",
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  await page.screenshot({ path: out + "/mobile-library.png" });
  for (const width of [320, 768]) {
    await page.setViewportSize({ width, height: 700 });
    await page.locator(".resource-add-menu>summary").click();
    await page
      .locator(".resource-add-menu nav")
      .getByRole("button", { name: "Text", exact: true })
      .click();
    await page.locator("dialog[open]").waitFor();
    const size = await bounded();
    check(
      `Import fits ${width}px layout`,
      size.x >= 0 && size.right <= width && size.y >= 0 && size.bottom <= 700,
    );
    await page
      .getByRole("button", { name: "Close import", exact: true })
      .click();
    await page.goto("http://localhost:5173/dashboard");
    await page.locator(".resource-add-menu").waitFor();
  }
  check("No browser runtime errors", errors.length === 0);
  fs.writeFileSync(
    out + "/results.json",
    JSON.stringify(
      {
        passed,
        errors,
        liveProvidersTested: false,
        fixture: "Text notes created only in disposable browser profile",
      },
      null,
      2,
    ),
  );
} finally {
  await browser.close();
}
