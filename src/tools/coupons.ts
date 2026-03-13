import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { getClient } from '../client.js';

export function registerCouponTools(server: McpServer): void {
  // list_coupons
  server.tool(
    'list_coupons',
    'List all Klaviyo coupon pools with pagination support',
    {
      page_cursor: z.string().optional().describe('Cursor for next page'),
      page_size: z.number().min(1).max(100).optional().default(20).describe('Results per page'),
      fields_coupon: z.string().optional().describe('Comma-separated coupon fields'),
    },
    { readOnlyHint: true },
    async (params) => {
      const client = getClient();
      const data = await client.get('coupons', {
        'page[cursor]': params.page_cursor,
        'page[size]': params.page_size,
        'fields[coupon]': params.fields_coupon,
      });
      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data as Record<string, unknown>,
      };
    }
  );

  // get_coupon
  server.tool(
    'get_coupon',
    'Get a single Klaviyo coupon by ID',
    {
      coupon_id: z.string().describe('The Klaviyo coupon ID'),
      fields_coupon: z.string().optional().describe('Comma-separated coupon fields'),
    },
    { readOnlyHint: true },
    async (params) => {
      const client = getClient();
      const data = await client.get(`coupons/${params.coupon_id}`, {
        'fields[coupon]': params.fields_coupon,
      });
      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data as Record<string, unknown>,
      };
    }
  );

  // create_coupon
  server.tool(
    'create_coupon',
    'Create a new coupon pool in Klaviyo',
    {
      external_id: z.string().describe('External identifier for the coupon pool (e.g. from your e-commerce platform)'),
      description: z.string().optional().describe('Description of the coupon pool'),
    },
    async (params) => {
      const client = getClient();
      const attributes: Record<string, unknown> = {
        external_id: params.external_id,
      };
      if (params.description) attributes['description'] = params.description;

      const data = await client.post('coupons', {
        data: {
          type: 'coupon',
          attributes,
        },
      });
      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data as Record<string, unknown>,
      };
    }
  );

  // list_coupon_codes
  server.tool(
    'list_coupon_codes',
    'List coupon codes for a specific Klaviyo coupon pool',
    {
      coupon_id: z.string().describe('The Klaviyo coupon ID'),
      page_cursor: z.string().optional().describe('Cursor for next page'),
      page_size: z.number().min(1).max(100).optional().default(20).describe('Results per page'),
      filter: z.string().optional().describe('Filter expression, e.g. "equals(status,\'unassigned\')"'),
      fields_coupon_code: z.string().optional().describe('Comma-separated coupon code fields'),
    },
    { readOnlyHint: true },
    async (params) => {
      const client = getClient();
      const data = await client.get('coupon-codes', {
        'page[cursor]': params.page_cursor,
        'page[size]': params.page_size,
        filter: `equals(coupon.id,"${params.coupon_id}")${params.filter ? `,${params.filter}` : ''}`,
        'fields[coupon-code]': params.fields_coupon_code,
      });
      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data as Record<string, unknown>,
      };
    }
  );

  // create_coupon_codes
  server.tool(
    'create_coupon_codes',
    'Upload coupon codes to a Klaviyo coupon pool',
    {
      coupon_id: z.string().describe('The Klaviyo coupon pool ID to add codes to'),
      codes: z.array(z.string()).min(1).max(1000).describe('Array of coupon code strings to upload (max 1000)'),
    },
    async (params) => {
      const client = getClient();
      const data = await client.post('coupon-code-bulk-create-jobs', {
        data: {
          type: 'coupon-code-bulk-create-job',
          attributes: {
            coupon_codes: {
              data: params.codes.map((code) => ({
                type: 'coupon-code',
                attributes: { unique_code: code },
              })),
            },
          },
          relationships: {
            coupon: {
              data: { type: 'coupon', id: params.coupon_id },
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
}
