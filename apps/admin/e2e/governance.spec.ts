import { expect, test } from "@playwright/test";
import type { GovernanceFixture } from "./fixtures";
import { createGovernanceFixture, signInInPage } from "./fixtures";

const LOGIN_REDIRECT_URL = /\/login\?redirect=/u;
const LOGIN_URL = /\/login/u;
const DASHBOARD_URL = /\/dashboard/u;
const USERS_URL = /\/users/u;

let fixture: GovernanceFixture;

test.describe("governança RBAC/ABAC e UI do AdminSys", () => {
  test.beforeAll(async () => {
    fixture = await createGovernanceFixture();
  });

  test.afterAll(async () => {
    await fixture.cleanup();
  });

  test("bloqueia rotas privadas e não vaza dados no SSR anônimo", async ({
    page,
    request,
  }) => {
    const secretTaskTitle = `Segredo SSR ${fixture.runId}`;
    await fixture.createTask({
      ownerId: fixture.userOne.id,
      title: secretTaskTitle,
      visibility: "private",
    });

    await page.goto("/dashboard");
    await expect(page).toHaveURL(LOGIN_REDIRECT_URL);
    await page.goto("/tasks");
    await expect(page).toHaveURL(LOGIN_REDIRECT_URL);
    await page.goto("/users");
    await expect(page).toHaveURL(LOGIN_REDIRECT_URL);

    const htmlResponse = await request.get("/users");
    const html = await htmlResponse.text();
    expect(html).not.toContain(fixture.superadmin.email);
    expect(html).not.toContain(fixture.userOne.email);
    expect(html).not.toContain(secretTaskTitle);

    const apiUsersResponse = await request.get("/api/trpc/user.list");
    expect(apiUsersResponse.status()).toBe(401);
  });

  test("restringe usuário comum em navegação, dashboard, /users e tarefas", async ({
    browser,
  }) => {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 720 },
    });
    const page = await context.newPage();

    const userTwoPrivateTitle = `Privada U2 ${fixture.runId}`;
    await fixture.createTask({
      ownerId: fixture.userTwo.id,
      title: userTwoPrivateTitle,
      visibility: "private",
    });

    await signInInPage(page, fixture.userOne);

    await expect(
      page.getByRole("heading", { level: 1, name: "Visão geral" })
    ).toBeVisible();
    await expect(page.getByText("Minhas tarefas")).toBeVisible();
    await expect(page.getByText("Tarefas do sistema")).toBeHidden();
    await expect(page.getByRole("link", { name: "Usuários" })).toBeHidden();

    await page.goto("/users");
    await expect(page).toHaveURL(DASHBOARD_URL);

    await page.goto("/tasks");
    await expect(
      page.getByRole("heading", { level: 1, name: "Tarefas" })
    ).toBeVisible();
    await expect(page.getByText(userTwoPrivateTitle)).toBeHidden();

    const ownTitle = `Tarefa U1 ${fixture.runId}`;
    await page.getByRole("button", { name: "Nova tarefa" }).click();
    const taskDialog = page.getByRole("dialog", { name: "Criar tarefa" });
    await expect(taskDialog.getByLabel("Bloquear alterações")).toHaveCount(0);
    await taskDialog.getByLabel("Título").fill(ownTitle);
    await taskDialog.getByRole("button", { name: "Criar tarefa" }).click();
    await expect(page.getByText(ownTitle)).toBeVisible();

    await page.getByRole("button", { name: "Abrir menu do usuário" }).click();
    await page.getByRole("menuitem", { name: "Sair" }).click();
    await expect(page).toHaveURL(LOGIN_URL);

    await context.close();
  });

  test("aplica hierarquia em /users, banimento, desbanimento e invalidação de sessão banida/revogada", async ({
    browser,
  }) => {
    const adminContext = await browser.newContext({
      viewport: { width: 1280, height: 720 },
    });
    const adminPage = await adminContext.newPage();

    const userOneContext = await browser.newContext({
      viewport: { width: 1280, height: 720 },
    });
    const userOnePage = await userOneContext.newPage();

    await signInInPage(userOnePage, fixture.userOne);
    await expect(
      userOnePage.getByRole("heading", { level: 1, name: "Visão geral" })
    ).toBeVisible();

    await signInInPage(adminPage, fixture.admin);
    await adminPage.getByRole("link", { name: "Usuários" }).click();
    await expect(adminPage).toHaveURL(USERS_URL);
    await expect(
      adminPage.getByRole("heading", { name: "Matriz de permissões" })
    ).toBeVisible();

    await adminPage.getByRole("button", { name: "Novo usuário" }).click();
    const createUserDialog = adminPage.getByRole("dialog", {
      name: "Novo usuário",
    });
    const roleSelect = createUserDialog.getByLabel("Papel", { exact: true });
    await expect(roleSelect).toBeDisabled();
    await adminPage.keyboard.press("Escape");
    await expect(createUserDialog).toBeHidden();

    const searchInput = adminPage.getByPlaceholder("Digite para buscar...");
    await searchInput.click();
    await searchInput.fill(fixture.domain);

    const superadminRow = adminPage.getByRole("row").filter({
      has: adminPage.getByRole("cell", {
        name: fixture.superadmin.email,
        exact: true,
      }),
    });
    await expect(superadminRow).toBeVisible();
    await expect(
      superadminRow.getByRole("button", { name: "Banir" })
    ).toHaveCount(0);
    await expect(superadminRow.locator("select")).toHaveCount(0);

    const peerAdminRow = adminPage.getByRole("row").filter({
      has: adminPage.getByRole("cell", {
        name: fixture.peerAdmin.email,
        exact: true,
      }),
    });
    await expect(peerAdminRow).toBeVisible();
    await expect(
      peerAdminRow.getByRole("button", { name: "Banir" })
    ).toHaveCount(0);
    await expect(peerAdminRow.locator("select")).toHaveCount(0);

    const selfAdminRow = adminPage.getByRole("row").filter({
      has: adminPage.getByRole("cell", {
        name: fixture.admin.email,
        exact: true,
      }),
    });
    await expect(selfAdminRow).toBeVisible();
    await expect(
      selfAdminRow.getByRole("button", { name: "Banir" })
    ).toHaveCount(0);

    const userOneRow = adminPage.getByRole("row").filter({
      has: adminPage.getByRole("cell", {
        name: fixture.userOne.email,
        exact: true,
      }),
    });
    await expect(userOneRow).toBeVisible();
    await userOneRow.getByRole("button", { name: "Banir" }).click();
    await adminPage
      .getByLabel("Motivo")
      .fill("Sessão encerrada pelo teste E2E");
    await adminPage.getByRole("button", { name: "Banir usuário" }).click();
    await expect(userOneRow.getByText("Banido")).toBeVisible();

    await userOnePage.reload();
    await expect(userOnePage).toHaveURL(LOGIN_URL);

    await userOneRow.getByRole("button", { name: "Desbanir" }).click();
    await adminPage.getByRole("button", { name: "Desbanir usuário" }).click();
    await expect(userOneRow.getByText("Ativo")).toBeVisible();

    const userTwoContext = await browser.newContext({
      viewport: { width: 1280, height: 720 },
    });
    const userTwoPage = await userTwoContext.newPage();
    await signInInPage(userTwoPage, fixture.userTwo);
    await fixture.revokeUserSessions(fixture.userTwo.id);
    await userTwoPage.reload();
    await expect(userTwoPage).toHaveURL(LOGIN_URL);

    await userTwoContext.close();
    await userOneContext.close();
    await adminContext.close();
  });

  test("permite superadmin promover e rebaixar papel e valida tema, acessibilidade e mobile", async ({
    browser,
  }) => {
    const superContext = await browser.newContext({
      viewport: { width: 1280, height: 720 },
    });
    const superPage = await superContext.newPage();

    await signInInPage(superPage, fixture.superadmin);

    await superPage.keyboard.press("Tab");
    const skipLink = superPage.getByRole("link", {
      name: "Pular para o conteúdo",
    });
    await expect(skipLink).toBeFocused();
    await expect(skipLink).toHaveAttribute("href", "#main-content");

    const htmlElement = superPage.locator("html");
    const initialHasDark = await htmlElement.evaluate((node) =>
      node.classList.contains("dark")
    );
    await superPage.getByRole("button", { name: "Alternar tema" }).click();
    const toggledHasDark = await htmlElement.evaluate((node) =>
      node.classList.contains("dark")
    );
    expect(toggledHasDark).toBe(!initialHasDark);

    await superPage.getByRole("link", { name: "Usuários" }).click();
    await superPage
      .getByPlaceholder("Digite para buscar...")
      .fill(fixture.userOne.email);

    const userOneRow = superPage.getByRole("row").filter({
      has: superPage.getByRole("cell", {
        name: fixture.userOne.email,
        exact: true,
      }),
    });
    const roleSelect = userOneRow.getByLabel(
      `Alterar papel de ${fixture.userOne.name}`
    );
    await expect(roleSelect).toBeVisible();
    await roleSelect.selectOption("admin");
    await expect(
      superPage.getByText("Papel do usuário atualizado.")
    ).toBeVisible();

    await superPage.reload();
    const persistedSelect = superPage
      .getByRole("row")
      .filter({
        has: superPage.getByRole("cell", {
          name: fixture.userOne.email,
          exact: true,
        }),
      })
      .getByLabel(`Alterar papel de ${fixture.userOne.name}`);
    await expect(persistedSelect).toHaveValue("admin");

    await persistedSelect.selectOption("user");
    await expect(persistedSelect).toHaveValue("user");
    await superContext.close();

    const mobileContext = await browser.newContext({
      hasTouch: true,
      isMobile: true,
      viewport: { width: 390, height: 844 },
    });
    const mobilePage = await mobileContext.newPage();

    await mobilePage.goto("/");
    await mobilePage.getByRole("button", { name: "Alternar tema" }).click();

    await signInInPage(mobilePage, fixture.admin);
    await mobilePage
      .getByRole("button", { name: "Alternar barra lateral" })
      .click();
    const mobileNavLink = mobilePage.getByRole("link", { name: "Usuários" });
    await expect(mobileNavLink).toBeVisible();
    await mobileNavLink.click();

    await expect(mobilePage).toHaveURL(USERS_URL);
    await expect(
      mobilePage.getByRole("heading", { name: "Matriz de permissões" })
    ).toBeVisible();

    await mobileContext.close();
  });
});
