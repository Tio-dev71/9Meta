const http = require('node:http');
const { randomBytes } = require('node:crypto');
const { once } = require('node:events');
const { StreamableHTTPServerTransport } = require('@modelcontextprotocol/sdk/server/streamableHttp.js');
const { createTools } = require('./tools');

class LocalServer {
  constructor(snapshot, audit) {
    this.snapshot = snapshot;
    this.audit = audit;
    this.grants = new Map();
    this.url = null;
  }

  read(grant) {
    const { workspaceId, data } = this.snapshot();
    const profile = data.profiles.find(p => p.id === grant.profileId);
    if (!profile || workspaceId !== grant.workspaceId || this.grants.get(grant.profileId) !== grant) {
      throw new Error('Quyền truy cập đã hết hạn.');
    }
    return { data, profile };
  }

  async grant({ profileId, crm, campaigns, replies }) {
    const { workspaceId, data } = this.snapshot();
    if (!data.profiles.some(p => p.id === profileId)) throw new Error('Profile không tồn tại.');
    if (!this.http) {
      const listener = http.createServer((req, res) => {
        this.handle(req, res).catch(() => {
          if (!res.headersSent) res.writeHead(400);
          res.end();
        });
      });
      listener.requestTimeout = 15000;
      listener.maxConnections = 32;
      this.http = listener;
      this.ready = once(listener, 'listening');
      listener.listen(0, '127.0.0.1');
    }
    const current = this.http;
    try {
      await this.ready;
    } catch (error) {
      if (current === this.http) this.stop();
      throw error;
    }
    if (current !== this.http || this.snapshot().workspaceId !== workspaceId) throw new Error('Phiên đã đóng.');
    this.url = 'http://127.0.0.1:' + current.address().port + '/mcp';
    this.grants.set(profileId, {
      workspaceId, profileId, crm: crm === true, campaigns: campaigns === true, replies: replies === true,
      token: randomBytes(32).toString('hex'),
    });
    this.audit('grant', profileId);
  }

  connection(id) {
    const grant = this.grants.get(id);
    if (!grant) throw new Error('Hãy cấp quyền cho profile trước.');
    this.read(grant);
    return { url: this.url, token: grant.token };
  }

  revoke(id) {
    if (this.grants.delete(id)) this.audit('revoke', id);
    if (!this.grants.size) this.stop();
  }

  stop() {
    this.grants.clear();
    this.http?.close();
    this.http?.closeAllConnections();
    this.http = null;
    this.url = null;
  }

  async handle(req, res) {
    if (req.url !== '/mcp') return res.writeHead(404).end();
    if (!this.url || req.headers.origin !== undefined || req.headers.host !== new URL(this.url).host) {
      return res.writeHead(403).end();
    }
    const grant = [...this.grants.values()].find(g => req.headers.authorization === 'Bearer ' + g.token);
    if (!grant) return res.writeHead(401).end();
    if (req.method !== 'POST') return res.writeHead(405, { Allow: 'POST' }).end();
    let bytes = 0;
    const chunks = [];
    for await (const chunk of req) {
      bytes += chunk.length;
      if (bytes > 65536) return res.writeHead(413).end();
      chunks.push(chunk);
    }
    const message = JSON.parse(Buffer.concat(chunks).toString());
    if (!message || Array.isArray(message)) return res.writeHead(400).end();
    this.read(grant);
    const server = createTools(grant, () => this.read(grant), this.audit);
    const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
    res.once('close', () => server.close().catch(() => {}));
    await server.connect(transport);
    await transport.handleRequest(req, res, message);
  }
}

module.exports = { LocalServer };
