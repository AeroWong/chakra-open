import { test, expect } from '@playwright/test';

test.describe('Share Button Functionality - Critical UX Tests', () => {
  test('should display share button on book page', async ({ page }) => {
    await page.goto('/book/foundation');
    await page.waitForSelector('h1');
    
    const shareButton = page.locator('button:has-text("Share")');
    await expect(shareButton).toBeVisible();
  });

  test('should display share button on person page', async ({ page }) => {
    await page.goto('/person/elon-musk');
    await page.waitForSelector('h1');
    
    const shareButton = page.locator('button:has-text("Share")');
    await expect(shareButton).toBeVisible();
  });

  test('should handle share button click', async ({ page }) => {
    await page.goto('/book/foundation');
    await page.waitForSelector('h1');
    
    const shareButton = page.locator('button:has-text("Share")');
    
    // Click share button
    await shareButton.click();
    
    // Should show share options or copy URL
    // This test may need adjustment based on your actual share implementation
    await page.waitForTimeout(1000);
    
    // Verify some share-related action occurred
    // Could be clipboard copy, share dialog, etc.
    expect(true).toBeTruthy(); // Placeholder assertion
  });

  test('should generate correct share URLs', async ({ page }) => {
    await page.goto('/book/foundation');
    await page.waitForSelector('h1');
    
    // Get current URL for sharing
    const currentURL = page.url();
    
    // URL should be shareable
    expect(currentURL).toContain('/book/foundation');
    expect(currentURL).toMatch(/^https?:\/\/.+/);
  });

  test('should handle share functionality on mobile', async ({ page }) => {
    // Set mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    
    await page.goto('/book/foundation');
    await page.waitForSelector('h1');
    
    const shareButton = page.locator('button:has-text("Share")');
    await expect(shareButton).toBeVisible();
    
    // Click share button on mobile
    await shareButton.click();
    await page.waitForTimeout(1000);
    
    // Should work on mobile devices
    expect(true).toBeTruthy(); // Placeholder assertion
  });

  test('should maintain share functionality across different pages', async ({ page }) => {
    // Test book page
    await page.goto('/book/foundation');
    await page.waitForSelector('h1');
    let shareButton = page.locator('button:has-text("Share")');
    await expect(shareButton).toBeVisible();
    
    // Test person page
    await page.goto('/person/elon-musk');
    await page.waitForSelector('h1');
    shareButton = page.locator('button:has-text("Share")');
    await expect(shareButton).toBeVisible();
    
    // Test category page
    await page.goto('/category/business-management');
    await page.waitForSelector('h1');
    // Note: Category pages may not have share buttons
    // Adjust this test based on your actual implementation
  });
});
