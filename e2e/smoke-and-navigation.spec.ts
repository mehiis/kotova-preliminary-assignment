import { expect, test } from "@playwright/test";

test.describe("Is website working?", () => {
  test("Navigates from root to my-page and checks body.", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.locator("body")).toBeVisible();

    await page.goto("/my-page");
    await page.reload();

    await expect(page).toHaveURL(/\/my-page$/);
    await expect(page.locator("body")).not.toBeEmpty();
  });
});