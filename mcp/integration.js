const { LocalServer } = require('./server');
const { Host, endpoint, completion } = require('./host');

function integration({ snapshot, approve, copy, changed }) {
  const log = [];
  let controller = new AbortController();
  const audit = (action, profileId) => {
    log.unshift({ at: Date.now(), action, profileId });
    log.length = Math.min(log.length, 50);
    changed();
  };
  const server = new LocalServer(snapshot, audit);
  const host = new Host(approve);

  function reset() {
    controller.abort();
    controller = new AbortController();
    host.disconnect();
    server.stop();
    log.length = 0;
  }

  function status() {
    return {
      url: server.url, grants: Array.from(server.grants.values(), ({ profileId, crm, campaigns, replies }) =>
        ({ profileId, crm, campaigns, replies })),
      host: { url: host.url, tools: host.tools }, log,
    };
  }

  function revoke(id) {
    if (host.localProfile === id) host.disconnect();
    server.revoke(id);
  }

  async function run(action, payload = {}) {
    const { data } = snapshot();
    const { profileId, name, question } = payload;
    const { signal } = controller;
    let result;
    switch (action) {
      case 'status': break;
      case 'grant':
        if (host.localProfile === profileId) host.disconnect();
        await server.grant(payload);
        break;
      case 'revoke': revoke(profileId); break;
      case 'stop': reset(); break;
      case 'copy': {
        const { url, token } = server.connection(profileId);
        const authorization = 'Bearer ' + token;
        const config = payload.format === 'hermes'
          ? 'mcp_servers:\n  nine_meta:\n    url: "' + url + '"\n    headers:\n      Authorization: "' + authorization + '"\n'
          : JSON.stringify({ mcpServers: { nine_meta: { type: 'http', url, headers: { Authorization: authorization } } } }, null, 2);
        copy(config);
        break;
      }
      case 'loopback': await host.connect(server.connection(profileId), profileId); break;
      case 'connect': await host.connect(payload); break;
      case 'disconnect': host.disconnect(); break;
      case 'call':
        result = await host.call(name, payload.args);
        signal.throwIfAborted();
        audit('host · ' + name + (result.failed ? ' · lỗi' : ''), host.localProfile);
        break;
      case 'summarize':
        result = await host.summarize(data.aiSettings);
        signal.throwIfAborted();
        audit(action);
        break;
      case 'suggest':
      case 'hermes': {
        if (typeof question !== 'string' || !question.trim() || question.length > 8000) throw new Error('Nhập yêu cầu từ 1 đến 8.000 ký tự.');
        if (action === 'suggest') {
          result = await host.suggest(name, question, data.aiSettings);
        } else {
          const url = endpoint(payload.url, true);
          if (url.pathname !== '/v1/chat/completions') throw new Error('Dùng đường dẫn /v1/chat/completions của Hermes.');
          await approve('Gửi tác vụ cho Hermes?', url.href + '\nHermes có thể sử dụng các quyền riêng của agent.\n\n' + question);
          signal.throwIfAborted();
          result = await completion({ url, token: payload.token, model: 'hermes-agent', signal, messages: [{ role: 'user', content: question }] });
        }
        signal.throwIfAborted();
        audit(action);
        break;
      }
      default: throw new Error('Yêu cầu không hợp lệ.');
    }
    signal.throwIfAborted();
    return { ...status(), result };
  }
  return { run, reset, prune(ids) {
    for (const id of server.grants.keys()) if (!ids.includes(id)) revoke(id);
  } };
}

module.exports = { integration };
