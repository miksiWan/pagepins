import { test, expect } from '@playwright/test'
import { cp, mkdtemp, rm, readFile } from 'node:fs/promises'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { Run, card, extension } from './browser'
import { parseBackup } from '../src/backup'

test('In-place upgrade from real v1 ZIP keeps ID, site grant, notes, anchors and backward-compatible backups', async () => {
  const folder = await mkdtemp(join(tmpdir(), 'pagepins-upgrade-'))
  const path = join(folder, 'pagepins')
  const r = new Run(path)
  try {
    execFileSync('unzip', ['-q', 'release/pagepins-v1.0.0.zip', '-d', path])
    await r.start()
    const id = r.worker.url()
    expect(await r.dash.evaluate(() => chrome.runtime.getManifest().version)).toBe('1.0.0')
    await r.auto()
    await r.place('#price')
    const text = 'Eski sürümden gelen fiyat notu.'
    await r.page.keyboard.insertText(text)
    await r.find(card + '[data-state=saved]')
    await r.click('.favorite')
    await r.select('#description', 'kapalı otopark')
    await r.click('.toolbar .swatch[data-color=mint]')
    await expect.poll(() => r.marks()).toHaveLength(1)
    const previous = await r.records()
    expect(previous).toHaveLength(2)
    expect(previous.some((pin) => pin.favorite)).toBe(true)
    await r.dash.bringToFront()
    await r.dash.getByLabel('Yedekleme', { exact: true }).click()
    const file = r.dash.waitForEvent('download')
    await r.dash.getByText('Yedeği indir', { exact: true }).click()
    const raw = await readFile(await (await file).path())
    expect(parseBackup(raw.toString())).toEqual(previous)
    await r.context.close()

    // Chrome derives unpacked IDs from the directory. Replace only this disposable copy.
    await rm(path, { recursive: true })
    await cp(extension, path, { recursive: true })
    await r.start()
    expect(r.worker.url()).toBe(id)
    expect(await r.dash.evaluate(() => chrome.runtime.getManifest().version)).toBe('2.0.0')
    expect(await r.records()).toEqual(previous)
    expect(
      await r.dash.evaluate(() => chrome.permissions.contains({ origins: ['http://127.0.0.1/*'] })),
    ).toBe(true)
    expect((await r.find(card + ' textarea')).value).toBe(text)
    await expect.poll(async () => (await r.marks()).map((m) => m.text)).toEqual(['kapalı otopark'])
    await r.dash.bringToFront()
    await r.dash.getByLabel('Yedekleme', { exact: true }).click()
    await r.dash
      .locator('input[type=file]')
      .setInputFiles({ name: 'v1.json', mimeType: 'application/json', buffer: raw })
    await expect(r.dash.locator('.preview')).toContainText('0 yeni kayıt')
    await r.dash.keyboard.press('Escape')
    await expect(r.dash.getByRole('button', { name: 'Seç', exact: true })).toBeVisible()
  } finally {
    await r.end()
    await rm(folder, { recursive: true, force: true })
  }
})
