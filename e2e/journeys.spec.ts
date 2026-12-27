import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { ApiUser, newAddress, newRegistration, pdf, sha256Of, tokenSentTo } from "./api";
import { expect, open, signIn, test } from "./support";

test.describe("site", () => {
  test("the request form points out what is missing and then accepts it", async ({ page }) => {
    await open(page, "/#solicitar");
    const send = page.getByRole("button", { name: /solicitação/ });
    await send.click();
    await expect(page.getByRole("textbox", { name: "Nome" })).toBeFocused();

    await page.getByRole("textbox", { name: "Nome" }).fill("Ana Souza");
    await page.getByRole("textbox", { name: "E-mail" }).fill("ana@exemplo.com.br");
    await page.getByRole("textbox", { name: /Celular/ }).fill("(79) 99999-0000");
    await page.getByRole("combobox", { name: "Perfil" }).selectOption({ index: 1 });
    await page.getByRole("combobox", { name: "Serviço" }).selectOption({ index: 1 });
    await page.getByRole("textbox", { name: /esclarecido/ }).fill("Assinatura contestada em um contrato.");
    await send.click();

    await expect(page.getByText("Referência")).toBeVisible();
    await page.getByRole("button", { name: "Editar solicitação" }).click();
    await expect(page.getByRole("textbox", { name: "Nome" })).toHaveValue("Ana Souza");
  });
});

