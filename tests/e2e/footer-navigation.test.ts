import { test, expect } from '@playwright/test';

test.describe('Footer Navigation', () => {
    test('should navigate to privacy policy', async ({ page }) => {
      await page.goto('/');
      await page.click('a[href="/privacy"]');
      await expect(page).toHaveURL('/privacy');
      await expect(page.locator('h1')).toContainText('Privacy Policy');
    });
  
    test('should navigate to terms of service', async ({ page }) => {
      await page.goto('/');
      await page.click('a[href="/terms"]');
      await expect(page).toHaveURL('/terms');
      await expect(page.locator('h1')).toContainText('Terms & Conditions');
    });
  
    test('should navigate to cookies page', async ({ page }) => {
      await page.goto('/');
      await page.click('a[href="/cookies"]');
      await expect(page).toHaveURL('/cookies');
      await expect(page.locator('h1')).toContainText('Cookie Policy');
    });
  });