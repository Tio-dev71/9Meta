const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { once } = require('node:events');
const { integration } = require('../mcp/integration');
const { Host, endpoint } = require('../mcp/host');

function setup(t) {
  const sample = {
    workspaceId: 'shop', data: {
      profiles: [{ id: 'a', name: 'A', proxy: 'SECRET' }, { id: 'b', name: 'B' }],
      aiSettings: { apiKey: 'SECRET' },
      crmContacts: [
        { id: '1', profileId: 'a', name: 'An', tags: ['Đỏ'], status: 'hot', phone: 'SECRET', note: 'SECRET' },
        { id: '2', profileId: 'b', name: 'SECRET', status: 'hot' },
        { id: '3', profileId: 'a', name: 'Bình', status: 'new' },
      ],
      quickReplies: [{ message: 'Chào bạn' }],
      campaigns: [
        { id: '1', profileId: 'a', logs: [{ status: 'sent' }], mode: 'assist', message: 'SECRET' },
        { id: '2', profileId: 'b', name: 'SECRET', logs: [] },
        { id: '3', mode: 'zalo_accounts', profileIds: ['a', 'b'], accountLogs: [
          { profileId: 'a', status: 'sent' }, { profileId: 'b', status: 'failed' },
        ] },
      ],
    },
  };
  const prompts = [];
  const env = { sample, prompts };
  const app = integration({
    snapshot: () => sample, copy: text => { env.copied = text; }, changed: () => {},
    approve: async (...args) => {
      prompts.push(args);
      if (env.deny) throw new Error('denied');
    },
  });
  t.after(() => app.reset());
  const grant = (profileId = 'a', options = {}) => app.run('grant', { profileId, ...options });
  async function config(profileId = 'a') {
    await app.run('copy', { profileId, format: 'json' });
    const { url, headers } = JSON.parse(env.copied).mcpServers.nine_meta;
    return { url, token: headers.Authorization.split(' ')[1], headers };
  }
  const call = async (name, args = {}) => {
    const { result } = await app.run('call', { name: '9meta_' + name, args: JSON.stringify(args) });
    assert.equal(result.failed, false, result.text);
    assert.doesNotMatch(result.text, /SECRET/);
    return JSON.parse(result.text);
  };
  return Object.assign(env, { app, grant, config, call });
}

test('off by default, separate profile tokens, scope discovery and revocation', async t => {
  const { app, grant, config } = setup(t);
  assert.equal((await app.run('status')).url, null);
  await assert.rejects(grant('absent'));
  await grant();
  const a = await config();
  await grant('b', { crm: true });
  const b = await config('b');
  assert.notEqual(b.token, a.token);
  const host = new Host(async () => {});
  t.after(() => host.disconnect());
  await host.connect(a);
  assert.deepEqual(host.tools.map(t => t.name), ['9meta_list_profiles']);
  await assert.rejects(host.call('9meta_search_contacts', '{}'));
  assert.equal((await fetch(a.url)).status, 401);
  assert.equal((await fetch(a.url, { headers: { ...a.headers, Origin: 'https://example.com' } })).status, 403);
  await grant('a', { crm: true });
  assert.equal((await fetch(a.url, { headers: a.headers })).status, 401);
  assert.equal((await fetch(b.url, { headers: b.headers })).status, 405);
  app.prune(['a']);
  assert.equal((await fetch(b.url, { headers: b.headers })).status, 401);
  await app.run('revoke', { profileId: 'a' });
  await assert.rejects(fetch(a.url));
});

test('real MCP loopback, allowlisted fields, pagination and campaign semantics', async t => {
  const { grant, call, app, sample } = setup(t);
  await grant('a', { crm: true, replies: true, campaigns: true });
  const session = await app.run('loopback', { profileId: 'a' });
  assert.equal(session.host.tools.length, 6);
  assert.equal((await call('list_profiles')).items.length, 1);
  assert.equal((await call('get_crm_summary')).total, 2);
  assert.equal((await call('search_contacts', { query: 'đỏ', status: 'hot' })).items[0].name, 'An');
  assert.equal((await call('search_contacts', { limit: 1 })).nextOffset, 1);
  assert.equal((await call('search_contacts', { offset: 1 })).items[0].name, 'Bình');
  assert.equal((await call('list_quick_replies')).items[0].message, 'Chào bạn');
  const campaigns = await call('list_campaigns');
  assert.equal(campaigns.total, 2);
  assert.equal(campaigns.items[0].assisted, 1);
  assert.equal(campaigns.items[0].sendCommands, 0);
  assert.equal(campaigns.items[1].failed, 0);
  assert.equal((await call('get_campaign_report', { id: '3' })).sendCommands, 1);
  for (const args of [{ limit: 51 }, { profileId: 'b' }]) {
    assert.equal((await app.run('call', { name: '9meta_search_contacts', args: JSON.stringify(args) })).result.failed, true);
  }
  sample.workspaceId = 'other';
  await assert.rejects(call('list_profiles'));
  app.reset();
  assert.deepEqual((await app.run('status')).log, []);
});

