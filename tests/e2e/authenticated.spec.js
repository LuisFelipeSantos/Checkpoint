import { expect, test } from "@playwright/test";
import {
  authenticatedWritesEnabled,
  expectDialogInsideViewport,
  expectNoHorizontalOverflow,
  login
} from "./helpers.js";

test.describe("fluxos autenticados", () => {
  test.skip(
    !authenticatedWritesEnabled(),
    "Configure E2E_EMAIL, E2E_PASSWORD e E2E_ALLOW_WRITES=true usando uma conta exclusiva de QA."
  );
  test.describe.configure({ mode: "serial" });

  test("navegação, modais e CRUD isolado", async ({ page }) => {
    await login(page);
    const gameTitle = `E2E ${Date.now()}`;

    await page.locator("#open-profile").click();
    await expect(page.locator("#profile-view")).toBeVisible();
    await page.locator("#profile-back").click();

    await page.getByRole("button", { name: "Atividade", exact: true }).click();
    await expect(page.locator("#activity-view")).toBeVisible();
    await page.getByRole("button", { name: "Dados", exact: true }).click();
    await expect(page.locator("#data-view")).toBeVisible();
    await page.getByRole("button", { name: "Biblioteca", exact: true }).click();

    await page.locator("#open-add-game").click();
    await expectDialogInsideViewport(page, "#game-dialog");
    await page.locator("#new-game-title").fill(gameTitle);
    await page.locator("#new-game-status").selectOption({ label: "Em andamento" });
    await page.locator("#game-form button[type='submit']").click();

    const gameCard = page.locator(".game-card").filter({ hasText: gameTitle });
    await expect(gameCard).toBeVisible();
    await gameCard.click();
    await expect(page.locator("#game-detail-title")).toHaveText(gameTitle);

    await page.locator("#new-folder").click();
    await page.locator("#folder-kind").selectOption("folder");
    await page.locator("#subfolder-name").fill("Pasta E2E");
    await page.locator("#folder-submit").click();
    await expect(page.locator(".folder-item").filter({ hasText: "Pasta E2E" })).toBeVisible();

    await page.locator("#new-folder").click();
    await page.locator("#folder-kind").selectOption("subfolder");
    await page.locator("#subfolder-parent").selectOption({ label: "Pasta E2E" });
    await page.locator("#subfolder-name").fill("Subpasta E2E");
    await page.locator("#folder-submit").click();
    await expect(page.locator(".subfolder-item").filter({ hasText: "Subpasta E2E" })).toBeVisible();

    await page.locator("#new-note").click();
    await page.locator("#new-note-title").fill("Tarefa E2E");
    await page.locator("#new-note-content").fill("Criada automaticamente pelo Playwright.");
    await page.locator("#note-form button[type='submit']").click();
    const taskCard = page.locator(".note-item").filter({ hasText: "Tarefa E2E" });
    await expect(taskCard).toBeVisible();
    await taskCard.locator(".check-btn").click();
    await expect(taskCard).toHaveClass(/completed/);

    await page.locator("[data-type-filter='task']").click();
    await page.locator("[data-status-filter='done']").click();
    await expect(taskCard).toBeVisible();
    await page.locator("#clear-content-filters").click();

    await page.locator("#edit-game").click();
    await page.locator("#edit-game-status").selectOption({ label: "Dropado" });
    await page.locator("#edit-game-form button[type='submit']").click();
    await expect(page.locator(".hero-content .status-pill")).toHaveText("Dropado");

    await page.getByRole("button", { name: /Voltar à biblioteca/ }).click();
    await expectNoHorizontalOverflow(page);

    page.once("dialog", (dialog) => dialog.accept());
    await gameCard.click();
    await page.locator("#edit-game").click();
    await page.locator("#delete-game").click();
    await expect(page.locator("#library-view")).toBeVisible();
    await expect(page.locator(".game-card").filter({ hasText: gameTitle })).toHaveCount(0);
  });
});
