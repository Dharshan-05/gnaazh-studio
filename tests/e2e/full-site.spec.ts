import { test, expect } from '@playwright/test';

// Verify console errors during navigation
function setupConsoleListener(page: any) {
  const consoleErrors: string[] = [];
  page.on('console', (msg: any) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });
  return consoleErrors;
}

test.describe('Gnaazh Studio Public Pages accessibility', () => {
  const publicPages = [
    { path: '/', title: 'Gnaazh Studio' },
    { path: '/portfolio', title: 'Portfolio' },
    { path: '/pricing', title: 'Pricing' },
    { path: '/reviews', title: 'Reviews' },
    { path: '/contact', title: 'Contact' }
  ];

  for (const pageInfo of publicPages) {
    test(`Should load page "${pageInfo.path}" cleanly without crashes`, async ({ page }) => {
      const consoleErrors = setupConsoleListener(page);
      
      await page.goto(pageInfo.path);
      
      // Asserts basics
      await expect(page).toHaveTitle(/Gnaazh Studio/i);
      
      // Verify Navbar & Footer presence
      await expect(page.locator('header, nav').first()).toBeVisible();
      await expect(page.locator('footer').first()).toBeVisible();
      
      // Verify no critical JavaScript errors
      expect(consoleErrors.filter(err => err.includes('TypeError') || err.includes('ReferenceError')).length).toBe(0);
    });
  }

  test('Should load contact form correctly on contact page', async ({ page }) => {
    await page.goto('/contact');
    await expect(page.locator('form').first()).toBeVisible();
    await expect(page.locator('input[type="email"]').first()).toBeVisible();
    await expect(page.locator('textarea').first()).toBeVisible();
  });
});

test.describe('Admin Shield & Redirect Safeguards', () => {
  const adminDashboards = [
    '/admin/dashboard',
    '/admin/packages',
    '/admin/gallery',
    '/admin/videos',
    '/admin/reviews',
    '/admin/inquiries',
    '/admin/settings'
  ];

  for (const dashboardPath of adminDashboards) {
    test(`Should redirect unauthenticated request to "${dashboardPath}" back to login`, async ({ page }) => {
      await page.goto(dashboardPath);
      // Wait for navigation / redirect
      await page.waitForURL('**/admin');
      expect(page.url().endsWith('/admin')).toBe(true);
    });
  }
});

test.describe('Admin Authenticated Session UI checks', () => {
  test('Execute administrative login if E2E credentials exist', async ({ page }) => {
    const email = process.env.E2E_ADMIN_EMAIL || '';
    const password = process.env.E2E_ADMIN_PASSWORD || '';

    if (!email || !password) {
      console.log('⚠️ Skipping authenticated Admin UI checks. E2E_ADMIN_EMAIL and E2E_ADMIN_PASSWORD are not provided.');
      test.skip();
      return;
    }

    await page.goto('/admin');
    
    // Fill login form
    await page.locator('input[type="email"]').fill(email);
    await page.locator('input[type="password"]').fill(password);
    
    // Submit
    await page.locator('button[type="submit"]').click();

    // Verify redirected to dashboard
    await page.waitForURL('**/admin/dashboard');
    expect(page.url().endsWith('/admin/dashboard')).toBe(true);
    
    // Check that we can navigate dashboard pages
    await page.goto('/admin/packages');
    await expect(page.locator('h1, h2').first()).toBeVisible();
    
    await page.goto('/admin/settings');
    await expect(page.locator('h1, h2').first()).toBeVisible();
  });
});
