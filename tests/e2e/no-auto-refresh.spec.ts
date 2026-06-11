import { test, expect } from '@playwright/test';

function setupVerboseConsoleListener(page: any, testName: string) {
  page.on('console', (msg: any) => {
    console.log(`[${testName} BROWSER CONSOLE - ${msg.type().toUpperCase()}] ${msg.text()}`);
  });

  page.on('pageerror', (err: any) => {
    console.log(`[${testName} BROWSER ERROR] ${err.message}\nStack:\n${err.stack}`);
  });

  page.on('request', (req: any) => {
    if (req.resourceType() === 'document') {
      console.log(`[${testName} DOCUMENT REQ] Navigated/Reloaded: ${req.url()}`);
    }
  });
}

test.describe('Gnaazh Studio Auto-Refresh Guard', () => {

  test('Home stable test - no auto reload', async ({ page }) => {
    setupVerboseConsoleListener(page, 'Home-Stable');
    
    await page.goto('/');
    
    // Check navigation performance entry counts
    const getNavCount = () => page.evaluate(() => 
      performance.getEntriesByType('navigation').length
    );
    
    const initialNavs = await getNavCount();
    console.log(`Initial nav count: ${initialNavs}`);

    // Wait 90 seconds (Playwright default timeout is 30s, so let's increase test timeout for this block)
    test.setTimeout(100000);
    await page.waitForTimeout(90000);

    const finalNavs = await getNavCount();
    console.log(`Final nav count: ${finalNavs}`);
    
    // Verify no new document reloads occurred
    expect(finalNavs).toBe(initialNavs);
    
    // Verify heading is still visible
    const heading = page.locator('h1').first();
    await expect(heading).toBeVisible();
  });

  test('Public navigation stable test - no blank screens', async ({ page }) => {
    test.setTimeout(100000);
    setupVerboseConsoleListener(page, 'Navigation-Stable');
    
    const routes = ['/', '/portfolio', '/pricing', '/reviews', '/contact'];
    
    for (const route of routes) {
      console.log(`Navigating to ${route}...`);
      await page.goto(route);
      
      // Wait 15 seconds on each page
      await page.waitForTimeout(15000);
      
      // Check that main layout is present
      const main = page.locator('main').first();
      await expect(main).toBeVisible();
      
      // Confirm URL is still correct
      expect(page.url()).toContain(route);
    }
  });

  test('Contact typing test - inputs persist', async ({ page }) => {
    test.setTimeout(60000);
    setupVerboseConsoleListener(page, 'Contact-Typing');
    
    await page.goto('/contact');
    
    const nameInput = page.locator('input[placeholder="Your Name"]').first();
    const emailInput = page.locator('input[placeholder="Your Email"]').first();
    const messageInput = page.locator('textarea[placeholder*="requirements"]').first();

    await nameInput.fill('QA Test User');
    await emailInput.fill('qa@example.com');
    await messageInput.fill('This is a persistent test inquiry message.');

    // Wait 30 seconds
    await page.waitForTimeout(30000);

    // Verify values remain
    expect(await nameInput.inputValue()).toBe('QA Test User');
    expect(await emailInput.inputValue()).toBe('qa@example.com');
    expect(await messageInput.inputValue()).toBe('This is a persistent test inquiry message.');
  });

  test('Review typing test - inputs persist', async ({ page }) => {
    test.setTimeout(60000);
    setupVerboseConsoleListener(page, 'Review-Typing');
    
    await page.goto('/reviews');
    
    const nameInput = page.locator('input[placeholder*="Priya"]').first();
    const reviewInput = page.locator('textarea[placeholder*="experience"]').first();

    await nameInput.fill('Reviewer Name');
    await reviewInput.fill('Excellent service, typing remains.');

    // Wait 30 seconds
    await page.waitForTimeout(30000);

    // Verify values remain
    expect(await nameInput.inputValue()).toBe('Reviewer Name');
    expect(await reviewInput.inputValue()).toBe('Excellent service, typing remains.');
  });

  test('Admin dashboard stable test - no reload loop', async ({ page }) => {
    test.setTimeout(75000);
    setupVerboseConsoleListener(page, 'Admin-Dashboard-Stable');
    
    const email = process.env.E2E_ADMIN_EMAIL || '';
    const password = process.env.E2E_ADMIN_PASSWORD || '';

    if (!email || !password) {
      console.log('E2E Admin credentials missing. Skipping admin stability test.');
      test.skip();
      return;
    }

    await page.goto('/admin');
    await page.locator('input[type="email"]').fill(email);
    await page.locator('input[type="password"]').fill(password);
    await page.locator('button[type="submit"]').click();

    await page.waitForURL('**/admin/dashboard');
    console.log('Logged into Admin Dashboard.');

    // Wait 60 seconds on dashboard
    await page.waitForTimeout(60000);

    // Verify still on dashboard
    expect(page.url()).toContain('/admin/dashboard');
  });
});
