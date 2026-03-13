import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { registerProfileTools } from './profiles.js';
import { registerListTools } from './lists.js';
import { registerSegmentTools } from './segments.js';
import { registerCampaignTools } from './campaigns.js';
import { registerFlowTools } from './flows.js';
import { registerEventTools } from './events.js';
import { registerMetricTools } from './metrics.js';
import { registerTemplateTools } from './templates.js';
import { registerCouponTools } from './coupons.js';
import { registerWebhookTools } from './webhooks.js';

export function registerAllTools(server: McpServer): void {
  registerProfileTools(server);    // 10 tools
  registerListTools(server);       // 8 tools
  registerSegmentTools(server);    // 4 tools
  registerCampaignTools(server);   // 9 tools
  registerFlowTools(server);       // 5 tools
  registerEventTools(server);      // 4 tools
  registerMetricTools(server);     // 3 tools
  registerTemplateTools(server);   // 6 tools
  registerCouponTools(server);     // 5 tools
  registerWebhookTools(server);    // 5 tools
  // Total: 59 tools
}
