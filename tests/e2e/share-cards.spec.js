const { test, expect } = require('@playwright/test');
// Every existing game's Share button opens the card sheet with a real rendered image.
async function check(page, name) {
  await expect(page.locator('.ws-preview img'), name).toBeVisible();
  expect(await page.locator('.ws-preview img').evaluate((i) => i.naturalHeight)).toBe(1920);
  await page.locator('[data-ws="x"]').click();
  await expect.poll(() => page.locator('.ws-preview img').evaluate((i) => i.naturalWidth)).toBe(1600);
  await expect(page.locator('[data-ws="post"]')).toHaveAttribute('href', /^https:\/\/x\.com\/intent\/tweet\?/);
}
test('Predict My Wahala result card', async ({ page }) => {
  await page.goto('/?sample=1');
  for (let i = 0; i < 7; i++) await page.locator('[data-action="play-option"]').first().click();
  await page.locator('[data-action="share-result"]').click(); await check(page, 'predict');
});
test('Survive Naija Classic result card', async ({ page }) => {
  await page.goto('/?page=sim');
  for (let i = 0; i < 4; i++) await page.locator('[data-action="sim-choice"]').first().click();
  await page.locator('[data-action="share-sim"]').click(); await check(page, 'sim');
});
test('Survive Naija 2.0 result card', async ({ page }) => {
  await page.goto('/?page=survive2');
  await page.locator('[data-scenario="payday"]').click(); await page.locator('[data-action="surv-start"]').click();
  for (let i = 0; i < 8 && !(await page.locator('[data-action="surv-share"]').count()); i++) await page.locator('[data-action="surv-endday"]').click();
  await page.locator('[data-action="surv-share"]').click(); await check(page, 'survive2');
});
test('Assume Their Life result card', async ({ page }) => {
  await page.goto('/?page=atl'); await page.locator('[data-role="founder"]').click(); await page.locator('[data-action="atl-start"]').click();
  for (let i = 0; i < 40 && !(await page.locator('[data-action="atl-share"]').count()); i++) await page.locator('[data-action="atl-choice"]').first().click();
  await page.locator('[data-action="atl-share"]').click(); await check(page, 'atl');
});
