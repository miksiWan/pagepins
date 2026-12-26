import assert from 'node:assert/strict'
import { test } from 'node:test'
import { tasks, toggleTask, toggleChecklist, taskContinuation } from '../src/tasks'

test('Markdown checkboxes keep their source line numbers, accents and duplicate labels', () => {
  const source = 'İlan için\r\n- [ ] Aidatı sor\r\n\r\n  - [X]\tİstanbul 🏡 \r\n- [x] Aidatı sor\n\nBitti.'
  assert.deepEqual(tasks(source), [
    { line: 1, label: 'Aidatı sor', done: false },
    { line: 3, label: 'İstanbul 🏡', done: true },
    { line: 4, label: 'Aidatı sor', done: true },
  ])
  assert.equal(toggleTask(source, 3), source.replace('[X]', '[ ]'))
  assert.equal(toggleTask(source, 4), source.replace('[x]', '[ ]'))
  assert.equal(toggleTask(toggleTask(source, 1), 1), source)
})

test('Malformed, empty, inline or out-of-range items never rewrite unrelated text', () => {
  const source = 'Not - [x] yapıldı\n- [ ] \n- [x]\n- [!] eksik\n- [ ]eksik\n[ ] iş\n- [x] <img src=x>'
  assert.deepEqual(tasks(source), [{ line: 6, label: '<img src=x>', done: true }])
  for (const line of [-1, 0, 1, 2, 3, 4, 5, 7, NaN, Infinity, 0.1])
    assert.equal(toggleTask(source, line), source)
})

test('Checklist conversion round-trips ordinary prose without losing blank lines or spaces', () => {
  for (const text of ['', '  ', 'randevu\n\n  Notlar\t \n', 'Türkçe 💬\r\n- konum\r\n\r\n', 'A\nB\nC']) {
    assert.equal(toggleChecklist(toggleChecklist(text)), text)
  }
  assert.equal(toggleChecklist(''), '- [ ] ')
  assert.equal(toggleChecklist('A\nB'), '- [ ] A\n- [ ] B')
  assert.equal(toggleChecklist('Bugün\n- [ ] arama\n  - [x] ziyaret'), 'Bugün\narama\n  ziyaret')
})

test('Enter continues indented tasks, exits an empty row and leaves plain text unchanged', () => {
  const line = '  - [x] Görüşme'
  assert.deepEqual(taskContinuation(line, line.length, line.length), {
    start: line.length,
    end: line.length,
    insert: '\n  - [ ] ',
  })
  assert.deepEqual(taskContinuation('X\n- [ ] ', 8, 8), { start: 2, end: 8, insert: '' })
  assert.equal(taskContinuation('Ev', 2, 2), undefined)
  assert.equal(taskContinuation('- [ ] A\nB', 6, 9), undefined)
})
