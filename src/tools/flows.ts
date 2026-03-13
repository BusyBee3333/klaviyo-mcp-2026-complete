import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { getClient } from '../client.js';

export function registerFlowTools(server: McpServer): void {
  // list_flows
  server.tool(
    'list_flows',
    'List all Klaviyo flows (automations) with pagination support',
    {
      page_cursor: z.string().optional().describe('Cursor for next page'),
      page_size: z.number().min(1).max(50).optional().default(20).describe('Results per page'),
      sort: z.string().optional().describe('Sort field, e.g. "name" or "-created"'),
      filter: z.string().optional().describe('Filter expression, e.g. "equals(status,\'live\')"'),
      fields_flow: z.string().optional().describe('Comma-separated flow fields'),
      include: z.string().optional().describe('Related resources to include'),
    },
    { readOnlyHint: true },
    async (params) => {
      const client = getClient();
      const data = await client.get('flows', {
        'page[cursor]': params.page_cursor,
        'page[size]': params.page_size,
        sort: params.sort,
        filter: params.filter,
        'fields[flow]': params.fields_flow,
        include: params.include,
      });
      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data as Record<string, unknown>,
      };
    }
  );

  // get_flow
  server.tool(
    'get_flow',
    'Get a single Klaviyo flow by ID',
    {
      flow_id: z.string().describe('The Klaviyo flow ID'),
      fields_flow: z.string().optional().describe('Comma-separated flow fields'),
      include: z.string().optional().describe('Related resources to include, e.g. "flow-actions"'),
    },
    { readOnlyHint: true },
    async (params) => {
      const client = getClient();
      const data = await client.get(`flows/${params.flow_id}`, {
        'fields[flow]': params.fields_flow,
        include: params.include,
      });
      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data as Record<string, unknown>,
      };
    }
  );

  // update_flow_status
  server.tool(
    'update_flow_status',
    'Update the status of a Klaviyo flow (live, draft, or manual)',
    {
      flow_id: z.string().describe('The Klaviyo flow ID to update'),
      status: z.enum(['live', 'draft', 'manual']).describe('New status for the flow'),
    },
    async (params) => {
      const client = getClient();
      const data = await client.patch(`flows/${params.flow_id}`, {
        data: {
          type: 'flow',
          id: params.flow_id,
          attributes: { status: params.status },
        },
      });
      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data as Record<string, unknown>,
      };
    }
  );

  // get_flow_actions
  server.tool(
    'get_flow_actions',
    'Get all actions (email/SMS steps) in a Klaviyo flow',
    {
      flow_id: z.string().describe('The Klaviyo flow ID'),
      page_cursor: z.string().optional().describe('Cursor for next page'),
      page_size: z.number().min(1).max(50).optional().default(20).describe('Results per page'),
      sort: z.string().optional().describe('Sort field'),
      filter: z.string().optional().describe('Filter expression'),
      fields_flow_action: z.string().optional().describe('Comma-separated flow action fields'),
    },
    { readOnlyHint: true },
    async (params) => {
      const client = getClient();
      const data = await client.get(`flows/${params.flow_id}/flow-actions`, {
        'page[cursor]': params.page_cursor,
        'page[size]': params.page_size,
        sort: params.sort,
        filter: params.filter,
        'fields[flow-action]': params.fields_flow_action,
      });
      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data as Record<string, unknown>,
      };
    }
  );

  // list_flow_messages
  server.tool(
    'list_flow_messages',
    'Get all messages (email/SMS content) for a specific flow action',
    {
      flow_action_id: z.string().describe('The Klaviyo flow action ID'),
      page_cursor: z.string().optional().describe('Cursor for next page'),
      page_size: z.number().min(1).max(50).optional().default(20).describe('Results per page'),
      sort: z.string().optional().describe('Sort field'),
      filter: z.string().optional().describe('Filter expression'),
      fields_flow_message: z.string().optional().describe('Comma-separated flow message fields'),
    },
    { readOnlyHint: true },
    async (params) => {
      const client = getClient();
      const data = await client.get(`flow-actions/${params.flow_action_id}/flow-messages`, {
        'page[cursor]': params.page_cursor,
        'page[size]': params.page_size,
        sort: params.sort,
        filter: params.filter,
        'fields[flow-message]': params.fields_flow_message,
      });
      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data as Record<string, unknown>,
      };
    }
  );
}
