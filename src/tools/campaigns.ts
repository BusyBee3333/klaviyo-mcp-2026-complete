import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { getClient } from '../client.js';

export function registerCampaignTools(server: McpServer): void {
  // list_campaigns
  server.tool(
    'list_campaigns',
    'List all Klaviyo campaigns with pagination support',
    {
      page_cursor: z.string().optional().describe('Cursor for next page'),
      page_size: z.number().min(1).max(50).optional().default(20).describe('Results per page (max 50)'),
      sort: z.string().optional().describe('Sort field, e.g. "name" or "-created_at"'),
      filter: z.string().optional().describe('Filter expression, e.g. "equals(status,\'draft\')"'),
      fields_campaign: z.string().optional().describe('Comma-separated campaign fields'),
      include: z.string().optional().describe('Related resources to include'),
    },
    { readOnlyHint: true },
    async (params) => {
      const client = getClient();
      const data = await client.get('campaigns', {
        'page[cursor]': params.page_cursor,
        'page[size]': params.page_size,
        sort: params.sort,
        filter: params.filter ?? 'equals(messages.channel,\'email\')',
        'fields[campaign]': params.fields_campaign,
        include: params.include,
      });
      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data as Record<string, unknown>,
      };
    }
  );

  // get_campaign
  server.tool(
    'get_campaign',
    'Get a single Klaviyo campaign by ID',
    {
      campaign_id: z.string().describe('The Klaviyo campaign ID'),
      fields_campaign: z.string().optional().describe('Comma-separated campaign fields'),
      include: z.string().optional().describe('Related resources to include'),
    },
    { readOnlyHint: true },
    async (params) => {
      const client = getClient();
      const data = await client.get(`campaigns/${params.campaign_id}`, {
        'fields[campaign]': params.fields_campaign,
        include: params.include,
      });
      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data as Record<string, unknown>,
      };
    }
  );

  // create_campaign
  server.tool(
    'create_campaign',
    'Create a new email or SMS campaign in Klaviyo',
    {
      name: z.string().describe('Campaign name'),
      channel: z.enum(['email', 'sms']).optional().default('email').describe('Campaign channel'),
      audiences_included: z.array(z.string()).optional().describe('Array of list/segment IDs to include'),
      audiences_excluded: z.array(z.string()).optional().describe('Array of list/segment IDs to exclude'),
      use_smart_sending: z.boolean().optional().default(true).describe('Whether to use smart sending'),
      is_add_utm: z.boolean().optional().default(true).describe('Whether to add UTM parameters'),
    },
    async (params) => {
      const client = getClient();
      const attributes: Record<string, unknown> = {
        name: params.name,
        send_options: {
          use_smart_sending: params.use_smart_sending,
        },
        tracking_options: {
          is_add_utm: params.is_add_utm,
        },
      };
      if (params.audiences_included || params.audiences_excluded) {
        attributes['audiences'] = {
          included: params.audiences_included ?? [],
          excluded: params.audiences_excluded ?? [],
        };
      }
      const data = await client.post('campaigns', {
        data: {
          type: 'campaign',
          attributes,
        },
      });
      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data as Record<string, unknown>,
      };
    }
  );

  // update_campaign
  server.tool(
    'update_campaign',
    'Update an existing Klaviyo campaign',
    {
      campaign_id: z.string().describe('The Klaviyo campaign ID to update'),
      name: z.string().optional().describe('New campaign name'),
      audiences_included: z.array(z.string()).optional().describe('Updated included audiences'),
      audiences_excluded: z.array(z.string()).optional().describe('Updated excluded audiences'),
      use_smart_sending: z.boolean().optional().describe('Whether to use smart sending'),
      is_add_utm: z.boolean().optional().describe('Whether to add UTM parameters'),
    },
    async (params) => {
      const client = getClient();
      const attributes: Record<string, unknown> = {};
      if (params.name) attributes['name'] = params.name;
      if (params.audiences_included !== undefined || params.audiences_excluded !== undefined) {
        attributes['audiences'] = {
          included: params.audiences_included ?? [],
          excluded: params.audiences_excluded ?? [],
        };
      }
      if (params.use_smart_sending !== undefined) {
        attributes['send_options'] = { use_smart_sending: params.use_smart_sending };
      }
      if (params.is_add_utm !== undefined) {
        attributes['tracking_options'] = { is_add_utm: params.is_add_utm };
      }
      const data = await client.patch(`campaigns/${params.campaign_id}`, {
        data: {
          type: 'campaign',
          id: params.campaign_id,
          attributes,
        },
      });
      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data as Record<string, unknown>,
      };
    }
  );

  // delete_campaign
  server.tool(
    'delete_campaign',
    'Delete a Klaviyo campaign by ID',
    {
      campaign_id: z.string().describe('The Klaviyo campaign ID to delete'),
    },
    async (params) => {
      const client = getClient();
      await client.delete(`campaigns/${params.campaign_id}`);
      return {
        content: [{ type: 'text', text: `Campaign ${params.campaign_id} deleted successfully.` }],
        structuredContent: { success: true, campaign_id: params.campaign_id },
      };
    }
  );

  // send_campaign
  server.tool(
    'send_campaign',
    'Send a Klaviyo campaign immediately',
    {
      campaign_id: z.string().describe('The Klaviyo campaign ID to send'),
    },
    async (params) => {
      const client = getClient();
      const data = await client.post('campaign-send-jobs', {
        data: {
          type: 'campaign-send-job',
          attributes: {},
          relationships: {
            campaign: {
              data: { type: 'campaign', id: params.campaign_id },
            },
          },
        },
      });
      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data as Record<string, unknown>,
      };
    }
  );

  // schedule_campaign
  server.tool(
    'schedule_campaign',
    'Schedule a Klaviyo campaign to send at a specific datetime',
    {
      campaign_id: z.string().describe('The Klaviyo campaign ID to schedule'),
      send_time: z.string().describe('ISO 8601 datetime for when to send, e.g. "2024-12-01T10:00:00+00:00"'),
    },
    async (params) => {
      const client = getClient();
      const data = await client.patch(`campaigns/${params.campaign_id}`, {
        data: {
          type: 'campaign',
          id: params.campaign_id,
          attributes: {
            send_strategy: {
              method: 'static',
              options_static: {
                datetime: params.send_time,
                send_past_recipients_immediately: false,
              },
            },
          },
        },
      });
      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data as Record<string, unknown>,
      };
    }
  );

  // clone_campaign
  server.tool(
    'clone_campaign',
    'Clone an existing Klaviyo campaign',
    {
      campaign_id: z.string().describe('The Klaviyo campaign ID to clone'),
      new_name: z.string().describe('Name for the cloned campaign'),
    },
    async (params) => {
      const client = getClient();
      const data = await client.post('campaign-clone-jobs', {
        data: {
          type: 'campaign-clone-job',
          attributes: { new_name: params.new_name },
          relationships: {
            campaign: {
              data: { type: 'campaign', id: params.campaign_id },
            },
          },
        },
      });
      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data as Record<string, unknown>,
      };
    }
  );

  // get_campaign_recipient_estimation
  server.tool(
    'get_campaign_recipient_estimation',
    'Get the estimated number of recipients for a Klaviyo campaign',
    {
      campaign_id: z.string().describe('The Klaviyo campaign ID'),
    },
    { readOnlyHint: true },
    async (params) => {
      const client = getClient();
      const data = await client.get(`campaign-recipient-estimations/${params.campaign_id}`);
      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data as Record<string, unknown>,
      };
    }
  );
}
