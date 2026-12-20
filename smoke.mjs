import { chromium } from "playwright";
import assert from "node:assert/strict";
const b = await chromium.launch({ channel: "chrome", headless: true });
try {
  const p = await b.newPage({
    baseURL: process.env.TEST_URL || "http://127.0.0.1:3000",
  });
  p.on("pageerror", (e) => console.log(e.message));
  for (const width of [1440, 390]) {
    await p.setViewportSize({ width, height: 900 });
    await p.goto("/");
    await p.waitForTimeout(1200);
    await p.screenshot({ path: "/tmp/vs" + width + ".png" });
    assert.equal(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      true,
    );
  }
  await p.goto("/pricing");
  await p.getByText("Choose Business", { exact: true }).click();
  await p.waitForFunction(
    () => document.querySelector("[name=package]")?.value === "Business",
  );
  for (const route of [
    "about",
    "industries",
    "portfolio",
    "cost-calculator",
    "admin",
    "demo/careplus-medical-store",
    "services/business-website-development",
  ]) {
    assert.equal((await p.goto("/" + route)).status(), 200);
  }
  console.log("Smoke checks passed");
} finally {
  await b.close();
}
