import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import jsQR from 'jsqr'
import { fallback, releaseApi } from '../src/release'
import { repo } from '../src/site'

test.beforeEach(async ({ page }) => {
  await page.route(releaseApi, route => route.fulfill({ status: 403, body: '{}' }))
})

test('rate-limited API keeps all direct APK links and a QR code', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Your music.\s*Your way./)
  const downloads = page.getByRole('link', { name: 'Download APK', exact: true })
  await expect(downloads).toHaveCount(3)
  for (const link of await downloads.all()) await expect(link).toHaveAttribute('href', fallback.url)
  const qr = page.getByAltText('QR code for Sonqiva Music’s official APK download')
  await expect(qr).toHaveAttribute('src', '/assets/download-qr.svg')
  const pixels = await qr.evaluate(async el => {
    const img = el as HTMLImageElement
    await img.decode()
    const canvas = document.createElement('canvas')
    canvas.width = img.naturalWidth
    canvas.height = img.naturalHeight
    const context = canvas.getContext('2d')!
    context.drawImage(img, 0, 0)
    return { width: canvas.width, height: canvas.height, data: Array.from(context.getImageData(0, 0, canvas.width, canvas.height).data) }
  })
  expect(jsQR(new Uint8ClampedArray(pixels.data), pixels.width, pixels.height)?.data).toBe(fallback.url)
  await expect(page.locator('.hero .release-details')).toContainText('22.8 MB')
})

test('stable release API updates all links and stored cache', async ({ page }) => {
  const url = `${repo}/releases/download/V3.0-Stable/Sonqiva-universal.apk`
  let requests = 0
  await page.route(releaseApi, route => {
    requests++
    return route.fulfill({ json: { draft: false, prerelease: false, tag_name: 'V3.0-Stable', assets: [{ name: 'Sonqiva-universal.apk', browser_download_url: url, size: 25000000 }] } })
  })
  await page.goto('/')
  await expect(page.locator('.hero a.download')).toHaveAttribute('href', url)
  const qr = page.getByAltText('QR code for Sonqiva Music’s official APK download')
  await expect(qr).toHaveAttribute('src', /^data:image\/png/)
  const original = await qr.getAttribute('src')
  await page.reload()
  await expect(page.locator('.hero a.download')).toHaveAttribute('href', url)
  await expect(qr).toHaveAttribute('src', original!)
  expect(requests).toBe(1)
})

