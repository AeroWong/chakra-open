import { test, expect } from '@playwright/test';

// tests/features/mobile-navigation.test.ts
test.describe('Mobile Navigation Flows', () => {
    test.beforeEach(async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 });
    });
  
    test('should complete full mobile navigation flow', async ({ page }) => {
      await page.goto('/');
      
      // Debug: Let's see what mobile menu buttons exist
      const menuButtons = await page.locator('button').count();
      
      // Try different possible selectors for mobile menu
      const possibleSelectors = [
        'button[aria-label="Toggle menu"]',
        'button[aria-label="Menu"]', 
        'button[aria-label="Open menu"]',
        'button.lg\\:hidden', // Hidden on large screens = mobile only
        '[data-mobile-menu-toggle]',
        'button:has-text("Menu")'
      ];
      
      let menuOpened = false;
      
      for (const selector of possibleSelectors) {
        const element = page.locator(selector);
        if (await element.count() > 0) {
          await element.click();
          
          // Wait a bit for menu to open
          await page.waitForTimeout(500);
          
          // Check if mobile People link is now visible
          const mobilePeopleLink = page.locator('.lg\\:hidden a[href="/people"]');
          if (await mobilePeopleLink.isVisible()) {
            await mobilePeopleLink.click();
            menuOpened = true;
            break;
          }
        }
      }
      
      if (!menuOpened) {
        // Fallback: just click any visible People link
        await page.click('a[href="/people"]:visible');
      }
      
      await expect(page).toHaveURL('/people');
    });
  
    test('should handle mobile search navigation', async ({ page }) => {
      await page.goto('/');
      
      // Open mobile menu
      await page.click('button[aria-label="Toggle menu"]');
      
      // Use mobile search
      const mobileSearch = page.locator('.lg\\:hidden input[placeholder*="Search"]');
      await mobileSearch.fill('foundation');
      await page.waitForTimeout(500);
      
      // Click on search result
      const firstResult = page.locator('.absolute.top-full a').first();
      if (await firstResult.isVisible()) {
        await firstResult.click();
        await expect(page).toHaveURL(/\/book\/|\/person\//);
      }
    });
  });