test('host requires approval and ignores unsupported endpoints and argument formats', async t => {
  const env = setup(t);
  for (const bad of ['file:///abc', 'http://example.org', 'https://user:pass@example.org', 'https://example.org/?key=bad']) {
    assert.throws(() => endpoint(bad));
  }
  assert.throws(() => endpoint('https://example.org', true));
  await env.grant();
  await env.app.run('loopback', { profileId: 'a' });
  await assert.rejects(env.app.run('call', { name: '9meta_list_profiles', args: '[]' }));
  assert.equal(env.prompts.length, 0);
  env.deny = true;
  await assert.rejects(env.call('list_profiles'), /denied/);
  assert.equal(env.prompts.length, 1);
  assert.equal((await env.app.run('status')).log.length, 1);
  env.app.reset();
  await assert.rejects(env.call('list_profiles'));
});

test('Hermes YAML, external host connection, AI suggestions and local gateway use isolated credentials', async t => {
  const env = setup(t);
  const requests = [];
  const api = http.createServer(async (req, res) => {
    let text = '';
    for await (const chunk of req) text += chunk;
    const body = JSON.parse(text);
    requests.push({ body, auth: req.headers.authorization });
    const content = body.model === 'hermes-agent' ? 'Chào bạn!' : '{"status":"hot"}';
    res.end(JSON.stringify({ choices: [{ message: { content } }] }));
  });
  api.listen(0, '127.0.0.1');
  await once(api, 'listening');
  t.after(() => { api.close(); api.closeAllConnections(); });
  const url = 'http://127.0.0.1:' + api.address().port + '/v1/chat/completions';
  env.sample.data.aiSettings = { endpoint: url, apiKey: 'AI-key', model: 'test' };
  await env.grant('a', { crm: true });
  const config = await env.config();
  await env.app.run('copy', { profileId: 'a', format: 'hermes' });
  assert.ok(env.copied.includes('mcp_servers:') && env.copied.includes('Bearer ' + config.token));
  await env.app.run('connect', config);
  const suggestion = await env.app.run('suggest', { name: '9meta_search_contacts', question: 'Tìm khách nóng' });
  assert.deepEqual(JSON.parse(suggestion.result), { status: 'hot' });
  assert.equal(suggestion.log.length, 2); // Grant and suggestion only. No automatic call.
  const answer = await env.app.run('hermes', { url, token: 'Hermes-key', question: 'Xin chào' });
  assert.equal(answer.result, 'Chào bạn!');
  assert.equal(requests[0].auth, 'Bearer AI-key');
  assert.equal(requests[1].auth, 'Bearer Hermes-key');
  assert.deepEqual(requests[1].body.messages, [{ role: 'user', content: 'Xin chào' }]);
  assert.ok(!JSON.stringify(requests).includes(config.token));
  assert.doesNotMatch(JSON.stringify(answer.log), /SECRET|AI-key|Hermes-key|Xin chào/);
  assert.equal(env.prompts.length, 2);
  await env.call('get_crm_summary');
  env.deny = true;
  await assert.rejects(env.app.run('summarize'), /denied/);
  assert.equal(requests.length, 2);
  env.deny = false;
  await env.app.run('summarize');
  assert.equal(requests[2].auth, 'Bearer AI-key');
  assert.equal(JSON.parse(requests[2].body.messages[1].content).name, '9meta_get_crm_summary');
  assert.ok(!JSON.stringify(requests).includes(config.token));
});


test('reset cancels pending permission dialogs before they can dispatch a call', async t => {
  const env = setup(t);
  await env.grant('a', { crm: true });
  await env.app.run('loopback', { profileId: 'a' });
  const request = env.call('get_crm_summary');
  env.app.reset();
  await assert.rejects(request);
  const state = await env.app.run('status');
  assert.equal(state.url, null);
  assert.equal(state.host.url, null);
  assert.deepEqual(state.log, []);
});
