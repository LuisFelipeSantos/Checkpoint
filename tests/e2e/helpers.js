import { expect } from "@playwright/test";

export const mobileViewports = [
  { name: "mobile-360", width: 360, height: 800 },
  { name: "mobile-390", width: 390, height: 844 },
  { name: "tablet-768", width: 768, height: 1024 }
];

export async function expectNoHorizontalOverflow(page, selector = "body") {
  const metrics = await page.locator(selector).evaluate((element) => ({
    viewport: window.innerWidth,
    documentWidth: document.documentElement.scrollWidth,
    bodyWidth: document.body.scrollWidth,
    elementWidth: element.scrollWidth,
    elementClientWidth: element.clientWidth
  }));

  expect(metrics.documentWidth, JSON.stringify(metrics)).toBeLessThanOrEqual(metrics.viewport);
  expect(metrics.bodyWidth, JSON.stringify(metrics)).toBeLessThanOrEqual(metrics.viewport);
  expect(metrics.elementWidth, JSON.stringify(metrics)).toBeLessThanOrEqual(
    Math.max(metrics.elementClientWidth, metrics.viewport)
  );
}

export async function expectDialogInsideViewport(page, dialogId) {
  const dialog = page.locator(dialogId);
  await expect(dialog).toBeVisible();
  const metrics = await dialog.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    const form = element.querySelector("form");
    return {
      left: rect.left,
      right: rect.right,
      viewport: window.innerWidth,
      formScrollLeft: form?.scrollLeft ?? 0,
      formScrollWidth: form?.scrollWidth ?? 0,
      formClientWidth: form?.clientWidth ?? 0
    };
  });

  expect(metrics.left).toBeGreaterThanOrEqual(0);
  expect(metrics.right).toBeLessThanOrEqual(metrics.viewport);
  expect(metrics.formScrollLeft).toBe(0);
  expect(metrics.formScrollWidth).toBeLessThanOrEqual(metrics.formClientWidth);
}

export async function login(page) {
  await page.goto("./");
  await page.locator("#auth-email").fill(process.env.E2E_EMAIL || "");
  await page.locator("#auth-password").fill(process.env.E2E_PASSWORD || "");
  await page.locator("#auth-submit").click();
  await expect(page.locator("#library-view")).toBeVisible();
}

export function authenticatedWritesEnabled() {
  return Boolean(
    process.env.E2E_EMAIL &&
      process.env.E2E_PASSWORD &&
      process.env.E2E_ALLOW_WRITES === "true"
  );
}
