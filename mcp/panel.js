// The remote tool description, schema and output are untrusted text.
const mcpPanel = (() => {
  const el = id => document.getElementById('mcp-' + id);
  const tabs = document.querySelectorAll('[data-mcp-tab]');
  const scopes = ['crm', 'campaigns', 'replies'];
  let state;
  let generation = 0;
  let update;
  let profileIds = [];
  const profileId = () => profileIds[el('profile').selectedIndex];
  function info(text, error = false) {
    el('info').textContent = text;
    el('info').classList.toggle('error', error);
  }
  function tab(name) {
    tabs.forEach(node => node.setAttribute('aria-pressed', String(node.dataset.mcpTab === name)));
    document.querySelectorAll('[data-mcp-page]').forEach(node => { node.hidden = node.dataset.mcpPage !== name; });
    info('');
  }
  tabs.forEach(node => { node.onclick = () => tab(node.dataset.mcpTab); });

  function profileChanged() {
    const grant = state?.grants.find(g => g.profileId === profileId());
    scopes.forEach(key => { el(key).checked = !!grant?.[key]; });
    el('grant').textContent = grant ? 'Cập nhật và đổi khóa' : 'Cấp quyền đọc';
    el('revoke').hidden = el('shared').hidden = !grant;
    el('url').textContent = grant ? state.url : '';
    info('');
  }

  function toolChanged() {
    const tool = state?.host.tools.find(t => t.name === el('tool').value);
    el('description').textContent = tool?.description || '';
    el('schema').textContent = JSON.stringify(tool?.inputSchema || {}, null, 2);
    el('args').value = '{}';
    el('output').hidden = true;
    el('output').textContent = '';
    el('summarize').hidden = el('summary').hidden = true;
    el('summary').textContent = '';
    el('question').value = '';
    info('');
  }

  function render(next, action) {
    const refresh = !state || ['loopback', 'disconnect', 'connect', 'stop'].includes(action) || state.host.url !== next.host.url;
    state = next;
    el('status').textContent = state.url ? state.grants.length + ' profile đang mở' : 'Đang tắt';
    if (['open', 'grant', 'revoke', 'stop'].includes(action)) profileChanged();
    if (refresh) {
      el('connect-form').hidden = !!state.host.url;
      el('connected').hidden = !state.host.url;
      el('remote').textContent = state.host.url || '';
      el('tool').replaceChildren(...state.host.tools.map(t => new Option(t.name, t.name)));
      toolChanged();
    }
    el('log').replaceChildren(...state.log.map(row => {
      const entry = document.createElement('div');
      const name = Array.from(el('profile').options).find(o => o.value === String(row.profileId))?.text;
      entry.textContent = [new Date(row.at).toLocaleTimeString('vi-VN'), row.action, name].filter(Boolean).join(' · ');
      return entry;
    }));
    if (!state.log.length) el('log').textContent = 'Chưa có hoạt động.';
  }

  async function run(action, payload = {}, success = '') {
    const epoch = generation;
    const passive = ['status', 'open'].includes(action);
    const controls = el('overlay').querySelectorAll('[data-mcp-page] button, [data-mcp-page] select');
    if (!passive) {
      controls.forEach(c => { c.disabled = true; });
      info('Đang xử lý…');
    }
    try {
      const next = await ipcRenderer.invoke('mcp', passive ? 'status' : action, payload);
      if (epoch !== generation) return;
      if (next.error) {
        if (action === 'connect' || action === 'loopback') await run('status');
        info(next.error, true);
        return;
      }
      render(next, action);
      if (action === 'loopback') tab('host');
      if (action === 'suggest') el('args').value = next.result;
      if (action === 'call') el('summarize').hidden = next.result.failed;
      if (action === 'summarize' || action === 'call' || action === 'hermes') {
        const out = el(action === 'call' ? 'output' : action === 'summarize' ? 'summary' : 'answer');
        out.hidden = false;
        out.textContent = action === 'call' ? next.result.text : next.result;
        out.scrollIntoView({ block: 'nearest' });
        if (next.result.failed) return info('Công cụ trả về lỗi.', true);
      }
      if (!passive) info(success);
    } catch {
      if (epoch === generation) info('Không thể giao tiếp với ứng dụng.', true);
    } finally {
      if (!passive && epoch === generation) controls.forEach(c => { c.disabled = false; });
    }
  }

  function clear() {
    generation++;
    state = null;
    clearTimeout(update);
    el('overlay').querySelectorAll('[data-mcp-page] button, [data-mcp-page] select').forEach(c => { c.disabled = false; });
    for (const id of ['endpoint', 'token', 'gateway-key', 'prompt', 'question']) el(id).value = '';
    el('gateway').value = 'http://127.0.0.1:8642/v1/chat/completions';
    el('answer').textContent = '';
    el('answer').hidden = true;
    render({ grants: [], log: [], host: { tools: [] } }, 'stop');
    tab('server');
  }

  el('profile').onchange = profileChanged;
  for (const key of scopes) el(key).onchange = () => {
    const grant = state?.grants.find(g => g.profileId === profileId());
    const dirty = grant && scopes.some(scope => grant[scope] !== el(scope).checked);
    el('shared').hidden = !grant || !!dirty;
    info(dirty ? 'Quyền cũ vẫn có hiệu lực đến khi bạn cập nhật hoặc thu hồi.' : '');
  };
  el('tool').onchange = toolChanged;
  el('grant').onclick = () => run('grant', {
    profileId: profileId(), ...Object.fromEntries(scopes.map(key => [key, el(key).checked])),
  }, 'Đã cấp quyền. Cấu hình cũ của profile này hết hiệu lực.');
  el('revoke').onclick = () => run('revoke', { profileId: profileId() }, 'Đã thu hồi khóa.');
  el('stop').onclick = () => { clear(); run('stop', {}, 'Đã đóng tất cả kết nối và xóa nhật ký.'); };
  el('yaml').onclick = () => run('copy', { profileId: profileId(), format: 'hermes' }, 'Đã sao chép YAML chứa khóa. Dán vào cấu hình Hermes.');
  el('json').onclick = () => run('copy', { profileId: profileId(), format: 'json' }, 'Đã sao chép JSON chứa khóa.');
  el('test').onclick = () => run('loopback', { profileId: profileId() }, 'Đã kết nối với 9Meta trên máy này.');
  el('connect').onclick = () => {
    run('connect', { url: el('endpoint').value.trim(), token: el('token').value.trim() }, 'Đã tải danh sách công cụ.');
    el('token').value = '';
  };
  el('disconnect').onclick = () => run('disconnect', {}, 'Đã ngắt kết nối.');
  el('suggest').onclick = () => run('suggest', { name: el('tool').value, question: el('question').value }, 'Kiểm tra lại JSON trước khi gọi.');
  el('summarize').onclick = () => run('summarize', {}, 'Đã tóm tắt bằng AI.');
  el('call').onclick = () => {
    el('summarize').hidden = el('summary').hidden = el('output').hidden = true;
    run('call', { name: el('tool').value, args: el('args').value }, 'Đã nhận kết quả.');
  };
  el('send').onclick = () => {
    el('answer').hidden = true;
    run('hermes', { url: el('gateway').value.trim(), token: el('gateway-key').value.trim(), question: el('prompt').value }, 'Đã nhận phản hồi từ Hermes.');
  };
  ipcRenderer.on('mcp-changed', () => {
    clearTimeout(update);
    if (el('overlay').style.display === 'flex') update = setTimeout(() => run('status'), 180);
  });
  ipcRenderer.on('mcp-reset', () => {
    clear();
    if (el('overlay').style.display === 'flex') closeOverlay('mcp-overlay');
  });
  return {
    open(workspace, profiles, active) {
      tab('server');
      el('overlay').querySelector('.panel-box').scrollTop = 0;
      el('workspace').textContent = workspace + ' · Chỉ trong phiên này';
      profileIds = profiles.map(p => p.id);
      el('profile').replaceChildren(...profiles.map(p => new Option(p.name + ' · ' + p.platform, p.id)));
      el('profile').value = active;
      run('open');
    },
  };
})();
