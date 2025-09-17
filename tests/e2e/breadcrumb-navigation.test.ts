import { test, expect } from '@playwright/test';

// tests/features/breadcrumb-navigation.test.ts
test.describe('Breadcrumb and Back Navigation', () => {
    test('should maintain navigation history through multiple pages', async ({ page }) => {
      // Start at homepage
      await page.goto('/');
      
      // Navigate to books page
      await page.click('a[href="/books"]');
      await expect(page).toHaveURL('/books');
      
      // Navigate to a specific book - FIX THE SELECTOR
      const firstBook = page.locator('a[href*="/book/"]').first();
      await firstBook.click();
      await expect(page).toHaveURL(/\/book\//);
      
      // Use browser back to return to books
      await page.goBack();
      await expect(page).toHaveURL('/books');
      
      // Use browser back to return to homepage
      await page.goBack();
      await expect(page).toHaveURL('/');
    });
});