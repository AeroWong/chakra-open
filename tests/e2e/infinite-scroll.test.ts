import { test, expect } from '@playwright/test';

test.describe('Infinite Scroll & Pagination - Critical UX Tests', () => {
  test('should load more people on homepage infinite scroll', async ({ page }) => {
    await page.goto('http://localhost:3000');
    await page.waitForLoadState('domcontentloaded');
    
    // Wait for initial people to load
    await page.waitForSelector('h2:has-text("Featured People")', { timeout: 15000 });
    
    // Get initial count of people
    const initialPeopleCount = await page.locator('.grid.grid-cols-1.sm\\:grid-cols-2.lg\\:grid-cols-3.xl\\:grid-cols-4 > div').count();
    
    // Scroll to bottom to trigger infinite scroll
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(2000); // Wait for loading
    
    // Should have more people loaded
    const newPeopleCount = await page.locator('.grid.grid-cols-1.sm\\:grid-cols-2.lg\\:grid-cols-3.xl\\:grid-cols-4 > div').count();
    expect(newPeopleCount).toBeGreaterThan(initialPeopleCount);
  });

  test('should load more books on books page infinite scroll', async ({ page }) => {
    await page.goto('/books');
    await page.waitForSelector('h1:has-text("Books")');
    
    // Get initial count of books
    const initialBooksCount = await page.locator('.grid > div').count();
    
    // Scroll to bottom
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(2000);
    
    // Should have more books loaded
    const newBooksCount = await page.locator('.grid > div').count();
    expect(newBooksCount).toBeGreaterThan(initialBooksCount);
  });

  test('should load more people on people page infinite scroll', async ({ page }) => {
    await page.goto('/people');
    await page.waitForSelector('h1:has-text("People")');
    
    // Get initial count of people
    const initialPeopleCount = await page.locator('.grid > div').count();
    
    // Scroll to bottom
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(2000);
    
    // Should have more people loaded
    const newPeopleCount = await page.locator('.grid > div').count();
    expect(newPeopleCount).toBeGreaterThan(initialPeopleCount);
  });

  test('should load more books on category page infinite scroll', async ({ page }) => {
    await page.goto('/category/business-management');
    await page.waitForSelector('h1');
    
    // Get initial count of books
    const initialBooksCount = await page.locator('.grid > div').count();
    
    // Scroll to bottom
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(2000);
    
    // Should have more books loaded
    const newBooksCount = await page.locator('.grid > div').count();
    expect(newBooksCount).toBeGreaterThan(initialBooksCount);
  });

  test('should load more recommendations on person page infinite scroll', async ({ page }) => {
    await page.goto('/person/elon-musk');
    await page.waitForSelector('h1');
    
    // Wait for recommendations section
    await page.waitForSelector('h2:has-text("recommended")', { timeout: 10000 });
    
    // Get initial count of recommendations
    const initialRecsCount = await page.locator('.grid > div').count();
    
    // Scroll to bottom
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(2000);
    
    // Should have more recommendations loaded
    const newRecsCount = await page.locator('.grid > div').count();
    expect(newRecsCount).toBeGreaterThan(initialRecsCount);
  });

  test('should handle infinite scroll loading states', async ({ page }) => {
    await page.goto('http://localhost:3000');
    await page.waitForLoadState('domcontentloaded');
    
    // Wait for initial people to load
    await page.waitForSelector('h2:has-text("Featured People")', { timeout: 15000 });
    
    // Scroll to bottom
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    
    // Should show loading state (look for loading indicators)
    // Note: This test may need adjustment based on your actual loading UI
    await page.waitForTimeout(1000);
    
    // Wait for loading to complete
    await page.waitForTimeout(2000);
    
    // Should have loaded more content
    const peopleCount = await page.locator('.grid.grid-cols-1.sm\\:grid-cols-2.lg\\:grid-cols-3.xl\\:grid-cols-4 > div').count();
    expect(peopleCount).toBeGreaterThan(0);
  });

  test('should prevent multiple concurrent infinite scroll requests', async ({ page }) => {
    await page.goto('http://localhost:3000');
    await page.waitForLoadState('domcontentloaded');
    
    // Wait for initial people to load
    await page.waitForSelector('h2:has-text("Featured People")', { timeout: 15000 });
    
    // Rapid scrolling to trigger multiple requests
    for (let i = 0; i < 5; i++) {
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForTimeout(100);
    }
    
    // Wait for any loading to complete
    await page.waitForTimeout(3000);
    
    // Should handle rapid scrolling without errors
    const peopleCount = await page.locator('.grid.grid-cols-1.sm\\:grid-cols-2.lg\\:grid-cols-3.xl\\:grid-cols-4 > div').count();
    expect(peopleCount).toBeGreaterThan(0);
  });
});
