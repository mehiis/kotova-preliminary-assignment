import { expect, test } from "@playwright/test";
import { resetDemo } from "./helpers/demoSetup";

test.describe("Admin and nullyfying demo", () => {
  test("avaa manager-näkymän /admin-sivulla ja nollaa demon", async ({
    page,
  }) => {
    await resetDemo(page);

    await expect(
      page.getByRole("button", { name: /nollaa demo/i })
    ).toBeVisible();
  });
});