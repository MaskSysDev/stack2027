import { expect, test } from "@playwright/test";

const HOME_HEADING = "Bem-vindo ao SiteSys";

test.describe("SiteSys smoke", () => {
  test("renderiza a home com navegação pública e tema claro/escuro", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(
      page.getByRole("heading", { level: 1, name: HOME_HEADING })
    ).toBeVisible();
    await expect(page.getByRole("link", { name: "Saiba mais" })).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Fale conosco" })
    ).toBeVisible();

    const htmlElement = page.locator("html");
    const initialHasDark = await htmlElement.evaluate((node) =>
      node.classList.contains("dark")
    );
    await page.getByRole("button", { name: "Alternar tema" }).click();
    const toggledHasDark = await htmlElement.evaluate((node) =>
      node.classList.contains("dark")
    );
    expect(toggledHasDark).toBe(!initialHasDark);

    await page.getByRole("button", { name: "Alternar tema" }).click();
    const restoredHasDark = await htmlElement.evaluate((node) =>
      node.classList.contains("dark")
    );
    expect(restoredHasDark).toBe(initialHasDark);
  });

  test("mantém navegação básica no mobile", async ({ browser }) => {
    const context = await browser.newContext({
      hasTouch: true,
      isMobile: true,
      viewport: { width: 390, height: 844 },
    });
    const page = await context.newPage();

    await page.goto("/");
    await expect(
      page.getByRole("heading", { level: 1, name: HOME_HEADING })
    ).toBeVisible();
    await page.getByRole("button", { name: "Alternar tema" }).click();

    await page.getByRole("button", { name: "Abrir menu de navegação" }).click();
    await page.getByRole("link", { name: "Sobre" }).click();
    await expect(
      page.getByRole("heading", { level: 1, name: "Sobre" })
    ).toBeVisible();

    await context.close();
  });

  test("navega pelas páginas públicas principais", async ({ page }) => {
    await page.goto("/about");
    await expect(
      page.getByRole("heading", { level: 1, name: "Sobre" })
    ).toBeVisible();
    await expect(
      page.getByText("Aqui ficará a apresentação do SiteSys.")
    ).toBeVisible();

    await page.goto("/contact");
    await expect(
      page.getByRole("heading", { level: 1, name: "Contato" })
    ).toBeVisible();
    await expect(
      page.getByText("Os canais de contato serão adicionados aqui.")
    ).toBeVisible();

    await page.goto("/privacy");
    await expect(
      page.getByRole("heading", { level: 1, name: "Privacidade" })
    ).toBeVisible();
    await expect(
      page.getByText("A política de privacidade será publicada aqui.")
    ).toBeVisible();

    await page.goto("/terms");
    await expect(
      page.getByRole("heading", { level: 1, name: "Termos" })
    ).toBeVisible();
    await expect(
      page.getByText("Os termos de uso serão publicados aqui.")
    ).toBeVisible();
  });
});