test('menu, FAQ and gallery work on a 390px viewport', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto('/')
  const menu = page.getByRole('button', { name: 'Open menu' })
  await menu.click()
  await expect(page.getByRole('button', { name: 'Close menu' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(menu).toBeFocused()
  await menu.click()
  await page.getByRole('navigation', { name: 'Mobile navigation' }).getByRole('link', { name: 'FAQ' }).click()
  await expect(page.getByRole('dialog')).not.toBeVisible()
  const question = page.getByText('Is there a cost to download it?', { exact: true })
  await question.click()
  await expect(page.getByText('The APK is available', { exact: false })).toBeVisible()
  await page.getByRole('button', { name: 'Next screen' }).click()
  await expect(page.locator('figcaption').filter({ hasText: 'Now Playing' })).toBeVisible()
  await page.locator('.gallery-stage').focus()
  await page.keyboard.press('ArrowLeft')
  await expect(page.locator('figcaption').filter({ hasText: 'Return to recent tracks' })).toBeVisible()
  await page.locator('.gallery-stage').evaluate(el => {
    for (const [type, x] of [['touchstart', 230], ['touchend', 100]] as const) {
      const touch = new Touch({ identifier: 1, target: el, clientX: x, clientY: 120 })
      el.dispatchEvent(new TouchEvent(type, { bubbles: true, touches: type === 'touchstart' ? [touch] : [], changedTouches: [touch] }))
    }
  })
  await expect(page.locator('figcaption').filter({ hasText: 'Now Playing' })).toBeVisible()
})

test('local audio picker, playback, seek, favourites, repeat and file replacement', async ({ page }) => {
  const fixture = (name: string) => {
    const sampleCount = 8000 * 6
    const buffer = Buffer.alloc(sampleCount * 2 + 44)
    buffer.write('RIFF'); buffer.writeUInt32LE(buffer.length - 8, 4); buffer.write('WAVEfmt ', 8)
    buffer.writeUInt32LE(16, 16); buffer.writeUInt16LE(1, 20); buffer.writeUInt16LE(1, 22)
    buffer.writeUInt32LE(8000, 24); buffer.writeUInt32LE(16000, 28); buffer.writeUInt16LE(2, 32); buffer.writeUInt16LE(16, 34)
    buffer.write('data', 36); buffer.writeUInt32LE(sampleCount * 2, 40)
    return { name, mimeType: 'audio/wav', buffer }
  }
  await page.goto('/')
  const input = page.locator('input[type="file"]')
  await input.setInputFiles([fixture('first.wav'), fixture('second.wav')])
  await expect.poll(() => page.locator('audio').evaluate(a => (a as HTMLAudioElement).duration)).toBe(6)
  await expect(page.locator('.sq-player-status')).toHaveText('Paused')
  await page.getByRole('button', { name: 'Play', exact: true }).click()
  await expect(page.locator('.sq-player-status')).toHaveText('Playing')
  await page.getByRole('button', { name: 'Pause', exact: true }).click()
  await page.getByRole('slider', { name: 'Seek audio' }).fill('3')
  await expect.poll(() => page.locator('audio').evaluate(a => Math.floor((a as HTMLAudioElement).currentTime))).toBe(3)
  for (const name of ['Favorite this track', 'Shuffle tracks', 'Repeat track']) {
    const button = page.getByRole('button', { name })
    await button.click()
    await expect(button).toHaveAttribute('aria-pressed', 'true')
  }
  await page.getByRole('button', { name: 'Next track' }).click()
  await expect(page.locator('.sq-player-track-info')).toContainText('second')
  await page.getByRole('slider', { name: 'Playback volume' }).fill('0.35')
  await expect.poll(() => page.locator('audio').evaluate(a => (a as HTMLAudioElement).volume)).toBe(.35)
  await input.setInputFiles(fixture('replacement.wav'))
  await expect(page.locator('.sq-player-track-info')).toContainText('replacement')
  await expect(page.locator('.sq-player-status')).toHaveText('Paused')
  await input.setInputFiles({ name: 'corrupt.wav', mimeType: 'audio/wav', buffer: Buffer.from('not audio') })
  await expect(page.getByText('This browser couldn’t play this file.', { exact: false })).toBeVisible()
  await input.setInputFiles({ name: 'test.txt', mimeType: 'text/plain', buffer: Buffer.from('not audio') })
  await expect(page.getByText('No playable audio files were selected.', { exact: false })).toBeVisible()
})

test('no horizontal overflow, missing images or console errors across target widths', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', e => errors.push(e.message))
  await page.goto('/')
  await expect(page.locator('#preview')).toBeVisible()
  for (const width of [320,360,375,390,412,430,768,820,1024,1280,1366,1440,1536,1920,2560]) {
    await page.setViewportSize({ width, height: width === 820 ? 430 : 900 })
    expect(await page.evaluate(() => document.documentElement.scrollWidth), `overflow at ${width}px`).toBeLessThanOrEqual(width)
    const button = await page.locator('.hero a.download').boundingBox()
    expect(button!.x + button!.width).toBeLessThan(width)
  }
  await page.locator('#download').scrollIntoViewIfNeeded()
  await expect(page.getByAltText('QR code for Sonqiva Music’s official APK download')).toBeVisible()
  expect(await page.locator('img').evaluateAll(images => images.filter(i => (i as HTMLImageElement).complete && !(i as HTMLImageElement).naturalWidth).length)).toBe(0)
  expect(errors).toEqual([])
})

test('no WCAG A/AA axe findings on desktop and mobile, reduced motion applied', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  await expect(page.getByRole('heading', { name: 'Bring a track.' })).toBeVisible()
  expect(await page.locator('.hero-copy').evaluate(el => getComputedStyle(el).animationDuration)).toMatch(/^(?:0\.000001|1e-0?6)s$/)
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 })
    const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()
    expect(result.violations.map(v => [v.id, v.nodes.map(n => n.target)])).toEqual([])
  }
})
