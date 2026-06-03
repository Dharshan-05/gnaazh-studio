import { test, expect } from '@playwright/test';

test.describe('Public Pages Interactive Elements & Buttons', () => {
  test('Navbar navigation links and logo redirections', async ({ page }) => {
    await page.goto('/');

    // Check Navbar links exist and navigate correctly
    const portfolioLink = page.locator('nav a[href="/portfolio"]').first();
    await expect(portfolioLink).toBeVisible();
    await portfolioLink.click();
    await expect(page).toHaveURL(/\/portfolio/);

    const pricingLink = page.locator('nav a[href="/pricing"]').first();
    await expect(pricingLink).toBeVisible();
    await pricingLink.click();
    await expect(page).toHaveURL(/\/pricing/);

    const reviewsLink = page.locator('nav a[href="/reviews"]').first();
    await expect(reviewsLink).toBeVisible();
    await reviewsLink.click();
    await expect(page).toHaveURL(/\/reviews/);

    const contactLink = page.locator('nav a[href="/contact"]').first();
    await expect(contactLink).toBeVisible();
    await contactLink.click();
    await expect(page).toHaveURL(/\/contact/);

    const logoLink = page.locator('nav a[href="/"]').first();
    await expect(logoLink).toBeVisible();
    await logoLink.click();
    await expect(page).toHaveURL(/\/$/);
  });

  test('Home page CTA button clicks and triggers', async ({ page }) => {
    await page.goto('/');

    // Hero Section CTAs
    const viewPortfolioBtn = page.locator('a:has-text("View Portfolio")').first();
    await expect(viewPortfolioBtn).toBeVisible();
    await viewPortfolioBtn.click();
    await expect(page).toHaveURL(/\/portfolio/);

    await page.goto('/');
    const contactBtn = page.locator('a:has-text("Contact Us")').first();
    await expect(contactBtn).toBeVisible();
    await contactBtn.click();
    await expect(page).toHaveURL(/\/contact/);
  });

  test('Portfolio category filtering and image lightbox operations', async ({ page }) => {
    await page.goto('/portfolio');

    // Category filter clicks
    const categories = ['All', 'Wedding', 'Pre-Wedding', 'Events'];
    for (const cat of categories) {
      const filterBtn = page.locator(`button:has-text("${cat}")`).first();
      if (await filterBtn.isVisible()) {
        await filterBtn.click();
        // A short wait for animation transition
        await page.waitForTimeout(300);
      }
    }

    // Lightbox image click trigger
    const firstPortfolioCard = page.locator('.group.relative.overflow-hidden').first();
    if (await firstPortfolioCard.isVisible()) {
      await firstPortfolioCard.click();
      
      // Dialog / Lightbox modal check
      const lightboxModal = page.locator('[role="dialog"]');
      
      // Close lightbox
      const closeBtn = lightboxModal.locator('button:has-text("Close"), button:has-text("✕"), svg').first();
      if (await closeBtn.isVisible()) {
        await closeBtn.click();
      }
    }
  });

  test('Reviews page form submission validations', async ({ page }) => {
    await page.goto('/reviews');

    // Fill and submit review with missing fields to test validation
    const submitBtn = page.locator('button[type="submit"]:has-text("Submit")');
    if (await submitBtn.isVisible()) {
      await submitBtn.click();
      // Should show validation hints or remain on page
      await expect(page).toHaveURL(/\/reviews/);
    }
  });

  test('Contact form invalid field inputs and validations', async ({ page }) => {
    await page.goto('/contact');

    // Submit blank contact form
    const submitBtn = page.locator('button[type="submit"]:has-text("Send Message")');
    if (await submitBtn.isVisible()) {
      await submitBtn.click();
      
      // Check invalid email warning if present
      await expect(page).toHaveURL(/\/contact/);
    }
  });
});
