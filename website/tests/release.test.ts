import { test } from 'node:test'
import assert from 'node:assert/strict'
import { fallback, parseRelease, releaseLabel, releaseSize } from '../src/release.ts'
import { repo } from '../src/site.ts'

const tag = 'V3.0-Stable'
const asset = (name: string) => ({ name, state: 'uploaded', size: 8430211, browser_download_url: `${repo}/releases/download/${tag}/${name}` })
const api = (assets: unknown[]) => ({ tag_name: tag, draft: false, prerelease: false, assets })

test('selects stable APK from the official repository', () => {
  assert.deepEqual(parseRelease(api([asset('Sonqiva.apk')])), { tag, bytes: 8430211, url: asset('Sonqiva.apk').browser_download_url })
})
test('prefers universal over unsigned, ABI-specific, or generic APKs', () => {
  assert.equal(parseRelease(api([asset('Sonqiva.apk'), asset('Sonqiva-debug.apk'), asset('Sonqiva-arm64.apk'), asset('Sonqiva-universal.apk')]))?.url, asset('Sonqiva-universal.apk').browser_download_url)
})
test('rejects external URLs, path confusion and mismatched files', () => {
  for (const url of ['https://elsewhere.invalid/file.apk', `${repo}@example.com/test.apk`, `${repo}/releases/download/${tag}/another.apk`]) {
    assert.equal(parseRelease(api([{ ...asset('Sonqiva.apk'), browser_download_url: url }])), null)
  }
})
test('ignores incomplete, prerelease, and draft metadata', () => {
  for (const data of [null, { ...api([]), draft: true }, { ...api([asset('Sonqiva.apk')]), prerelease: true }, api([{ ...asset('Sonqiva.apk'), size: -1 }]), api([asset('Sonqiva-arm64.apk')])]) assert.equal(parseRelease(data), null)
})
test('formats the verified fallback', () => {
  assert.equal(releaseLabel(fallback), 'v2.0 stable')
  assert.equal(releaseSize(fallback), '22.8 MB')
})
