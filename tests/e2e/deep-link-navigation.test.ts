import { test, expect } from '@playwright/test';

// tests/features/deep-link-navigation.test.ts
test.describe('Deep Link Navigation', () => {
    test('should handle direct navigation to deep pages', async ({ page }) => {
      // Direct navigation to book page
      await page.goto('/book/foundation');
      await expect(page.locator('h1')).toContainText('Foundation');
      
      // Navigation should still work
      await page.click('a[href="/books"]');
      await expect(page).toHaveURL('/books');
    });
  
    test('should handle URL parameter navigation', async ({ page }) => {
      // Navigate to filtered people page
      await page.goto('/people?type=Scientist');
      await expect(page.locator('h1')).toContainText('People - Scientist');
      
      // Clear filter navigation should work
      const clearButton = page.locator('button:has-text("Clear filter")');
      if (await clearButton.isVisible()) {
        await clearButton.click();
        await expect(page).toHaveURL('/people');
      }
    });
  });