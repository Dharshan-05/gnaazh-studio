import { test, expect } from '@playwright/test';

test.describe('Client-Side Navigation Tests', () => {
  test('Navigate through all public pages using Navbar links without blank screens', async ({ page }) => {
    test.setTimeout(60000);
    // 1. Visit Home
    await page.goto('/');
    await expect(page).toHaveTitle(/Gnaazh Studio/i);
    
    // Verify hero section elements are visible
    const heroTitle = page.locator('h1');
    await expect(heroTitle).toBeVisible();
    await expect(heroTitle).not.toHaveCSS('opacity', '0');

    const navLinks = [
      { text: 'Portfolio', url: '/portfolio', heading: 'Portfolio' },
      { text: 'Pricing', url: '/pricing', heading: 'Our Packages' },
      { text: 'Reviews', url: '/reviews', heading: 'Client Reviews' },
      { text: 'Contact', url: '/contact', heading: 'Contact Us' },
      { text: 'Home', url: '/', heading: 'Capturing' } // Home heading is in h1
    ];

    for (const link of navLinks) {
      console.log(`Navigating to ${link.text}...`);
      
      // Click link in header nav
      const navItem = page.locator(`nav >> text=${link.text}`).first();
      await expect(navItem).toBeVisible();
      await navItem.click();

      // Assert URL updated (means client navigation happened)
      await page.waitForURL(new RegExp(link.url === '/' ? '(/|)$' : link.url));
      
      // Allow animations to run
      await page.waitForTimeout(1000);

      // Verify page title/content is visible and not hidden
      // The heading in h2 or h1 should be visible and not have opacity 0 or display none
      const heading = page.locator(`h1, h2:has-text("${link.heading}")`).first();
      await expect(heading).toBeVisible();
      
      // Scroll to trigger IntersectionObserver for whileInView animation
      await heading.scrollIntoViewIfNeeded();
      await page.waitForTimeout(500);
      
      // Check its opacity CSS property
      const opacity = await heading.evaluate((el) => window.getComputedStyle(el).opacity);
      console.log(`Heading ${link.heading} opacity: ${opacity}`);
      expect(parseFloat(opacity)).toBeGreaterThan(0.5);

      // Verify that main layout or container is visible
      const main = page.locator('main').first();
      await expect(main).toBeVisible();
      const mainOpacity = await main.evaluate((el) => window.getComputedStyle(el).opacity);
      expect(parseFloat(mainOpacity)).toBeGreaterThan(0.5);
    }
  });
});
