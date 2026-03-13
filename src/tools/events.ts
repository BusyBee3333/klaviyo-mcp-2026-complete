import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { getClient } from '../client.js';

export function registerEventTools(server: McpServer): void {
  // list_events
  server.tool(
    'list_events',
    'List Klaviyo events with pagination support',
    {
      page_cursor: z.string().optional().describe('Cursor for next page'),
      page_size: z.number().min(1).max(200).optional().default(50).describe('Results per page (max 200)'),
      sort: z.string().optional().describe('Sort field, e.g. "datetime" or "-datetime"'),
      filter: z.string().optional().describe('Filter expression, e.g. "greater-than(datetime,2024-01-01T00:00:00+00:00)"'),
      fields_event: z.string().optional().describe('Comma-separated event fields'),
      include: z.string().optional().describe('Related resources, e.g. "metric,profile"'),
    },
    { readOnlyHint: true },
    async (params) => {
      const client = getClient();
      const data = await client.get('events', {
        'page[cursor]': params.page_cursor,
        'page[size]': params.page_size,
        sort: params.sort,
        filter: params.filter,
        'fields[event]': params.fields_event,
        include: params.include,
      });
      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data as Record<string, unknown>,
      };
    }
  );

  // get_event
  server.tool(
    'get_event',
    'Get a single Klaviyo event by ID',
    {
      event_id: z.string().describe('The Klaviyo event ID'),
      fields_event: z.string().optional().describe('Comma-separated event fields'),
      include: z.string().optional().describe('Related resources, e.g. "metric,profile"'),
    },
    { readOnlyHint: true },
    async (params) => {
      const client = getClient();
      const data = await client.get(`events/${params.event_id}`, {
        'fields[event]': params.fields_event,
        include: params.include,
      });
      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data as Record<string, unknown>,
      };
    }
  );

  // create_event
  server.tool(
    'create_event',
    'Track a custom event in Klaviyo for a profile',
    {
      metric_name: z.string().describe('The name of the event/metric, e.g. "Placed Order"'),
      profile_email: z.string().email().optional().describe('Email of the profile triggering the event'),
      profile_id: z.string().optional().describe('Klaviyo profile ID (alternative to email)'),
      profile_phone_number: z.string().optional().describe('Phone number of the profile'),
      properties: z.record(z.unknown()).optional().describe('Custom event properties'),
      time: z.string().optional().describe('ISO 8601 datetime for the event, defaults to now'),
      value: z.number().optional().describe('Numeric value associated with the event (e.g. order total)'),
    },
    async (params) => {
      const client = getClient();
      const profileAttrs: Record<string, unknown> = {};
      if (params.profile_email) profileAttrs['email'] = params.profile_email;
      if (params.profile_id) profileAttrs['id'] = params.profile_id;
      if (params.profile_phone_number) profileAttrs['phone_number'] = params.profile_phone_number;

      const attributes: Record<string, unknown> = {
        metric: {
          data: {
            type: 'metric',
            attributes: { name: params.metric_name },
          },
        },
        profile: {
          data: {
            type: 'profile',
            attributes: profileAttrs,
          },
        },
      };
      if (params.properties) attributes['properties'] = params.properties;
      if (params.time) attributes['time'] = params.time;
      if (params.value !== undefined) attributes['value'] = params.value;

      const data = await client.post('events', {
        data: { type: 'event', attributes },
      });
      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data as Record<string, unknown>,
      };
    }
  );

  // get_metrics_timeline
  server.tool(
    'get_metrics_timeline',
    'Query events timeline across all metrics or for a specific metric',
    {
      metric_id: z.string().optional().describe('Filter by specific metric ID'),
      page_cursor: z.string().optional().describe('Cursor for next page'),
      page_size: z.number().min(1).max(200).optional().default(50).describe('Results per page'),
      sort: z.string().optional().describe('Sort order, e.g. "datetime" or "-datetime"'),
      filter: z.string().optional().describe('Filter expression for events'),
    },
    { readOnlyHint: true },
    async (params) => {
      const client = getClient();
      const queryParams: Record<string, string | number | boolean | undefined> = {
        'page[cursor]': params.page_cursor,
        'page[size]': params.page_size,
        sort: params.sort,
        filter: params.filter,
      };
      const path = params.metric_id
        ? `metrics/${params.metric_id}/metric-funnel-reports`
        : 'events';
      const data = await client.get(path, queryParams);
      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data as Record<string, unknown>,
      };
    }
  );
}
