import { expect, test } from "@playwright/test";
import { expectNoHorizontalOverflow, mobileViewports } from "./helpers.js";

test.describe("autenticação pública", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("./");
    await expect(page.locator("#auth-screen")).toBeVisible();
  });

  test("alterna entre entrar e criar conta", async ({ page }) => {
    await expect(page.locator("#auth-title")).toHaveText("Entrar");
    await page.locator("#auth-register-tab").click();
    await expect(page.locator("#auth-title")).toHaveText("Criar conta");
    await expect(page.locator("#auth-confirm-wrap")).toBeVisible();
    await page.locator("#auth-login-tab").click();
    await expect(page.locator("#auth-title")).toHaveText("Entrar");
    await expect(page.locator("#auth-confirm-wrap")).toBeHidden();
  });

  test("abre e fecha a tela de recuperação de senha", async ({ page }) => {
    await page.locator("#forgot-password").click();
    await expect(page.locator("#forgot-password-screen")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Esqueci minha senha" })).toBeVisible();
    await page.locator("#forgot-back-to-login").click();
    await expect(page.locator("#auth-entry")).toBeVisible();
  });

  test("não expõe chaves privilegiadas no arquivo público", async ({ request }) => {
    const response = await request.get("./supabase-config.js");
    expect(response.ok()).toBeTruthy();
    const source = await response.text();
    expect(source).toMatch(/publishableKey\s*:\s*["']sb_publishable_/);
    expect(source).not.toMatch(/publishableKey\s*:\s*["']sb_secret_/);
  });

  for (const viewport of mobileViewports) {
    test(`login não cria overflow em ${viewport.name}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.reload();
      await expect(page.locator("#auth-screen")).toBeVisible();
      await expectNoHorizontalOverflow(page);
    });
  }
});
