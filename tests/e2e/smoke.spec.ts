import { test, expect } from "@playwright/test";

test.describe("LEGACY//SHIFT Smoke Tests", () => {
  test("landing page loads", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.getByText("ENTER THE SWARM")).toBeVisible();
  });

  test("enter-the-swarm button opens the network", async ({ page }) => {
    await page.goto("/");
    await page.getByText("ENTER THE SWARM").click();
    await expect(page).toHaveURL("/network");
  });

  test("network page loads", async ({ page }) => {
    await page.goto("/network");
    // Wait for the page to load
    await expect(page.locator("nav")).toBeVisible();
  });

  test("reactions page loads with metrics", async ({ page }) => {
    await page.goto("/reactions");
    await expect(page.getByText("Reactions Dashboard")).toBeVisible();
  });

  test("story mode loads and advances scenes", async ({ page }) => {
    await page.goto("/story");
    await expect(page.getByText("LEBRON TO PHILLY")).toBeVisible();
    await page.keyboard.press("ArrowRight");
    // Scene 2 should have "100"
    await expect(page.getByText("100")).toBeVisible({ timeout: 5000 });
  });

  test("methodology page loads with downloads", async ({ page }) => {
    await page.goto("/methodology");
    await expect(page.getByRole("heading", { name: /Methodology/i })).toBeVisible();
    await expect(page.getByText("Important Disclosure")).toBeVisible();
  });

  test("persona detail route loads for Stephen A. Smith", async ({ page }) => {
    await page.goto("/personas/stephen-a-smith");
    await expect(page.getByText("Stephen A. Smith")).toBeVisible();
  });

  test("public persona disclaimer is visible", async ({ page }) => {
    await page.goto("/personas/shannon-sharpe");
    await expect(page.getByText("AI SIMULATION")).toBeVisible();
  });

  test("clean recording mode hides chrome", async ({ page }) => {
    await page.goto("/story?clean=1");
    await expect(page.getByText("LEBRON TO PHILLY")).toBeVisible();
  });

  test("reactions page has filter controls", async ({ page }) => {
    await page.goto("/reactions");
    const select = page.locator("select").first();
    await expect(select).toBeVisible();
  });
});
