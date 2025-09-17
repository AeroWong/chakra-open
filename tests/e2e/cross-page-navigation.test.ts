import { test, expect } from '@playwright/test';

// tests/features/cross-page-navigation.test.ts
test.describe('Cross-Page Navigation Flows', () => {
    test('should navigate from homepage featured books to book details', async ({ page }) => {
      await page.goto('/');
      await page.waitForSelector('h2:has-text("Most Recommended Books")');
      
      // Target actual book links instead of generic card classes
      const firstBookLink = page.locator('a[href*="/book/"]').first();
      await firstBookLink.click();
      
      await expect(page).toHaveURL(/\/book\//);
      await expect(page.locator('h1')).toBeVisible();
    });
  
    test('should navigate from homepage categories to category pages', async ({ page }) => {
      await page.goto('/');
      await page.waitForSelector('h2:has-text("Browse by Category")');
      
      // Target actual category links instead of generic card classes  
      const firstCategoryLink = page.locator('a[href*="/category/"]').first();
      await firstCategoryLink.click();
      
      await expect(page).toHaveURL(/\/category\//);
      await expect(page.locator('h1')).toBeVisible();
    });
  
    test('should navigate from homepage people to person details', async ({ page }) => {
      await page.goto('/');
      await page.waitForSelector('h2:has-text("Featured People")');
      
      // Target actual person links instead of generic card classes
      const firstPersonLink = page.locator('a[href*="/person/"]').first();
      await firstPersonLink.click();
      
      await expect(page).toHaveURL(/\/person\//);
      await expect(page.locator('h1')).toBeVisible();
    });
});