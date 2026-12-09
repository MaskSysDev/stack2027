import { describe, expect, it } from "vitest";
import {
  signInInputSchema,
  signUpInputSchema,
  signUpPayloadSchema,
} from "./auth";
import {
  createTaskSchema,
  taskIdSchema,
  tasksFilterSchema,
  updateTaskSchema,
} from "./tasks";
import {
  createUserSchema,
  toggleUserBanSchema,
  usersFilterSchema,
} from "./users";

describe("task schemas", () => {
  it("aplica os defaults de criação", () => {
    const parsed = createTaskSchema.parse({ title: "  Revisar PR  " });

    expect(parsed.title).toBe("Revisar PR");
    expect(parsed.status).toBe("todo");
    expect(parsed.priority).toBe("medium");
    expect(parsed.visibility).toBe("private");
  });

  it("rejeita status, prioridade e id inválidos", () => {
    expect(
      createTaskSchema.safeParse({ title: "x", status: "doing" }).success
    ).toBe(false);
    expect(
      createTaskSchema.safeParse({ title: "x", priority: "urgent" }).success
    ).toBe(false);
    expect(taskIdSchema.safeParse("nao-e-uuid").success).toBe(false);
  });

  it("exige ao menos um campo além do id no update", () => {
    const id = "2f1b7a2c-3d4e-5f60-8a9b-0c1d2e3f4a5b";

    expect(updateTaskSchema.safeParse({ id }).success).toBe(false);
    expect(
      updateTaskSchema.safeParse({ id, title: "Novo título" }).success
    ).toBe(true);
  });

  it("preenche os defaults do filtro e aceita datas ISO com fuso", () => {
    const parsed = tasksFilterSchema.parse({});

    expect(parsed.page).toBe(1);
    expect(parsed.pageSize).toBe(10);
    expect(parsed.scope).toBe("mine");
    expect(parsed.sortBy).toBe("createdAt");
    expect(parsed.sortDir).toBe("desc");

    expect(
      createTaskSchema.safeParse({
        title: "x",
        dueDate: "2026-12-08T10:00:00-03:00",
      }).success
    ).toBe(true);
    expect(
      createTaskSchema.safeParse({ title: "x", dueDate: "08/12/2026" }).success
    ).toBe(false);
  });

  it("limita o pageSize máximo", () => {
    expect(tasksFilterSchema.safeParse({ pageSize: 101 }).success).toBe(false);
    expect(tasksFilterSchema.parse({ pageSize: "25" }).pageSize).toBe(25);
  });
});

describe("user schemas", () => {
  it("normaliza e-mail e aplica papel padrão na criação", () => {
    const parsed = createUserSchema.parse({
      name: "Maria",
      email: "  Maria@Example.COM ",
      password: "senha-segura",
    });

    expect(parsed.email).toBe("maria@example.com");
    expect(parsed.role).toBe("user");
  });

  it("aceita banned como booleano ou string de search param", () => {
    expect(usersFilterSchema.parse({ banned: "true" }).banned).toBe(true);
    expect(usersFilterSchema.parse({ banned: "false" }).banned).toBe(false);
    expect(usersFilterSchema.parse({ banned: true }).banned).toBe(true);
    expect(usersFilterSchema.parse({}).banned).toBeUndefined();
  });

  it("exige motivo ao banir e permite desbanir sem motivo", () => {
    expect(
      toggleUserBanSchema.safeParse({ userId: "u1", banned: true }).success
    ).toBe(false);
    expect(
      toggleUserBanSchema.safeParse({
        userId: "u1",
        banned: true,
        banReason: "spam",
      }).success
    ).toBe(true);
    expect(
      toggleUserBanSchema.safeParse({ userId: "u1", banned: false }).success
    ).toBe(true);
  });
});

describe("auth schemas", () => {
  it("não reaplica o tamanho mínimo de senha no login", () => {
    expect(
      signInInputSchema.safeParse({ email: "a@b.com", password: "1" }).success
    ).toBe(true);
  });

  it("exige senha dentro dos limites no cadastro", () => {
    expect(
      signUpPayloadSchema.safeParse({
        name: "Ana",
        email: "a@b.com",
        password: "1234567",
      }).success
    ).toBe(false);
    expect(
      signUpPayloadSchema.safeParse({
        name: "Ana",
        email: "a@b.com",
        password: "12345678",
      }).success
    ).toBe(true);
  });

  it("valida a confirmação de senha apenas no formulário", () => {
    const base = { name: "Ana", email: "a@b.com", password: "12345678" };

    expect(
      signUpInputSchema.safeParse({ ...base, confirmPassword: "outra" }).success
    ).toBe(false);
    expect(
      signUpInputSchema.safeParse({ ...base, confirmPassword: "12345678" })
        .success
    ).toBe(true);
    expect(
      signUpPayloadSchema.safeParse({ ...base, confirmPassword: "12345678" })
        .success
    ).toBe(true);
  });
});
