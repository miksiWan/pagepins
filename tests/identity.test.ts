import { test } from 'node:test'
import assert from 'node:assert/strict'
import { identify, originFor } from '../src/identity'

const key = (s: string) => identify(s)?.key
test('only known tracking parameters and ordinary page fragments are discarded', () => {
  assert.equal(key('https://site.test/a?utm_medium=ad&X=1&fbclid=x#heading'), 'https://site.test/a?X=1')
  assert.equal(key('https://site.test/a?X=2#part'), 'https://site.test/a?X=2')
  assert.notEqual(key('https://site.test/a?X=1'), key('https://site.test/a?X=2'))
  assert.notEqual(key('https://site.test/a?x=1&x=2'), key('https://site.test/a?x=2&x=1'))
  assert.equal(key('https://site.test/#/article/5?utm_x=1&x=3'), 'https://site.test/#/article/5?x=3')
  assert.notEqual(key('https://site.test/#!/a'), key('https://site.test/#!/b'))
  assert.equal(originFor('http://127.0.0.1:4173/path'), 'http://127.0.0.1/*')
  assert.notEqual(key('https://site.test:8443/x'), key('https://site.test/x'))
})
test('Sahibinden listing IDs apply to exact detail routes only', () => {
  const start = 'https://www.sahibinden.com/'
  assert.equal(
    key(start + 'ilan/yeni-baslik-123456789/detay?foo=1'),
    key(start + 'ilan/eski-123456789/detay/'),
  )
  assert.notEqual(key(start + 'ilan/ev-123456789/detay'), key(start + 'ilan/ev-123456780/detay'))
  assert.notEqual(key(start + 'arama/ev-123456789'), key(start + 'arama/oto-123456789'))
  assert.notEqual(key(start + 'ilan/ev-12/detay'), key(start + 'ilan/oto-12/detay'))
})
test('conversation route adapters reject unstable chats and isolate separate IDs', () => {
  const start = 'https://chatgpt.com/'
  assert.equal(key(start + 'g/g-p-xyz-user/c/abcd-123?model=xyz'), key(start + 'c/abcd-123'))
  assert.equal(key(start + 'g/g-abc/project/c/abcd-123'), key(start + 'c/abcd-123'))
  assert.notEqual(key(start + 'c/a'), key(start + 'c/b'))
  assert.equal(key(start + '?temporary-chat=true'), undefined)
  assert.equal(key(start + 'g/g-abc'), undefined)
  assert.equal(key('https://chat.openai.com/'), undefined)
  assert.equal(key('https://chatgpt.com.example.org/'), 'https://chatgpt.com.example.org/')
})
test('credentials, auth URLs and privileged schemes are excluded', () => {
  for (const url of [
    'file:///tmp/test',
    'chrome://newtab',
    'data:text/plain,1',
    'javascript:alert(1)',
    'https://chromewebstore.google.com/abc',
    'https://x:y@foo.bar',
    'https://a.b/sign-in/abc',
    'https://a.b/?sessionid=123',
    'https://a.b/?authToken=s',
    'https://a.b/?%74oken=s',
    'https://a.b/?redirect=https%3A%2F%2Fabc.com%3Ftoken%3D123',
    'https://a.b/#access_token=x',
    'https://a.b/?X-Amz-Signature=x',
    'https://a.b/?api_key=abc',
  ])
    assert.equal(identify(url), null, url)
})
test('inbox hash routes and broken encoded parameters cannot leak notes or credentials', () => {
  assert.notEqual(key('https://site.test/#inbox/abc'), key('https://site.test/#inbox/xyz'))
  assert.equal(key('https://site.test/?q=%FF&%74oken=abc'), undefined)
  assert.equal(key('https://site.test/?author=alice'), 'https://site.test/?author=alice')
})
