import { expect, test } from "@playwright/test";
import { goToAdminAndResetDemo } from "./helpers/demoSetup";

test.describe("Admin and nullyfying demo", () => {
  test("avaa manager-näkymän /admin-sivulla ja nollaa demon", async ({
    page,
  }) => {
    await goToAdminAndResetDemo(page);

    await expect(
      page.getByRole("button", { name: /nollaa demo/i })
    ).toBeVisible();
  });
});