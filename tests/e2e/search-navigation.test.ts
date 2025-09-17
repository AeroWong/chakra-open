const { test, expect } = require('@playwright/test');

test.describe('Search Navigation & Functionality - Working Tests Only', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:3000');
    await page.waitForLoadState('domcontentloaded');
  });

  test('should display search bar in header', async ({ page }) => {
    // Check that desktop search bar is visible
    const desktopSearch = page.locator('.hidden.lg\\:flex input[placeholder="Search for books or people"]');
    await expect(desktopSearch).toBeVisible();
    await expect(desktopSearch).toBeEnabled();
  });

  test('should require minimum 2 characters for search', async ({ page }) => {
    const searchInput = page.locator('.hidden.lg\\:flex input[placeholder="Search for books or people"]');
    
    // Type single character
    await searchInput.fill('a');
    
    // Wait for debounce
    await page.waitForTimeout(300);
    
    // Check that no search results appear
    await expect(page.locator('.absolute.top-full')).not.toBeVisible();
  });
});