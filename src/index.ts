#!/usr/bin/env node
/**
 * Klaviyo MCP Server
 * 
 * Production-quality MCP server for the Klaviyo API.
 * Provides 59 tools for e-commerce marketing automation.
 * 
 * API Version: 2024-10-15
 * Docs: https://developers.klaviyo.com/en/reference/api-overview
 */

import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { registerAllTools } from './tools/index.js';

async function main(): Promise<void> {
  // Validate required environment variables
  if (!process.env['KLAVIYO_API_KEY']) {
    console.error('Error: KLAVIYO_API_KEY environment variable is required');
    console.error('Get your API key at: https://www.klaviyo.com/settings/account/api-keys');
    process.exit(1);
  }

  const server = new McpServer({
    name: 'mcp-server-klaviyo',
    version: '1.0.0',
  });

  // Register all 59 tools across 10 categories
  registerAllTools(server);

  // Connect via stdio transport (standard for MCP)
  const transport = new StdioServerTransport();
  await server.connect(transport);

  // Log to stderr (not stdout, which is used for MCP protocol)
  console.error('Klaviyo MCP Server running on stdio');
  console.error('Tools registered: profiles(10), lists(8), segments(4), campaigns(9), flows(5), events(4), metrics(3), templates(6), coupons(5), webhooks(5) = 59 total');
}

main().catch((err: unknown) => {
  console.error('Fatal error:', err);
  process.exit(1);
});