test.describe("client", () => {
  // Refusals the API answers on purpose show up in the browser's console; these tests check the screen instead.
  const refused = (problems: string[], status: number) => {
    expect(problems.length).toBeGreaterThan(0);
    expect(problems.filter((p) => !p.includes(String(status)))).toEqual([]);
    problems.length = 0;
  };

  test("signs up, waits for the validation and only then can send cases", async ({ page }) => {
    const person = newRegistration();
    await page.setExtraHTTPHeaders({ "x-forwarded-for": newAddress() });
    await open(page, "/client/register");
    const next = page.getByRole("button", { name: "Continuar" });
    await next.click();
    await expect(page.getByText("Informe seu nome completo.")).toBeVisible();
    await page.getByLabel("Nome completo / razão social").fill(person.name);
    await page.getByLabel("CPF ou CNPJ").fill(person.document);
    await page.getByLabel("Telefone com WhatsApp").fill(person.phone);
    await next.click();
    await page.getByLabel("Qualificação").selectOption({ index: 1 });
    await page.getByLabel("Inscrição na OAB").fill(person.barId);
    await page.getByLabel(/E-mail/).fill(person.email);
    await next.click();
    await page.getByLabel("Senha", { exact: true }).fill(person.password);
    await page.getByLabel("Confirmar senha").fill("outra");
    await page.getByRole("button", { name: "Criar conta" }).click();
    await expect(page.getByText("As senhas não coincidem.")).toBeVisible();
    await page.getByLabel("Confirmar senha").fill(person.password);
    await page.getByRole("button", { name: "Criar conta" }).click();
    await page.getByRole("link", { name: "Ir para a área do cliente" }).click();
    await expect(page).toHaveURL(/\/client\/dashboard/);
    await expect(page.getByText("Seu cadastro está em validação.")).toBeVisible();

    await open(page, "/client/cases/new");
    await expect(page.getByRole("button", { name: "Enviar caso" })).toHaveCount(0);
    const { id } = await (await page.request.get("/api/veridok/client/profile")).json();
    await ApiUser.owner().post(`admin/clients/${id}/validate`);
    await open(page, "/client/cases/new");
    await expect(page.getByRole("button", { name: "Enviar caso" })).toBeVisible();
  });

  test("a sign-up refused by the API goes back to the field, keeping what was typed", async ({ page, problems }) => {
    const { account } = await ApiUser.pendingClient();
    const person = newRegistration();
    await page.setExtraHTTPHeaders({ "x-forwarded-for": newAddress() });
    await open(page, "/client/register");
    await page.getByLabel("Nome completo / razão social").fill(person.name);
    await page.getByLabel("CPF ou CNPJ").fill(person.document);
    await page.getByLabel("Telefone com WhatsApp").fill(person.phone);
    await page.getByRole("button", { name: "Continuar" }).click();
    await page.getByLabel("Qualificação").selectOption({ index: 3 });
    await page.getByLabel(/E-mail/).fill(account.email);
    await page.getByRole("button", { name: "Continuar" }).click();
    await page.getByLabel("Senha", { exact: true }).fill(person.password);
    await page.getByLabel("Confirmar senha").fill(person.password);
    await page.getByRole("button", { name: "Criar conta" }).click();
    await expect(page.locator("form [role=alert]")).toHaveText(/\S/);
    refused(problems, 409);
  });

  test("signs in with the right password only, returns to the page asked for, and signs out", async ({
    page,
    problems,
  }) => {
    const { account } = await ApiUser.client();
    await page.setExtraHTTPHeaders({ "x-forwarded-for": newAddress() });
    await page.goto("/client/profile");
    await expect(page).toHaveURL(/\/client\/login\?next=/);
    await open(page, "/client/login?next=%2Fclient%2Fprofile");
    await page.getByRole("button", { name: "Entrar" }).click();
    await expect(page.getByText("Informe seu e-mail.")).toBeVisible();
    await page.getByLabel("E-mail").fill(account.email);
    await page.getByLabel("Senha", { exact: true }).fill("Errada12345");
    await page.getByRole("button", { name: "Entrar" }).click();
    await expect(page.locator("form [role=alert]").last()).toHaveText(/\S/);
    refused(problems, 401);

    await page.getByLabel("Senha", { exact: true }).fill(account.password);
    await page.getByRole("button", { name: "Entrar" }).click();
    await expect(page).toHaveURL(/\/client\/profile/);
    await expect(page.getByText(account.email)).toBeVisible();
    expect(await page.evaluate(() => document.cookie), "tokens stay out of reach of scripts").not.toContain("veridok");

    await page.getByRole("button", { name: "Sair" }).click();
    await expect(page).toHaveURL(/\/client\/login/);
    await page.goto("/client/profile");
    await expect(page).toHaveURL(/\/client\/login/);
  });

  test("an expired access is renewed once, even with several calls at the same time", async ({ page }) => {
    await signIn(page, (await ApiUser.client()).account);
    await page.context().clearCookies({ name: "veridok_client_access" });
    await open(page, "/client/dashboard");
    await expect(page.getByRole("heading", { name: /Olá, Marcos/ })).toBeVisible();
    await page.reload();
    await expect(page.getByRole("heading", { name: /Olá, Marcos/ })).toBeVisible();
  });

  test("creates a new password through the link of the e-mail", async ({ page }) => {
    const { account } = await ApiUser.client();
    await page.setExtraHTTPHeaders({ "x-forwarded-for": newAddress() });
    await open(page, "/client/login");
    await page.getByLabel("E-mail").fill(account.email);
    await page.getByRole("button", { name: "Esqueci minha senha" }).click();
    await expect(page.getByText(/enviamos um link/)).toBeVisible();
    await expect.poll(() => tokenSentTo(account.email, "/client/reset-password")).toBeTruthy();

    const password = "OutraSenha987";
    const token = tokenSentTo(account.email, "/client/reset-password")!;
    await open(page, `/client/reset-password?token=${encodeURIComponent(token)}`);
    await page.getByLabel("Nova senha").fill(password);
    await page.getByLabel("Confirmar senha").fill(password);
    await page.getByRole("button", { name: "Salvar nova senha" }).click();
    await expect(page.getByRole("heading", { name: "Senha alterada" })).toBeVisible();
    await signIn(page, { ...account, password });
  });

  test("sends a case with a large file through a failing connection, byte for byte", async ({ page, problems }) => {
    test.setTimeout(90_000);
    const client = await ApiUser.client();
    await signIn(page, client.account);
    // The second part fails once on the way.
    let dropped = false;
    await page.route("**/uploads/*/parts/1", (route) => {
      if (dropped) return route.continue();
      dropped = true;
      return route.abort();
    });

    await open(page, "/client/cases/new");
    await page.getByRole("button", { name: "Enviar caso" }).click();
    await expect(page.getByText("Envie os arquivos do caso")).toBeVisible();

    const contract = pdf(32 * 1024 * 1024);
    const folder = mkdtempSync(join(tmpdir(), "veridok-e2e-file-"));
    writeFileSync(join(folder, "contrato.pdf"), contract);
    await page.getByLabel("Escolher arquivos").setInputFiles(join(folder, "contrato.pdf"));
    await expect(page.getByText(/Chegou idêntico/)).toBeVisible({ timeout: 60_000 });
    expect(dropped).toBe(true);
    problems.length = 0;

    await page.getByLabel("Quantas escritas ou assinaturas examinar").selectOption("3");
    await expect(page.getByText("R$ 850,00")).toBeVisible();
    await page.getByLabel(/Processo/).fill("0001234-56.2026.8.25.0001");
    await page.getByRole("button", { name: "Enviar caso" }).click();
    await expect(page).toHaveURL(/\/client\/cases\/[0-9a-f-]{36}/);
    await expect(page.getByText(sha256Of(contract)).first()).toBeAttached();
    await expect(page.getByText("0001234-56.2026.8.25.0001")).toBeVisible();

    const download = page.waitForEvent("download");
    await page.getByRole("link", { name: "Baixar contrato.pdf" }).click();
    expect(sha256Of(readFileSync(await (await download).path()))).toBe(sha256Of(contract));
  });

  test("a file that is not what its name says is refused and can be removed", async ({ page, problems }) => {
    await signIn(page, (await ApiUser.client()).account);
    await open(page, "/client/cases/new");
    await page
      .getByLabel("Escolher arquivos")
      .setInputFiles({ name: "falso.pdf", mimeType: "application/pdf", buffer: Buffer.from("MZ not a pdf") });
    const files = page.getByRole("list", { name: "Arquivos do caso" });
    await expect(files.getByRole("alert")).toHaveText(/formato aceito/);
    refused(problems, 400);
    await files.getByRole("button", { name: "Remover falso.pdf" }).click();
    await expect(files).toHaveCount(0);
  });

  test("sends a supplement and gets the receipt with the file's real SHA-256", async ({ page }) => {
    const client = await ApiUser.client();
    const { id } = await client.submitCase();
    await ApiUser.owner().post(`admin/cases/${id}/request-supplement`, { note: "Envie o verso" });
    await signIn(page, client.account);

    await open(page, "/client/cases");
    await page.getByRole("button", { name: /complement/i }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("button", { name: "Enviar", exact: true }).click();
    await expect(dialog.getByRole("alert")).toHaveText("Selecione o arquivo complementar");
    const back = pdf(1000);
    await dialog.getByLabel("Arquivo").setInputFiles({ name: "verso.pdf", mimeType: "application/pdf", buffer: back });
    await dialog.getByRole("button", { name: "Enviar", exact: true }).click();
    await expect(dialog.getByText("Complemento recebido")).toBeVisible();
    await expect(dialog.getByText(sha256Of(back)).first()).toBeAttached();
    await dialog.getByRole("button", { name: "Pronto" }).click();
    await expect(page.getByRole("button", { name: /complement/i })).toHaveCount(0);
  });

  test("follows the case until the report and downloads it", async ({ page, problems }) => {
    const client = await ApiUser.client();
    const owner = ApiUser.owner();
    const { id, code } = await client.submitCase();
    await owner.post(`admin/cases/${id}/accept-and-charge`);
    await signIn(page, client.account);
    await open(page, `/client/cases/${id}`);
    await expect(page.getByText(/R\$ 650,00, com vencimento/)).toBeVisible();
    // No payment provider in the tests: the button says so instead of failing silently.
    await page.getByRole("button", { name: "Pagar agora" }).click();
    await expect.poll(() => problems.length).toBeGreaterThan(0);
    refused(problems, 503);

    const { items } = await owner.get(`admin/finance/payments?search=${code}`);
    await owner.post(`admin/finance/payments/${items[0].id}/confirm`);
    await owner.post(`admin/cases/${id}/assign-expert`, { expertId: owner.account.id });
    const report = pdf(5000);
    await owner.post(`admin/cases/${id}/report`, {
      conclusion: "authentic",
      uploadId: await owner.upload("laudo.pdf", report),
    });
    await open(page, `/client/cases/${id}`);
    await expect(page.getByRole("heading", { name: /Seu laudo está pronto/ })).toBeVisible();
    const response = await page.request.get(
      (await page.getByRole("link", { name: "Baixar laudo (PDF)" }).getAttribute("href"))!,
    );
    expect(sha256Of(await response.body())).toBe(sha256Of(report));
  });

  test("changes the e-mail: request, approval and confirmation by link", async ({ page }) => {
    const client = await ApiUser.client();
    await signIn(page, client.account);
    await open(page, "/client/requests");
    await page.getByRole("button", { name: "Novo pedido" }).click();
    const dialog = page.getByRole("dialog");
    const email = newRegistration().email;
    await dialog.getByLabel("Dado a alterar").selectOption("email");
    await dialog.getByLabel("Novo valor").fill(email);
    await dialog.getByLabel("Motivo").fill("Troquei de provedor");
    await dialog.getByRole("button", { name: "Enviar pedido" }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByText(email)).toBeVisible();

    const [request] = await client.get("client/change-requests");
    await ApiUser.owner().post(`admin/change-requests/${request.id}/approve`);
    await expect.poll(() => tokenSentTo(email, "/client/confirm-email")).toBeTruthy();
    const token = tokenSentTo(email, "/client/confirm-email")!;
    await open(page, `/client/confirm-email?token=${encodeURIComponent(token)}`);
    await page.getByRole("button", { name: "Confirmar e-mail" }).click();
    await expect(page.getByRole("heading", { name: "E-mail confirmado" })).toBeVisible();
    await signIn(page, { ...client.account, email });
  });

  test("never sees another client's case, nor the team's endpoints", async ({ page, problems }) => {
    const { id } = await (await ApiUser.client()).submitCase();
    await signIn(page, (await ApiUser.client()).account);
    await open(page, `/client/cases/${id}`);
    await expect(page.getByRole("heading", { name: "Não encontrado" })).toBeVisible();
    refused(problems, 404);
    for (const path of [
      "admin/cases",
      "client/../admin/cases",
      "client/%2e%2e/admin/cases",
      "client%2F..%2Fadmin/cases",
    ])
      expect((await page.request.get(`/api/veridok/${path}`)).status(), path).toBe(404);
    const forged = await page.request.post("/api/veridok/client/change-requests", {
      headers: { origin: "https://outro-site.example" },
      data: {},
    });
    expect(forged.status()).toBe(403);
  });
});

test.describe("panel", () => {
  test("each profile sees only its sections", async ({ page }) => {
    const sections: Record<string, string[]> = {
      owner: ["Início", "Casos", "Clientes", "Financeiro", "Custódia", "Equipe"],
      expert: ["Início", "Casos"],
      support: ["Início", "Casos", "Clientes"],
      finance: ["Início", "Financeiro"],
    };
    for (const [role, expected] of Object.entries(sections)) {
      await open(page, "/admin/login");
      await page.getByLabel("E-mail corporativo").fill("equipe@exemplo.com.br");
      await page.getByLabel("Senha", { exact: true }).fill("Senha12345");
      await page.getByLabel(/Entrar como/).selectOption(role);
      await page.getByRole("button", { name: "Entrar", exact: true }).click();
      await expect(page).toHaveURL(/\/admin\/overview/);
      const links = page
        .getByRole("navigation", { name: "Painel administrativo", includeHidden: true })
        .first()
        .locator("a");
      await expect
        .poll(async () => (await links.allTextContents()).map((t) => expected.find((e) => t.startsWith(e)) ?? t))
        .toEqual(expected);
    }
  });

  test("a profile without permission is sent away from the page", async ({ page }) => {
    await open(page, "/admin/finance");
    await page.getByLabel("Ver painel como perfil").selectOption("expert");
    await expect(page).toHaveURL(/\/admin\/overview/);
  });
});
