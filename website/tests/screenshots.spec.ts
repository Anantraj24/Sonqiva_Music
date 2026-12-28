import { test, expect } from '@playwright/test'
import { mkdir } from 'node:fs/promises'

test('capture production website at desktop, laptop, mobile and tablet sizes', async ({ page }) => {
  const folder = process.env.SONQIVA_SCREENSHOTS
  test.skip(!folder, 'Set SONQIVA_SCREENSHOTS to export the visual review.')
  await mkdir(folder!, { recursive: true })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 1440, height: 960 })
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Bring a track.' })).toBeVisible()
  await page.screenshot({ path: `${folder}/desktop-hero.png` })
  await page.locator('#preview').screenshot({ path: `${folder}/browser-player.png` })
  await page.locator('#download').screenshot({ path: `${folder}/download.png` })
  await page.evaluate(() => window.scrollTo(0, 0))
  await page.screenshot({ path: `${folder}/desktop-full.png`, fullPage: true })
  await page.setViewportSize({ width: 1366, height: 830 })
  await page.screenshot({ path: `${folder}/laptop.png` })
  await page.setViewportSize({ width: 820, height: 1180 })
  await page.screenshot({ path: `${folder}/tablet.png` })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.screenshot({ path: `${folder}/mobile-hero.png` })
  await page.screenshot({ path: `${folder}/mobile-full.png`, fullPage: true })
  await page.getByRole('button', { name: 'Open menu' }).click()
  await page.screenshot({ path: `${folder}/mobile-menu.png` })
})
