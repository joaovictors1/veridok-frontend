import { expect, open, test } from "./support";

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
  test("signs up in three steps, with errors where they happen", async ({ page }) => {
    await open(page, "/client/register");
    const next = page.getByRole("button", { name: "Continuar" });
    await next.click();
    await expect(page.getByText("Informe seu nome completo.")).toBeVisible();
    await page.getByLabel("Nome completo / razão social").fill("Marcos Teles");
    await page.getByLabel("CPF ou CNPJ").fill("529.982.247-25");
    await page.getByLabel("Telefone com WhatsApp").fill("(79) 99812-4410");
    await next.click();
    await page.getByLabel("Qualificação").selectOption({ index: 1 });
    if (await page.getByLabel("Inscrição na OAB").isVisible())
      await page.getByLabel("Inscrição na OAB").fill("OAB/SE 1.234");
    await page.getByLabel(/E-mail/).fill("marcos@exemplo.com.br");
    await next.click();
    await page.getByLabel("Senha", { exact: true }).fill("Senha12345");
    await page.getByLabel("Confirmar senha").fill("outra");
    await page.getByRole("button", { name: "Criar conta" }).click();
    await expect(page.getByText("As senhas não coincidem.")).toBeVisible();
    await page.getByLabel("Confirmar senha").fill("Senha12345");
    await page.getByRole("button", { name: "Criar conta" }).click();
    await page.getByRole("link", { name: "Ir para a área do cliente" }).click();
    await expect(page).toHaveURL(/\/client\/dashboard/);
  });

  test("signs in only with the fields filled", async ({ page }) => {
    await open(page, "/client/login");
    await page.getByRole("button", { name: "Entrar" }).click();
    await expect(page.getByText("Informe seu e-mail.")).toBeVisible();
    await page.getByLabel("E-mail").fill("marcos@exemplo.com.br");
    await page.getByLabel("Senha", { exact: true }).fill("Senha12345");
    await page.getByRole("button", { name: "Entrar" }).click();
    await expect(page).toHaveURL(/\/client\/dashboard/);
  });

  test("asks for a change of phone and sees the request in the list", async ({ page }) => {
    await open(page, "/client/requests");
    await page.getByRole("button", { name: "Novo pedido" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByLabel("Novo valor").fill("(79) 98888-7777");
    await dialog.getByLabel("Motivo").fill("Troquei de número");
    await dialog.getByRole("button", { name: "Enviar pedido" }).click();
    await expect(dialog).toBeHidden();
    await expect(page.getByText("(79) 98888-7777")).toBeVisible();
  });

  test("cannot send a supplement without choosing a file", async ({ page }) => {
    await open(page, "/client/cases");
    await page
      .getByRole("button", { name: /complement/i })
      .first()
      .click();
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("button", { name: "Enviar", exact: true }).click();
    await expect(dialog.getByRole("alert")).toBeVisible();
  });

  test("sends a supplement and gets the receipt with the file's real SHA-256", async ({ page }) => {
    // Known gap: the screen is still a demonstration, which invents the hash and drops the file.
    test.fail(true, "the web app is not connected to the API yet");
    await open(page, "/client/cases");
    await page
      .getByRole("button", { name: /complement/i })
      .first()
      .click();
    const dialog = page.getByRole("dialog");
    await dialog
      .getByLabel("Arquivo")
      .setInputFiles({ name: "verso.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.7 e2e") });
    await dialog.getByRole("button", { name: "Enviar", exact: true }).click();
    await expect(dialog.getByText("Complemento recebido")).toBeVisible();
    const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("%PDF-1.7 e2e"));
    await expect(dialog.getByText(Buffer.from(hash).toString("hex"))).toBeVisible({ timeout: 2000 });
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
