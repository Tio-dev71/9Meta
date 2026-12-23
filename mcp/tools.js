const { McpServer } = require('@modelcontextprotocol/sdk/server/mcp.js');
const { z } = require('zod');
const { version } = require('../package.json');

const page = {
  offset: z.number().int().min(0).default(0),
  limit: z.number().int().min(1).max(50).default(20),
};
const str = (value, length = 180) => String(value ?? '').slice(0, length);
const items = value => Array.isArray(value) ? value : [];

function paginate(rows, { offset, limit }, project) {
  return {
    total: rows.length,
    nextOffset: offset + limit < rows.length ? offset + limit : null,
    items: rows.slice(offset, offset + limit).map(project),
  };
}

function report(campaign, profileId) {
  const accounts = campaign.mode === 'zalo_accounts';
  const logs = accounts
    ? items(campaign.accountLogs).filter(row => row.profileId === profileId)
    : items(campaign.logs);
  const auto = accounts || campaign.mode === 'auto';
  const successful = logs.filter(row => row.status === 'sent').length;
  return {
    id: str(campaign.id), name: str(campaign.name), mode: str(campaign.mode),
    status: str(campaign.status), createdAt: Number(campaign.createdAt) || null,
    sendCommands: auto ? successful : 0, assisted: auto ? 0 : successful,
    failed: logs.filter(row => row.status === 'failed').length,
  };
}

// A grant selects the profile on the server. No tool accepts a workspace or profile override.
function createTools(grant, read, audit) {
  const server = new McpServer({ name: '9meta-mcp-server', version });
  function register(name, description, schema, handler) {
    server.registerTool(name, {
      description, inputSchema: z.strictObject(schema),
      annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: false },
    }, async (args) => {
      const { data, profile } = read();
      const result = handler(data, profile, args);
      audit(name, grant.profileId);
      return { structuredContent: result, content: [{ type: 'text', text: JSON.stringify(result) }] };
    });
  }
  register('9meta_list_profiles', 'List the single profile authorized for this connection.', {},
    (_, p) => ({ items: [{ id: str(p.id), name: str(p.name), platform: str(p.platform || 'zalo') }] }));

  if (grant.crm) {
    const contacts = data => items(data.crmContacts).filter(c => c.profileId === grant.profileId);
    register('9meta_search_contacts', 'Search by customer name, tag or CRM status. Excludes phone and private notes.', {
      ...page, query: z.string().trim().max(120).default(''),
      status: z.enum(['new', 'hot', 'follow', 'bought', 'blacklist']).optional(),
    }, (data, _, args) => {
      const rows = contacts(data).filter(c => (!args.status || c.status === args.status) &&
        [c.name, ...items(c.tags)].join(' ').toLowerCase().includes(args.query.toLowerCase()));
      return paginate(rows, args, c => ({
        id: str(c.id), name: str(c.name), status: str(c.status),
        tags: items(c.tags).slice(0, 20).map(tag => str(tag, 80)),
      }));
    });
    register('9meta_get_crm_summary', 'Count customers by status for this profile.', {}, data => {
      const rows = contacts(data);
      const counts = {};
      for (const status of ['new', 'hot', 'follow', 'bought', 'blacklist']) {
        counts[status] = rows.filter(c => c.status === status).length;
      }
      return { total: rows.length, counts };
    });
  }
  if (grant.replies) {
    register('9meta_list_quick_replies', 'List shared reply templates for the authorized workspace.', page,
      (data, _, args) => paginate(items(data.quickReplies), args, r => ({ message: str(r.message, 2000) })));
  }
  if (grant.campaigns) {
    const campaigns = data => items(data.campaigns).filter(c => c.mode === 'zalo_accounts'
      ? items(c.profileIds).includes(grant.profileId) : c.profileId === grant.profileId);
    register('9meta_list_campaigns', 'Campaign summaries. Counts are commands, not confirmed deliveries.', page,
      (data, _, args) => paginate(campaigns(data), args, c => report(c, grant.profileId)));
    register('9meta_get_campaign_report', 'Get command, assisted and failed counts for a campaign. No delivery receipts.',
      { id: z.string().min(1).max(180) }, (data, _, args) => {
        const campaign = campaigns(data).find(c => String(c.id) === args.id);
        if (!campaign) throw new Error('Không tìm thấy chiến dịch trong phạm vi cho phép.');
        return report(campaign, grant.profileId);
      });
  }
  return server;
}

module.exports = { createTools };
