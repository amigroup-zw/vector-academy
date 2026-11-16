// build/screenshot-report.mjs
//
// Visual-regression screenshot harness for the engineering visual standard.
//
// Renders representative lessons at desktop, tablet and mobile widths and
// captures full-page PNG screenshots into `screenshots/`. These are the
// "actual browser pixels" that the automated unit checks (vitest) cannot see,
// and they are the before/after evidence for the visual-quality overhaul.
//
// Usage:  npm run screenshot   (expects the dev server on :5176, or set BASE_URL)

import { chromium } from "playwright";

const BASE_URL = process.env.BASE_URL ?? "http://localhost:5176";

/** Representative pages. `block` is the data-block to navigate to (journey). */
const TARGETS = [
  { name: "equation-voltage", lesson: "ef-l2", block: "ef2-b03", label: "Equation: V = W/Q (typeset + Where list)" },
  { name: "equation-ohms-law", lesson: "ef-l4", block: "ef4-b03", label: "Equation: Ohm's law (V = IR + equivalent forms)" },
  { name: "schematic-nodal", lesson: "ef-l12", block: null, label: "Schematic: nodal analysis network" },
  { name: "schematic-mesh", lesson: "ef-l13", block: null, label: "Schematic: mesh analysis network" },
  { name: "diagram-superposition", lesson: "ef-l14", block: "ef14-b05-eq", label: "Diagram: superposition" },
  { name: "circuit-divider", lesson: "ef-l6", block: null, label: "Interactive circuit: voltage divider" },
];

const VIEWPORTS = [
  { name: "desktop", width: 1280, height: 900 },
  { name: "tablet", width: 820, height: 1180 },
  { name: "mobile", width: 390, height: 844 },
];

async function waitForApp(page) {
  await page.goto(BASE_URL, { waitUntil: "networkidle" });
}

async function navigateToBlock(page, blockId) {
  if (!blockId) return;
  // Advance the journey stepper until the target block appears.
  for (let i = 0; i < 12; i += 1) {
    if (await page.$(`[data-block="${blockId}"]`)) return;
    const next = page.locator('[data-journey-next]');
    if ((await next.count()) === 0) return;
    await next.click({ timeout: 3000 }).catch(() => {});
    await page.waitForTimeout(150);
  }
}

async function main() {
  const browser = await chromium.launch();
  const errors = [];
  for (const target of TARGETS) {
    const context = await browser.newContext({ viewport: VIEWPORTS[0], deviceScaleFactor: 1 });
    const page = await context.newPage();
    try {
      await waitForApp(page);
      await page.goto(`${BASE_URL}/#/lesson?id=${target.lesson}`, { waitUntil: "networkidle" });
      await page.waitForSelector('#view .lesson-section, #view .journey-stage, #view .card', { timeout: 15000 });
      await navigateToBlock(page, target.block);

      for (const vp of VIEWPORTS) {
        await page.setViewportSize({ width: vp.width, height: vp.height });
        await page.waitForTimeout(200);
        const path = `screenshots/${target.name}-${vp.name}.png`;
        await page.screenshot({ path, fullPage: true });
        console.log(`✓ ${path}  (${target.label})`);
      }
    } catch (e) {
      errors.push(`${target.name}: ${e.message.split("\n")[0]}`);
      console.error(`✗ ${target.name}: ${e.message.split("\n")[0]}`);
    } finally {
      await context.close();
    }
  }
  await browser.close();
  if (errors.length) {
    console.error("\nFailed targets:");
    for (const e of errors) console.error("  - " + e);
    process.exitCode = 1;
  } else {
    console.log("\nAll screenshots captured.");
  }
}

main();
