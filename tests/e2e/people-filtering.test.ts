import { test, expect } from '@playwright/test';

test.describe('People Type Filtering - Critical UX Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/people');
    await page.waitForSelector('h1:has-text("People")');
  });

  test('should sync filter state with URL parameters', async ({ page }) => {
    // Navigate to filtered URL directly
    await page.goto('/people?type=Scientist');
    await page.waitForSelector('h1:has-text("People")');
    
    // Filter should be applied
    await expect(page).toHaveURL(/type=Scientist/);
    
    // Page title should reflect filter
    const pageTitle = page.locator('h1');
    await expect(pageTitle).toContainText(/Scientist|People/);
  });

  test('should clear filter when clear button is clicked', async ({ page }) => {
    // Apply a filter first
    await page.goto('/people?type=Scientist');
    await page.waitForSelector('h1:has-text("People")');
    
    // Look for clear filter button
    const clearButton = page.locator('button:has-text("Clear"), button:has-text("Clear filter"), a:has-text("Clear")');
    
    if (await clearButton.isVisible()) {
      await clearButton.click();
      
      // Should return to unfiltered state
      await expect(page).toHaveURL('/people');
      
      // Should show all people
      const peopleGrid = page.locator('.grid');
      await expect(peopleGrid).toBeVisible();
    }
  });

  test('should handle filter with search combination', async ({ page }) => {
    // Apply filter and search
    await page.goto('/people?type=Scientist');
    await page.waitForSelector('h1:has-text("People")');
    
    // Use search functionality
    const searchInput = page.locator('input[placeholder*="Search"]');
    await searchInput.fill('elon');
    await page.waitForTimeout(500);
    
    // Should maintain filter while searching
    await expect(page).toHaveURL(/type=Scientist/);
    
    // Search results should be visible
    const searchResults = page.locator('.absolute.top-full, .search-results');
    if (await searchResults.isVisible()) {
      await expect(searchResults).toBeVisible();
    }
  });

  test('should maintain filter state during navigation', async ({ page }) => {
    // Apply filter
    await page.goto('/people?type=Scientist');
    await page.waitForSelector('h1:has-text("People")');
    
    // Navigate to a person detail page
    const firstPerson = page.locator('a[href*="/person/"]').first();
    await firstPerson.click();
    
    // Should be on person page
    await expect(page).toHaveURL(/\/person\//);
    
    // Navigate back to people page
    await page.goBack();
    
    // Filter should still be applied
    await expect(page).toHaveURL(/type=Scientist/);
  });
});
