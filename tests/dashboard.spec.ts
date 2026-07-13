import { expect, test } from "@playwright/test";

test("dashboard renders at the Waveshare resolution", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByLabel("Clock")).toBeVisible();
  await expect(page.getByText("SPORTS BOARD")).toBeVisible();
  await expect(page.getByText("WIRE SERVICE")).toBeVisible();
  await expect(page.getByLabel("Open settings")).toBeVisible();
});

test("settings page exposes local configuration controls", async ({ page }) => {
  await page.goto("/settings");
  await expect(page.getByRole("heading", { name: "SETTINGS" })).toBeVisible();
  await expect(page.getByText("LOCATION")).toBeVisible();
  await expect(page.getByLabel("Save settings")).toBeVisible();
});
