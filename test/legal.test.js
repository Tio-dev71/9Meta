const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { build } = require('../package.json');

const read = name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');
const documents = ['LICENSE', 'THIRD_PARTY_NOTICES.md', 'TERMS.md', 'PRIVACY.md', 'DISCLAIMER.md', 'SECURITY.md'];

test('legal documents are available from both READMEs and included in desktop resources', () => {
  const resources = build.extraResources.find(item => item.to === 'legal');
  assert.equal(resources.from, '.');
  for (const name of documents) {
    assert.ok(read(name).trim(), name);
    assert.ok(resources.filter.includes(name), name);
    for (const file of ['README.md', 'README.en.md']) {
      assert.ok(read(file).includes('](' + name + ')'), file + ' needs a link to ' + name);
    }
  }
});

test('MIT notice and original Messlỏ attribution are retained', () => {
  const license = read('LICENSE');
  const notices = read('THIRD_PARTY_NOTICES.md');
  assert.match(license, /Copyright \(c\) 2026 Nguyễn Đình Thọ/);
  assert.match(notices, /nct88\/MessengerMulti-Windows/);
  assert.match(notices, /Nguyễn Công Trường/);
  for (const text of [license, notices]) {
    assert.match(text, /Copyright \(c\) 2026 truong\.it/);
    assert.match(text, /The above copyright notice and this permission notice/);
  }
});
