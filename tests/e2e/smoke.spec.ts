import { expect, test } from '@playwright/test';

// The first bundle from the dev server can take a while, so every first lookup waits long.
const firstStart = { timeout: 180_000 };

/** These shell tests start after onboarding. Feature tests cover the onboarding flow itself. */
test.beforeEach(async ({ page }) => {
  const now = new Date();
  const date = (daysAgo: number) => new Date(now.getTime() - daysAgo * 86_400_000).toISOString().slice(0, 10);
  await page.addInitScript(
    ({ dog, routine }) => {
      localStorage.setItem('dog', JSON.stringify(dog));
      localStorage.setItem('routine', JSON.stringify(routine));
    },
    {
      dog: {
        id: 'dog-e2e',
        name: 'Mochi',
        birthDate: date(56),
        sizeGroup: 'small',
        vaccineStatus: 'partial',
        neutered: 'no',
        arrivedOn: date(0),
        createdAt: now.toISOString(),
      },
      routine: { wake: '07:30', bed: '22:00', meals: ['07:30', '12:30', '18:30'] },
    },
  );
});

test('the app opens on Today with four tabs and no horizontal scroll (SHELL-01)', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('button', { name: '现在带它去' })).toBeVisible(firstStart);

  for (const name of ['今日', 'Journey', '知识库', '我的狗']) {
    await expect(page.getByRole('tab', { name })).toBeVisible();
  }

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test('every tab opens (SHELL-01)', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('tab', { name: 'Journey' })).toBeVisible(firstStart);

  await page.getByRole('tab', { name: 'Journey' }).click();
  await expect(page.getByRole('tab', { name: 'Journey' })).toHaveAttribute('aria-selected', 'true');
  await page.getByRole('tab', { name: '知识库' }).click();
  await expect(page.getByRole('tab', { name: '知识库' })).toHaveAttribute('aria-selected', 'true');
  await page.getByRole('tab', { name: '我的狗' }).click();
  await expect(page.getByRole('radio', { name: 'English' })).toBeVisible();
});

test('the interface switches to English and remembers it after a reload (SHELL-02)', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('tab', { name: '我的狗' }).click(firstStart);

  await page.getByRole('radio', { name: 'English' }).click();
  await expect(page.getByRole('tab', { name: 'Today' })).toBeVisible();

  await page.reload();
  await expect(page.getByRole('tab', { name: 'Today' })).toBeVisible(firstStart);
  await expect(page.getByRole('tab', { name: '今日' })).toHaveCount(0);
});
