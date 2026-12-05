import { expect, test, type Page } from '@playwright/test';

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
  // Shell tests do not look at devices, so they must not see whatever a hub on this machine holds.
  // The TODAY-09 tests answer the hub themselves; a route registered later wins.
  await page.route('**/api/today', (route) => route.abort());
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

test('bottom sheets stay centered within the mobile column', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: '现在带它去' }).click(firstStart);

  const sheet = page.getByTestId('sheet');
  await expect(sheet).toBeVisible();
  const viewport = page.viewportSize();
  if (!viewport) throw new Error('The viewport has no layout bounds');

  // Wait for the slide-in animation to finish, then check the whole sheet is on screen.
  await expect.poll(async () => {
    const bounds = await sheet.boundingBox();
    return bounds ? bounds.y + bounds.height : Number.POSITIVE_INFINITY;
  }).toBeLessThanOrEqual(viewport.height);

  const box = await sheet.boundingBox();
  if (!box) throw new Error('The sheet has no layout bounds');
  expect(box.width).toBeLessThanOrEqual(430);
  expect(box.x).toBeCloseTo((viewport.width - box.width) / 2, 0);
});

// The hub is answered by the test, so these run whether or not one is up on this machine.
// Entering by `/` leaves a second, inert copy of Today in the page, so text is looked up among visible elements only.
const shown = (page: Page, text: string | RegExp) => page.getByText(text).filter({ visible: true });

const hubToday = (events: unknown[]) => ({
  date: new Date().toISOString().slice(0, 10),
  now: new Date().toISOString(),
  events,
  streak: { days: 2, todayRecorded: true, todayAccident: false },
  nextWindow: null,
});

test('device events from the hub show their source, apart from the owner’s entries (TODAY-09)', async ({ page }) => {
  await page.route('**/api/today', (route) =>
    route.fulfill({
      json: hubToday([
        { id: 'ir-1', seq: 1, ts: new Date().toISOString(), type: 'eliminate_start', label: 'unknown', zone: 'on_pad', conf: 0.9, stage: 'confirmed', confirmed_by: 'ir_hotspot', clip: '', source: 'thermal', t_end: null },
      ]),
    }),
  );
  await page.goto('/');

  await expect(shown(page, '设备已连接')).toBeVisible(firstStart);
  await expect(shown(page, '垫上出现新的热迹')).toBeVisible();
  await expect(shown(page, '热成像')).toHaveCount(1);
  // A device event is not an entry of the owner's, so it is not a button that opens for editing.
  await expect(page.getByRole('button', { name: /垫上出现新的热迹/ })).toHaveCount(0);

  // The self-reported streak stays as it is. The device streak card is off for the demo (decided 2026-12-05).
  await expect(shown(page, /^自报连续零失误 0 天$/)).toBeVisible();
  await expect(shown(page, /设备记录连续/)).toHaveCount(0);
  await expect(shown(page, /未接传感器/)).toHaveCount(0);
});

test('the app runs on its own records when the hub is not there (TODAY-09)', async ({ page }) => {
  await page.route('**/api/today', (route) => route.abort());
  await page.goto('/');

  await expect(page.getByRole('button', { name: '现在带它去' })).toBeVisible(firstStart);
  await expect(shown(page, '自报连续零失误 0 天（未接传感器）')).toBeVisible();
  await expect(shown(page, '设备已连接')).toHaveCount(0);
  await expect(shown(page, /设备记录连续/)).toHaveCount(0);
});
