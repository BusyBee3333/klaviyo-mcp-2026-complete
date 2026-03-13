import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { getClient } from '../client.js';

const WEBHOOK_EVENTS = [
  'profile.created',
  'profile.updated',
  'profile.merged',
  'list.created',
  'list.updated',
  'list.deleted',
  'list.members.added',
  'list.members.removed',
  'segment.created',
  'segment.updated',
  'segment.deleted',
  'campaign.sent',
  'campaign.cancelled',
  'campaign.created',
  'flow.action.email.bounced',
  'flow.action.email.clicked',
  'flow.action.email.delivered',
  'flow.action.email.dropped',
  'flow.action.email.marked_as_spam',
  'flow.action.email.opened',
  'flow.action.email.unsubscribed',
] as const;

export function registerWebhookTools(server: McpServer): void {
  // list_webhooks
  server.tool(
    'list_webhooks',
    'List all Klaviyo webhooks',
    {
      fields_webhook: z.string().optional().describe('Comma-separated webhook fields to include'),
    },
    { readOnlyHint: true },
    async (params) => {
      const client = getClient();
      const data = await client.get('webhooks', {
        'fields[webhook]': params.fields_webhook,
      });
      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data as Record<string, unknown>,
      };
    }
  );

  // get_webhook
  server.tool(
    'get_webhook',
    'Get a single Klaviyo webhook by ID',
    {
      webhook_id: z.string().describe('The Klaviyo webhook ID'),
      fields_webhook: z.string().optional().describe('Comma-separated webhook fields'),
    },
    { readOnlyHint: true },
    async (params) => {
      const client = getClient();
      const data = await client.get(`webhooks/${params.webhook_id}`, {
        'fields[webhook]': params.fields_webhook,
      });
      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data as Record<string, unknown>,
      };
    }
  );

  // create_webhook
  server.tool(
    'create_webhook',
    'Create a new Klaviyo webhook to receive real-time event notifications',
    {
      name: z.string().describe('Webhook name'),
      endpoint_url: z.string().url().describe('HTTPS URL to receive webhook events'),
      event_types: z.array(z.string()).min(1).describe('Array of event types to subscribe to, e.g. ["profile.created", "campaign.sent"]'),
      enabled: z.boolean().optional().default(true).describe('Whether the webhook is enabled'),
    },
    async (params) => {
      const client = getClient();
      const data = await client.post('webhooks', {
        data: {
          type: 'webhook',
          attributes: {
            name: params.name,
            endpoint_url: params.endpoint_url,
            event_types: params.event_types,
            enabled: params.enabled,
          },
        },
      });
      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data as Record<string, unknown>,
      };
    }
  );

  // update_webhook
  server.tool(
    'update_webhook',
    'Update an existing Klaviyo webhook',
    {
      webhook_id: z.string().describe('The Klaviyo webhook ID to update'),
      name: z.string().optional().describe('New webhook name'),
      endpoint_url: z.string().url().optional().describe('New endpoint URL'),
      event_types: z.array(z.string()).optional().describe('Updated event types to subscribe to'),
      enabled: z.boolean().optional().describe('Whether the webhook should be enabled'),
    },
    async (params) => {
      const client = getClient();
      const attributes: Record<string, unknown> = {};
      if (params.name) attributes['name'] = params.name;
      if (params.endpoint_url) attributes['endpoint_url'] = params.endpoint_url;
      if (params.event_types) attributes['event_types'] = params.event_types;
      if (params.enabled !== undefined) attributes['enabled'] = params.enabled;

      const data = await client.patch(`webhooks/${params.webhook_id}`, {
        data: {
          type: 'webhook',
          id: params.webhook_id,
          attributes,
        },
      });
      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data as Record<string, unknown>,
      };
    }
  );

  // delete_webhook
  server.tool(
    'delete_webhook',
    'Delete a Klaviyo webhook by ID',
    {
      webhook_id: z.string().describe('The Klaviyo webhook ID to delete'),
    },
    async (params) => {
      const client = getClient();
      await client.delete(`webhooks/${params.webhook_id}`);
      return {
        content: [{ type: 'text', text: `Webhook ${params.webhook_id} deleted successfully.` }],
        structuredContent: { success: true, webhook_id: params.webhook_id },
      };
    }
  );
}
