import { expect, test } from "@playwright/test";
import {
  expectDialogInsideViewport,
  expectNoHorizontalOverflow,
  mobileViewports
} from "./helpers.js";

const dialogs = [
  "#game-dialog",
  "#note-dialog",
  "#edit-game-dialog",
  "#edit-folder-dialog",
  "#subfolder-dialog",
  "#banner-dialog",
  "#password-dialog"
];

test.describe("contratos responsivos", () => {
  for (const viewport of mobileViewports) {
    test(`todos os modais cabem em ${viewport.name}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto("./");

      for (const dialogId of dialogs) {
        await page.locator(dialogId).evaluate((element) => element.showModal());
        await expectDialogInsideViewport(page, dialogId);
        await page.locator(dialogId).evaluate((element) => element.close());
      }

      await expectNoHorizontalOverflow(page);
    });

    test(`perfil cabe na viewport em ${viewport.name}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.goto("./");
      await page.evaluate(() => {
        document.querySelector("#auth-screen").hidden = true;
        document.querySelector("#app-shell").hidden = false;
        document.querySelectorAll(".view").forEach((view) => view.classList.remove("active"));
        document.querySelector("#profile-view").classList.add("active");
      });

      await expect(page.locator("#profile-view")).toBeVisible();
      await expectNoHorizontalOverflow(page);

      const uploadInput = await page.locator("#profile-avatar-file").evaluate((element) => {
        const rect = element.getBoundingClientRect();
        return { width: rect.width, right: rect.right, viewport: window.innerWidth };
      });
      expect(uploadInput.width).toBeLessThanOrEqual(2);
      expect(uploadInput.right).toBeLessThanOrEqual(uploadInput.viewport);
    });
  }
});
