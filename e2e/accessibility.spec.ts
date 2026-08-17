import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const MOBILE_VIEWPORT = { width: 390, height: 844 };

async function expectNoSeriousOrCriticalViolations(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze();
  const blockingViolations = violations.filter(
    ({ impact }) => impact === "serious" || impact === "critical",
  );

  expect(blockingViolations).toEqual([]);
}

async function expectNoDocumentOverflow(page: Page) {
  const dimensions = await page.evaluate(() => ({
    clientWidth: document.documentElement.clientWidth,
    scrollWidth: document.documentElement.scrollWidth,
  }));

  expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth);
}

test.describe("accesibilidad móvil del explorador", () => {
  test.use({ viewport: MOBILE_VIEWPORT });

  test("la vista inicial no tiene bloqueos axe ni desbordamiento horizontal", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(page.getByRole("main")).toBeVisible();
    await expectNoSeriousOrCriticalViolations(page);
    await expectNoDocumentOverflow(page);
  });

  test("el resultado de la acción principal no tiene bloqueos axe ni desbordamiento horizontal", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("button", { name: /^ejecutar escenario$/i }).click();

    await expect(page.getByText(/completado con avisos/i)).toBeVisible({
      timeout: 10_000,
    });
    await expectNoSeriousOrCriticalViolations(page);
    await expectNoDocumentOverflow(page);
  });

  test("el teclado recorre el acceso, el CTA y ejecuta el escenario hasta sus resultados", async ({
    page,
  }) => {
    await page.goto("/");

    await page.keyboard.press("Tab");
    await expect(
      page.getByRole("link", { name: /saltar al contenido/i }),
    ).toBeFocused();

    await page.keyboard.press("Tab");
    await expect(
      page.getByRole("link", { name: /ejecutar escenario/i }),
    ).toBeFocused();

    await page.keyboard.press("Tab");
    await expect(page.getByLabel("Escenario")).toBeFocused();

    await page.keyboard.press("Tab");
    await expect(
      page.getByRole("button", { name: /^ejecutar escenario$/i }),
    ).toBeFocused();

    await page.keyboard.press("Enter");
    await expect(page.getByText(/completado con avisos/i)).toBeVisible({
      timeout: 10_000,
    });
    await expect(page.getByText(/BROKEN_LINK/).first()).toBeVisible();
  });
});
