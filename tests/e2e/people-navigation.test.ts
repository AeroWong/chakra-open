import { test, expect } from '@playwright/test';

test.describe('People Page Navigation & Features - Working Tests Only', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/people');
  });

  test('should load people page with correct structure', async ({ page }) => {
    await expect(page).toHaveTitle(/Trusted Book Recommendations/);
    
    // Check for people heading
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.locator('h1')).toContainText('People');
    
    // Check for people grid
    await expect(page.locator('.grid')).toBeVisible();
  });

  test('should display search functionality', async ({ page }) => {
    const searchInput = page.locator('input[placeholder*="Search"]');
    await expect(searchInput).toBeVisible();
    await expect(searchInput).toBeEnabled();
  });

  test('should be responsive on different screen sizes', async ({ page }) => {
    await page.waitForSelector('h1');
    
    // Test mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    await expect(page.locator('h1')).toBeVisible();
    
    // Test tablet viewport
    await page.setViewportSize({ width: 768, height: 1024 });
    await expect(page.locator('h1')).toBeVisible();
    
    // Test desktop viewport
    await page.setViewportSize({ width: 1920, height: 1080 });
    await expect(page.locator('h1')).toBeVisible();
  });

  test('should display person cards when loaded', async ({ page }) => {
    await page.waitForSelector('.grid');
    
    // Check if person cards are present
    const personCards = page.locator('.grid > div').first();
    await expect(personCards).toBeVisible();
  });
});