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
  } else {
    await page.goto("/");
  }

  // Odota, että roolivalintanäkymä on näkyvissä (esim. manageri- tai työntekijänappi)
  await expect(
    page
      .getByRole("button", { name: /jonna johtaja|terttu työntekijä|saku siivooja/i })
      .first()
  ).toBeVisible({ timeout: 10000 });
}

export async function selectWorker(
  page: Page,
  workerName: string = DEMO_WORKERS.terttu
) {
  const baseName = workerName.replace(/\s*\([^)]*\)\s*$/, "").trim();
  const workerButton = page
    .getByRole("button", { name: new RegExp(baseName, "i") })
    .first();

  try {
    await expect(workerButton).toBeVisible({ timeout: 10000 });
  } catch (err) {
    console.log("URL ON ERROR:", page.url());
    console.log("WEBSITE BODY:", await page.locator("body").innerText());
    throw err;
  }

  await workerButton.click();
}

export async function selectManager(
  page: Page,
  managerName: string = DEMO_MANAGER
) {
  const baseName = managerName.replace(/\s*\([^)]*\)\s*$/, "").trim();
  const managerButton = page
    .getByRole("button", { name: new RegExp(baseName, "i") })
    .first();
  await expect(managerButton).toBeVisible({ timeout: 10000 });
  await managerButton.click();
}