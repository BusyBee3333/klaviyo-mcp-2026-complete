import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { getClient } from '../client.js';

export function registerTemplateTools(server: McpServer): void {
  // list_templates
  server.tool(
    'list_templates',
    'List all Klaviyo email templates with pagination support',
    {
      page_cursor: z.string().optional().describe('Cursor for next page'),
      page_size: z.number().min(1).max(100).optional().default(20).describe('Results per page'),
      sort: z.string().optional().describe('Sort field, e.g. "name" or "-updated"'),
      filter: z.string().optional().describe('Filter expression'),
      fields_template: z.string().optional().describe('Comma-separated template fields'),
    },
    { readOnlyHint: true },
    async (params) => {
      const client = getClient();
      const data = await client.get('templates', {
        'page[cursor]': params.page_cursor,
        'page[size]': params.page_size,
        sort: params.sort,
        filter: params.filter,
        'fields[template]': params.fields_template,
      });
      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data as Record<string, unknown>,
      };
    }
  );

  // get_template
  server.tool(
    'get_template',
    'Get a single Klaviyo email template by ID',
    {
      template_id: z.string().describe('The Klaviyo template ID'),
      fields_template: z.string().optional().describe('Comma-separated template fields'),
    },
    { readOnlyHint: true },
    async (params) => {
      const client = getClient();
      const data = await client.get(`templates/${params.template_id}`, {
        'fields[template]': params.fields_template,
      });
      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data as Record<string, unknown>,
      };
    }
  );

  // create_template
  server.tool(
    'create_template',
    'Create a new email template in Klaviyo',
    {
      name: z.string().describe('Template name'),
      html: z.string().describe('HTML content of the template'),
      text: z.string().optional().describe('Plain text version of the template'),
      editor_type: z.enum(['CODE', 'DRAG_AND_DROP']).optional().default('CODE').describe('Editor type for the template'),
    },
    async (params) => {
      const client = getClient();
      const data = await client.post('templates', {
        data: {
          type: 'template',
          attributes: {
            name: params.name,
            html: params.html,
            text: params.text,
            editor_type: params.editor_type,
          },
        },
      });
      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data as Record<string, unknown>,
      };
    }
  );

  // update_template
  server.tool(
    'update_template',
    'Update an existing Klaviyo email template',
    {
      template_id: z.string().describe('The Klaviyo template ID to update'),
      name: z.string().optional().describe('New template name'),
      html: z.string().optional().describe('Updated HTML content'),
      text: z.string().optional().describe('Updated plain text content'),
    },
    async (params) => {
      const client = getClient();
      const attributes: Record<string, unknown> = {};
      if (params.name) attributes['name'] = params.name;
      if (params.html) attributes['html'] = params.html;
      if (params.text) attributes['text'] = params.text;

      const data = await client.patch(`templates/${params.template_id}`, {
        data: {
          type: 'template',
          id: params.template_id,
          attributes,
        },
      });
      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data as Record<string, unknown>,
      };
    }
  );

  // delete_template
  server.tool(
    'delete_template',
    'Delete a Klaviyo email template by ID',
    {
      template_id: z.string().describe('The Klaviyo template ID to delete'),
    },
    async (params) => {
      const client = getClient();
      await client.delete(`templates/${params.template_id}`);
      return {
        content: [{ type: 'text', text: `Template ${params.template_id} deleted successfully.` }],
        structuredContent: { success: true, template_id: params.template_id },
      };
    }
  );

  // clone_template
  server.tool(
    'clone_template',
    'Clone an existing Klaviyo email template',
    {
      template_id: z.string().describe('The Klaviyo template ID to clone'),
      new_name: z.string().describe('Name for the cloned template'),
    },
    async (params) => {
      const client = getClient();
      const data = await client.post('template-clone-jobs', {
        data: {
          type: 'template-clone-job',
          attributes: { name: params.new_name },
          relationships: {
            template: {
              data: { type: 'template', id: params.template_id },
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
