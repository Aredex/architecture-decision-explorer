import { expect, test } from "@playwright/test";

// Sustituto automático de las "5 pruebas observadas" (ver ADR-008 y
// 13-presentacion-portafolio.md): recorre el camino feliz de 30/90s —
// buscar, filtrar, abrir una decisión, trazar impacto, ejecutar el
// escenario por defecto y exportar evidencia — sin usuarios humanos.

test.describe("camino feliz: encontrar, entender y exportar una decisión", () => {
  test("30s: la demo carga con el catálogo real y un CTA claro", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText(
      "Haz visible lo que normalmente falla en silencio",
    );
    await expect(page.locator(".privacy-note")).toBeVisible();
    await expect(
      page.getByRole("list", { name: /decisiones de arquitectura/i }),
    ).toBeVisible();
  });

  test("buscar y filtrar encuentra la decisión relevante", async ({ page }) => {
    await page.goto("/");
    await page.getByLabel(/buscar decisión/i).fill("ssh");
    const list = page.getByRole("list", {
      name: /decisiones de arquitectura/i,
    });
    await expect(list.getByRole("listitem")).toHaveCount(1);
    await expect(list).toContainText("remoto SSH");

    await page.getByLabel(/buscar decisión/i).fill("");
    await page.getByLabel("Aceptada").click();
    await expect(list.getByRole("listitem").first()).toBeVisible();
  });

  test("abrir una decisión muestra contexto, alternativas, consecuencias y evidencia", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByLabel(/buscar decisión/i).fill("ssh");
    await page.getByRole("button", { name: /remoto ssh para git/i }).click();

    const detail = page.locator(".decision-detail");
    await expect(detail.getByRole("heading", { level: 3 })).toContainText(
      "remoto SSH",
    );
    await expect(detail.getByText(/contexto/i)).toBeVisible();
    await expect(detail.getByText(/alternativas consideradas/i)).toBeVisible();
    await expect(detail.getByText(/consecuencias/i)).toBeVisible();
    await expect(detail.getByText(/evidencia/i)).toBeVisible();
  });

  test("trazar impacto navega a una decisión relacionada", async ({ page }) => {
    await page.goto("/");
    // adr-001 (Worker + assets) supersedes adr-010 and relatesTo adr-009.
    await page
      .getByLabel(/buscar decisión/i)
      .fill("worker con assets estáticos");
    await page
      .getByRole("button", { name: /cloudflare worker con assets/i })
      .click();

    const upstreamChip = page
      .locator(".decision-detail")
      .getByRole("button", { name: "adr-010" });
    await expect(upstreamChip).toBeVisible();
    await upstreamChip.click();

    await expect(
      page.locator(".decision-detail").getByRole("heading", { level: 3 }),
    ).toContainText("Cloudflare Pages independiente");
  });

  test("90s: ejecutar el escenario por defecto detecta el enlace roto y la decisión huérfana ya presentes en el catálogo, y permite exportar", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /ejecutar escenario/i }).click();

    await expect(page.getByText(/completado con avisos/i)).toBeVisible({
      timeout: 10_000,
    });
    await expect(page.getByText(/BROKEN_LINK/).first()).toBeVisible();
    await expect(page.getByText(/ORPHAN_DECISION/).first()).toBeVisible();

    const downloadPromise = page.waitForEvent("download");
    await page.getByRole("button", { name: /exportar json/i }).click();
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toBe("run_happy-path.json");
  });
});
