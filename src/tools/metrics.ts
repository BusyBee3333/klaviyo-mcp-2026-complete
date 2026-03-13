import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { getClient } from '../client.js';

export function registerMetricTools(server: McpServer): void {
  // list_metrics
  server.tool(
    'list_metrics',
    'List all Klaviyo metrics (event types) with pagination support',
    {
      page_cursor: z.string().optional().describe('Cursor for next page'),
      page_size: z.number().min(1).max(200).optional().default(50).describe('Results per page'),
      filter: z.string().optional().describe('Filter expression'),
      fields_metric: z.string().optional().describe('Comma-separated metric fields'),
    },
    { readOnlyHint: true },
    async (params) => {
      const client = getClient();
      const data = await client.get('metrics', {
        'page[cursor]': params.page_cursor,
        'page[size]': params.page_size,
        filter: params.filter,
        'fields[metric]': params.fields_metric,
      });
      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data as Record<string, unknown>,
      };
    }
  );

  // get_metric
  server.tool(
    'get_metric',
    'Get a single Klaviyo metric by ID',
    {
      metric_id: z.string().describe('The Klaviyo metric ID'),
      fields_metric: z.string().optional().describe('Comma-separated metric fields'),
    },
    { readOnlyHint: true },
    async (params) => {
      const client = getClient();
      const data = await client.get(`metrics/${params.metric_id}`, {
        'fields[metric]': params.fields_metric,
      });
      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data as Record<string, unknown>,
      };
    }
  );

  // query_metric_aggregates
  server.tool(
    'query_metric_aggregates',
    'Query aggregated metric data for analytics and reporting',
    {
      metric_id: z.string().describe('The Klaviyo metric ID to aggregate'),
      measurement: z.array(z.enum(['count', 'sum_value', 'unique', 'average_value'])).describe('Measurements to compute'),
      interval: z.enum(['day', 'week', 'month', 'year']).optional().default('day').describe('Time interval for grouping'),
      start_datetime: z.string().describe('Start of date range, ISO 8601 format, e.g. "2024-01-01T00:00:00+00:00"'),
      end_datetime: z.string().describe('End of date range, ISO 8601 format, e.g. "2024-12-31T23:59:59+00:00"'),
      timezone: z.string().optional().default('UTC').describe('Timezone for date grouping, e.g. "America/New_York"'),
      filter: z.string().optional().describe('Filter expression for events'),
      by: z.array(z.string()).optional().describe('Dimensions to group by, e.g. ["$attributed_channel"]'),
      sort: z.string().optional().describe('Sort field for results'),
      page_cursor: z.string().optional().describe('Cursor for next page'),
      page_size: z.number().min(1).max(500).optional().default(500).describe('Results per page'),
    },
    { readOnlyHint: true },
    async (params) => {
      const client = getClient();
      const body: Record<string, unknown> = {
        data: {
          type: 'metric-aggregate',
          attributes: {
            metric_id: params.metric_id,
            measurements: params.measurement,
            interval: params.interval,
            filter: params.filter ? [params.filter] : [],
            timezone: params.timezone,
            by: params.by ?? [],
            sort: params.sort,
            page_size: params.page_size,
            page_cursor: params.page_cursor,
            timeframe: {
              start: params.start_datetime,
              end: params.end_datetime,
            },
          },
        },
      };
      const data = await client.post('metric-aggregates', body);
      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data as Record<string, unknown>,
      };
    }
  );
}
