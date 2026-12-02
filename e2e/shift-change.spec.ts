import { test, expect } from "@playwright/test";
import {
  goToAdminAndResetDemo,
  selectWorker,
  logoutIfPossible,
  selectManager,
  DEMO_WORKERS,
  DEMO_MANAGER,
} from "./helpers/demoSetup";

test.describe("Switching shift with another employee", () => {
  test("Employee 1 takes shift and gives it outh and Employee 2 selects it and gets it.", async ({
    page,
  }) => {
    const firstWorker = DEMO_WORKERS.terttu;
    const secondWorker = DEMO_WORKERS.saku;

    const firstWorkerLabel = firstWorker.replace(/\s*\([^)]*\)\s*$/, "").trim();

    // 1-2. reset demo, sign in as employee 1 and reserve shift
    await goToAdminAndResetDemo(page);
    await logoutIfPossible(page);
    await selectWorker(page, firstWorker);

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

    // 3-6 sign out, sign in as manager, navigate to /admin and approve the shift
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

    const approveInitialButton = page
      .getByRole("button", { name: new RegExp(firstWorkerLabel, "i") })
      .first();
    await expect(approveInitialButton).toBeVisible();
    await approveInitialButton.click();

    // 7-10. sign out as admin, sign in as employee 1, navigate to /my-page and ask for freeing the shift
    await logoutIfPossible(page);
    await selectWorker(page, firstWorker);

    await page.goto("/my-page");
    await expect(page).toHaveURL(/\/my-page$/);

    const myPageShiftCard = shiftTitle
      ? page
          .locator("article, li, tr, div")
          .filter({ hasText: shiftTitle })
          .first()
      : page.locator("body");

    const requestReleaseButton = myPageShiftCard
      .getByRole("button", { name: /^pyydä vapautusta$/i })
      .first();
    await expect(requestReleaseButton).toBeVisible();
    await requestReleaseButton.click();

    // 11-13 sign out, sign in as employee 2 and select the freed shift from employee 1 with button ("varaa vuoronvaihto")
    await logoutIfPossible(page);
    await selectWorker(page, secondWorker);

    await page.goto("/");
    await expect(page).toHaveURL(/\/$/);

    const homeShiftCard = shiftTitle
      ? page
          .locator("article, li, tr, div")
          .filter({ hasText: shiftTitle })
          .first()
      : page.locator("body");

    const swapClaimButton = homeShiftCard
      .getByRole("button", { name: /^varaa vuoronvaihto$/i })
      .first();
    await expect(swapClaimButton).toBeVisible();
    await swapClaimButton.click();

    // 14-17 sign out from employee 2, sign in as manager, navigate to /admin and accept shift switch
    await logoutIfPossible(page);
    await selectManager(page, DEMO_MANAGER);

    await page.goto("/admin");
    await expect(page).toHaveURL(/\/admin$/);
    await expect(
      page.getByRole("heading", { name: /vuorohallinta/i })
    ).toBeVisible();

    const swapRequestsTab = page.getByRole("tab", { name: /^pyynnöt/i });
    await expect(swapRequestsTab).toBeVisible();
    await swapRequestsTab.click();

    const approveSwapButton = page
      .getByRole("button", { name: /^hyväksy vuoronvaihto$/i })
      .first();
    await expect(approveSwapButton).toBeVisible();
    await approveSwapButton.click();

    // 18-20 sign in as employee 2, navigate to /my-page and check that the shift is there
    await logoutIfPossible(page);
    await selectWorker(page, secondWorker);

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