import { test, expect } from '@playwright/test';

// tests/features/brand-navigation.test.ts
test.describe('Brand/Logo Navigation', () => {
    test('should navigate home from any page when clicking logo', async ({ page }) => {
      await page.goto('/person/adam-gazzaley');
      
      // Wait for page to load completely
      await page.waitForLoadState('networkidle');
      
      // Try clicking the link directly
      await page.click('a[href="/"]');
      
      await expect(page).toHaveURL('/');
    });
  });