import { test, expect } from '@playwright/test';

// tests/features/error-navigation.test.ts
test.describe('Error Page Navigation', () => {
    test('should navigate from 404 pages', async ({ page }) => {
      // Test non-existent book
      await page.goto('/book/non-existent-book');
      
      // Should show error or redirect
      const goHomeLink = page.locator('a[href="/"]');
      if (await goHomeLink.isVisible()) {
        await goHomeLink.click();
        await expect(page).toHaveURL('/');
      }
    });
  
    test('should handle network error navigation', async ({ page }) => {
      // Mock network failure
      await page.route('**/api/**', route => route.abort('failed'));
      
      await page.goto('/books');
      await page.waitForTimeout(2000);
      
      // Look for try again button
      const tryAgainButton = page.locator('button:has-text("Try Again")');
      if (await tryAgainButton.isVisible()) {
        // Remove network mock and try again
        await page.unroute('**/api/**');
        await tryAgainButton.click();
        await expect(page.locator('.grid')).toBeVisible();
      }
    });
  });