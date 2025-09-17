const { test, expect } = require('@playwright/test');

test.describe('Book Page Navigation & Features - Working Tests Only', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/book/foundation');
  });

  test('should load book page with correct structure', async ({ page }) => {
    await expect(page).toHaveTitle(/Trusted Book Recommendations/);
    
    // Use case-insensitive regex to match "Recommended by X people"
    await expect(page.locator('h2')).toContainText(/recommended by/i);
  });

  test('should display book information correctly', async ({ page }) => {
    await page.waitForSelector('h1');
    
    const bookImage = page.locator('img[alt="Foundation"]').first();
    await expect(bookImage).toBeVisible();
    
    await expect(page.locator('h1')).toContainText('Foundation');
  });

  test('should display share button', async ({ page }) => {
    await page.waitForSelector('h1');
    
    const shareButton = page.locator('button:has-text("Share")');
    await expect(shareButton).toBeVisible();
    
    await expect(shareButton).toHaveClass(/text-gray-600/);
    await expect(shareButton).toHaveClass(/hover:text-gray-900/);
  });
});