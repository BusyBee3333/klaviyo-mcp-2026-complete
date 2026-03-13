import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { getClient } from '../client.js';

export function registerListTools(server: McpServer): void {
  // list_lists
  server.tool(
    'list_lists',
    'List all Klaviyo lists with pagination support',
    {
      page_cursor: z.string().optional().describe('Cursor for next page'),
      page_size: z.number().min(1).max(100).optional().default(20).describe('Results per page'),
      sort: z.string().optional().describe('Sort field, e.g. "name" or "-created"'),
      filter: z.string().optional().describe('Filter expression'),
      fields_list: z.string().optional().describe('Comma-separated list fields to include'),
    },
    { readOnlyHint: true },
    async (params) => {
      const client = getClient();
      const data = await client.get('lists', {
        'page[cursor]': params.page_cursor,
        'page[size]': params.page_size,
        sort: params.sort,
        filter: params.filter,
        'fields[list]': params.fields_list,
      });
      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data as Record<string, unknown>,
      };
    }
  );

  // get_list
  server.tool(
    'get_list',
    'Get a single Klaviyo list by ID',
    {
      list_id: z.string().describe('The Klaviyo list ID'),
      fields_list: z.string().optional().describe('Comma-separated list fields to include'),
      include: z.string().optional().describe('Related resources to include'),
    },
    { readOnlyHint: true },
    async (params) => {
      const client = getClient();
      const data = await client.get(`lists/${params.list_id}`, {
        'fields[list]': params.fields_list,
        include: params.include,
      });
      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data as Record<string, unknown>,
      };
    }
  );

  // create_list
  server.tool(
    'create_list',
    'Create a new list in Klaviyo',
    {
      name: z.string().describe('The name for the new list'),
    },
    async (params) => {
      const client = getClient();
      const data = await client.post('lists', {
        data: {
          type: 'list',
          attributes: { name: params.name },
        },
      });
      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data as Record<string, unknown>,
      };
    }
  );

  // update_list
  server.tool(
    'update_list',
    'Update an existing Klaviyo list',
    {
      list_id: z.string().describe('The Klaviyo list ID to update'),
      name: z.string().describe('The new name for the list'),
    },
    async (params) => {
      const client = getClient();
      const data = await client.patch(`lists/${params.list_id}`, {
        data: {
          type: 'list',
          id: params.list_id,
          attributes: { name: params.name },
        },
      });
      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data as Record<string, unknown>,
      };
    }
  );

  // delete_list
  server.tool(
    'delete_list',
    'Delete a Klaviyo list by ID',
    {
      list_id: z.string().describe('The Klaviyo list ID to delete'),
    },
    async (params) => {
      const client = getClient();
      await client.delete(`lists/${params.list_id}`);
      return {
        content: [{ type: 'text', text: `List ${params.list_id} deleted successfully.` }],
        structuredContent: { success: true, list_id: params.list_id },
      };
    }
  );

  // get_list_profiles
  server.tool(
    'get_list_profiles',
    'Get all profiles in a Klaviyo list',
    {
      list_id: z.string().describe('The Klaviyo list ID'),
      page_cursor: z.string().optional().describe('Cursor for next page'),
      page_size: z.number().min(1).max(100).optional().default(20).describe('Results per page'),
      sort: z.string().optional().describe('Sort field'),
      filter: z.string().optional().describe('Filter expression'),
      fields_profile: z.string().optional().describe('Comma-separated profile fields'),
      additional_fields_profile: z.string().optional().describe('Additional profile fields'),
    },
    { readOnlyHint: true },
    async (params) => {
      const client = getClient();
      const data = await client.get(`lists/${params.list_id}/profiles`, {
        'page[cursor]': params.page_cursor,
        'page[size]': params.page_size,
        sort: params.sort,
        filter: params.filter,
        'fields[profile]': params.fields_profile,
        'additional-fields[profile]': params.additional_fields_profile,
      });
      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data as Record<string, unknown>,
      };
    }
  );

  // add_profiles_to_list
  server.tool(
    'add_profiles_to_list',
    'Add one or more profiles to a Klaviyo list',
    {
      list_id: z.string().describe('The Klaviyo list ID'),
      profile_ids: z.array(z.string()).min(1).describe('Array of profile IDs to add'),
    },
    async (params) => {
      const client = getClient();
      const data = await client.post(`lists/${params.list_id}/relationships/profiles`, {
        data: params.profile_ids.map((id) => ({ type: 'profile', id })),
      });
      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: { success: true, list_id: params.list_id, added: params.profile_ids },
      };
    }
  );

  // remove_profiles_from_list
  server.tool(
    'remove_profiles_from_list',
    'Remove one or more profiles from a Klaviyo list',
    {
      list_id: z.string().describe('The Klaviyo list ID'),
      profile_ids: z.array(z.string()).min(1).describe('Array of profile IDs to remove'),
    },
    async (params) => {
      const client = getClient();
      // DELETE with body — we'll use the post method with a DELETE override via client internals
      const url = `lists/${params.list_id}/relationships/profiles`;
      // Use fetch directly for DELETE with body
      const apiKey = process.env['KLAVIYO_API_KEY'] ?? '';
      const res = await fetch(`https://a.klaviyo.com/api/${url}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Klaviyo-API-Key ${apiKey}`,
          'revision': '2024-10-15',
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          data: params.profile_ids.map((id) => ({ type: 'profile', id })),
        }),
      });
      if (!res.ok && res.status !== 204) {
        const text = await res.text();
        throw new Error(`Klaviyo API Error ${res.status}: ${text}`);
      }
      return {
        content: [{ type: 'text', text: `Removed ${params.profile_ids.length} profile(s) from list ${params.list_id}.` }],
        structuredContent: { success: true, list_id: params.list_id, removed: params.profile_ids },
      };
    }
  );
}
