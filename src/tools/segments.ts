import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { getClient } from '../client.js';

export function registerSegmentTools(server: McpServer): void {
  // list_segments
  server.tool(
    'list_segments',
    'List all Klaviyo segments with pagination support',
    {
      page_cursor: z.string().optional().describe('Cursor for next page'),
      page_size: z.number().min(1).max(100).optional().default(20).describe('Results per page'),
      sort: z.string().optional().describe('Sort field, e.g. "name" or "-created"'),
      filter: z.string().optional().describe('Filter expression'),
      fields_segment: z.string().optional().describe('Comma-separated segment fields to include'),
    },
    { readOnlyHint: true },
    async (params) => {
      const client = getClient();
      const data = await client.get('segments', {
        'page[cursor]': params.page_cursor,
        'page[size]': params.page_size,
        sort: params.sort,
        filter: params.filter,
        'fields[segment]': params.fields_segment,
      });
      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data as Record<string, unknown>,
      };
    }
  );

  // get_segment
  server.tool(
    'get_segment',
    'Get a single Klaviyo segment by ID',
    {
      segment_id: z.string().describe('The Klaviyo segment ID'),
      fields_segment: z.string().optional().describe('Comma-separated segment fields to include'),
      include: z.string().optional().describe('Related resources to include'),
    },
    { readOnlyHint: true },
    async (params) => {
      const client = getClient();
      const data = await client.get(`segments/${params.segment_id}`, {
        'fields[segment]': params.fields_segment,
        include: params.include,
      });
      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data as Record<string, unknown>,
      };
    }
  );

  // create_segment
  server.tool(
    'create_segment',
    'Create a new segment in Klaviyo with a definition',
    {
      name: z.string().describe('The name for the new segment'),
      definition: z.object({
        condition_groups: z.array(z.object({
          conditions: z.array(z.record(z.unknown())).describe('Array of conditions in the group'),
        })).describe('Array of condition groups (ANDed together)'),
      }).describe('Segment definition with condition groups'),
    },
    async (params) => {
      const client = getClient();
      const data = await client.post('segments', {
        data: {
          type: 'segment',
          attributes: {
            name: params.name,
            definition: params.definition,
          },
        },
      });
      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data as Record<string, unknown>,
      };
    }
  );

  // get_segment_profiles
  server.tool(
    'get_segment_profiles',
    'Get all profiles in a Klaviyo segment',
    {
      segment_id: z.string().describe('The Klaviyo segment ID'),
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
      const data = await client.get(`segments/${params.segment_id}/profiles`, {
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
}
