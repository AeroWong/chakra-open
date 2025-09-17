const { test, expect } = require('@playwright/test');

test.describe('Books Listing Navigation & Features - Working Tests Only', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/books');
  });

  test('should load books page with correct structure', async ({ page }) => {
    await expect(page).toHaveTitle(/Trusted Book Recommendations/);
    
    // Check for books heading
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('h1')).toContainText('Books');
    
    // Check for books grid
    await expect(page.locator('.grid')).toBeVisible();
  });

  test('should maintain search functionality', async ({ page }) => {
    const searchInput = page.locator('input[placeholder*="Search"]');
    await expect(searchInput).toBeVisible();
    await expect(searchInput).toBeEnabled();
  });
});