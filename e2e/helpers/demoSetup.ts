import { expect, type Page } from "@playwright/test";

export const DEMO_WORKERS = {
  terttu: "Terttu Työntekijä (worker)",
  saku: "Saku Siivooja (worker)",
} as const;

export const DEMO_MANAGER = "Jonna Johtaja (manager)";

export async function goToAdminAndResetDemo(page: Page) {
  await page.goto("/");

  await selectManager(page);

  if (!page.url().endsWith("/admin")) {
    await page.goto("/admin");
  }
  await expect(page).toHaveURL(/\/admin$/);

  const resetButton = page.getByRole("button", { name: /nollaa demo/i });
  await expect(resetButton).toBeVisible();
  await resetButton.click();

  await expect(
    page.getByRole("heading", { name: /vuorohallinta/i })
  ).toBeVisible();
}

export async function logoutIfPossible(page: Page) {
  const logoutButton = page.getByRole("button", {
    name: /kirjaudu ulos|poistu|vaihda rooli/i,
  });

  if (await logoutButton.isVisible().catch(() => false)) {
    await logoutButton.click();
    return;
  }

  await page.goto("/");
}

export async function selectWorker(
  page: Page,
  workerName: string = DEMO_WORKERS.terttu
) {
  const workerButton = page.getByRole("button", { name: workerName });
  await expect(workerButton).toBeVisible();
  await workerButton.click();
}

export async function selectManager(
  page: Page,
  managerName: string = DEMO_MANAGER
) {
  const managerButton = page.getByRole("button", { name: managerName });
  await expect(managerButton).toBeVisible();
  await managerButton.click();
}