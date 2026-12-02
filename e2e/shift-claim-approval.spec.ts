import { test, expect } from "@playwright/test";
import {
  goToAdminAndResetDemo,
  selectWorker,
  logoutIfPossible,
  selectManager,
  DEMO_WORKERS,
  DEMO_MANAGER,
} from "./helpers/demoSetup";

test.describe("Vuoron varaaminen ja hyväksyntä", () => {
  test("työntekijä varaa vuoron, manager hyväksyy sen ja vuoro näkyy /my-page-sivulla", async ({
    page,
  }) => {
    const workerName = DEMO_WORKERS.terttu;
    const workerButtonText = workerName.replace(/\s*\([^)]*\)\s*$/, "").trim();

    // 1. Empty demo
    await goToAdminAndResetDemo(page);

    // 2. Sign out and sign in as a worker
    await logoutIfPossible(page);
    await selectWorker(page, workerName);

    //3. find first "varaa vuoro" -button and read the header of the card before clicking.
    const claimButton = page
      .getByRole("button", { name: /^varaa vuoro$/i })
      .first();
    await expect(claimButton).toBeVisible();

    const shiftContainer = claimButton
      .locator(
        "xpath=ancestor::*[self::article or self::li or self::tr][1] | ancestor::div[2]"
      )
      .first();

    const titleLocator = shiftContainer
      .locator("h2, h3, h4, strong, span.font-semibold, p")
      .first();

    const shiftTitle =
      (await titleLocator.count()) > 0
        ? (await titleLocator.textContent())?.trim() || undefined
        : undefined;

    await claimButton.click();

    //4. sign out change to manager, open /admin ja accept the shift.
    await logoutIfPossible(page);
    await selectManager(page, DEMO_MANAGER);

    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin$/);
    await expect(
      page.getByRole("heading", { name: /vuorohallinta/i })
    ).toBeVisible();

    const requestsTab = page.getByRole("tab", { name: /^pyynnöt/i });
    await expect(requestsTab).toBeVisible();
    await requestsTab.click();

    const assignWorkerButton = page
      .getByRole("button", { name: new RegExp(workerButtonText, "i") })
      .first();
    await expect(assignWorkerButton).toBeVisible();
    await assignWorkerButton.click();

    
    // 5. sign out and choose the same worker and check /my-page
    await logoutIfPossible(page);
    await selectWorker(page, workerName);

    await page.goto("/my-page");
    await expect(page).toHaveURL(/\/my-page$/);

    if (shiftTitle) {
      await expect(
        page.getByText(shiftTitle, { exact: false }).first()
      ).toBeVisible();
    } else {
      await expect(page.locator("body")).not.toBeEmpty();
    }
  });
});