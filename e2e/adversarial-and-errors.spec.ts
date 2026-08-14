import { expect, test } from "@playwright/test";

test.describe("casos límite y adversariales", () => {
  test("entrada inválida se rechaza con errores tipados, sin procesar nada", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByLabel("Escenario").selectOption("invalid-input");
    await page.getByRole("button", { name: /ejecutar escenario/i }).click();

    await expect(page.getByText(/^Fallido$/)).toBeVisible({ timeout: 10_000 });
    await expect(page.getByText(/INPUT_INVALID/).first()).toBeVisible();
    await expect(
      page.getByText(/no se procesó ninguna decisión/i),
    ).toBeVisible();
  });

  test("adaptador no disponible responde con DEPENDENCY_UNAVAILABLE y ofrece el modo determinista", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByLabel("Escenario").selectOption("dependency-down");
    await page.getByRole("button", { name: /ejecutar escenario/i }).click();

    await expect(page.getByText(/^Fallido$/)).toBeVisible({ timeout: 10_000 });
    await expect(
      page.getByText(/DEPENDENCY_UNAVAILABLE/).first(),
    ).toBeVisible();
    await expect(page.getByText(/modo determinista/i).first()).toBeVisible();
  });

  test("contenido adversarial (marcado hostil) se neutraliza en vez de ejecutarse", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByLabel("Escenario").selectOption("adversarial");
    await page.getByRole("button", { name: /ejecutar escenario/i }).click();

    await expect(
      page.getByText(/ADVERSARIAL_CONTENT_NEUTRALIZED/).first(),
    ).toBeVisible({
      timeout: 10_000,
    });
    // The literal markup must render as inert text, never as a real element.
    const dialogs: string[] = [];
    page.on("dialog", (dialog) => {
      dialogs.push(dialog.message());
      void dialog.dismiss();
    });
    await page.waitForTimeout(250);
    expect(dialogs).toHaveLength(0);
  });

  test("un run largo (boundary) puede cancelarse desde la UI", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByLabel("Escenario").selectOption("boundary");
    await page.getByRole("button", { name: /^ejecutar escenario$/i }).click();

    await page.getByRole("button", { name: /^cancelar$/i }).click();

    await expect(page.getByText(/^Cancelado$/)).toBeVisible({
      timeout: 10_000,
    });
    await expect(page.getByText(/RUN_CANCELLED/)).toBeVisible();
  });
});
