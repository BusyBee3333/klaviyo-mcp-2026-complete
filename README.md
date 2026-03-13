# mcp-server-klaviyo

> **Production-quality MCP server for the Klaviyo API** — 59 tools for e-commerce marketing automation.

Klaviyo is the #1 email and SMS marketing platform for e-commerce, used by 167K+ businesses. This MCP server gives AI assistants full access to Klaviyo's capabilities via the [Model Context Protocol](https://modelcontextprotocol.io/).

---

## Features

- **59 tools** across 10 categories
- **Full TypeScript** with strict mode and Zod input validation
- **Pagination** on all list tools (cursor-based)
- **Structured output** (`structuredContent`) on every tool
- **Read-only hints** on all GET/list/search tools
- API version: `2024-10-15`

---

## Tools Reference

### Profiles (10 tools)
| Tool | Description |
|------|-------------|
| `list_profiles` | List profiles with pagination |
| `get_profile` | Get profile by ID |
| `create_profile` | Create a new profile |
| `update_profile` | Update an existing profile |
| `delete_profile` | Suppress a profile |
| `get_profile_lists` | Get lists a profile belongs to |
| `get_profile_segments` | Get segments a profile belongs to |
| `merge_profiles` | Merge profiles together |
| `suppress_profiles` | Suppress profiles by email |
| `unsuppress_profiles` | Unsuppress profiles by email |

### Lists (8 tools)
| Tool | Description |
|------|-------------|
| `list_lists` | List all lists |
| `get_list` | Get list by ID |
| `create_list` | Create a new list |
| `update_list` | Update a list |
| `delete_list` | Delete a list |
| `get_list_profiles` | Get profiles in a list |
| `add_profiles_to_list` | Add profiles to a list |
| `remove_profiles_from_list` | Remove profiles from a list |

### Segments (4 tools)
| Tool | Description |
|------|-------------|
| `list_segments` | List all segments |
| `get_segment` | Get segment by ID |
| `create_segment` | Create a segment with definition |
| `get_segment_profiles` | Get profiles in a segment |

### Campaigns (9 tools)
| Tool | Description |
|------|-------------|
| `list_campaigns` | List all campaigns |
| `get_campaign` | Get campaign by ID |
| `create_campaign` | Create a new campaign |
| `update_campaign` | Update a campaign |
| `delete_campaign` | Delete a campaign |
| `send_campaign` | Send a campaign immediately |
| `schedule_campaign` | Schedule a campaign |
| `clone_campaign` | Clone a campaign |
| `get_campaign_recipient_estimation` | Get recipient count estimate |

### Flows (5 tools)
| Tool | Description |
|------|-------------|
| `list_flows` | List all flows |
| `get_flow` | Get flow by ID |
| `update_flow_status` | Update flow status |
| `get_flow_actions` | Get flow actions |
| `list_flow_messages` | List flow messages |

### Events (4 tools)
| Tool | Description |
|------|-------------|
| `list_events` | List events |
| `get_event` | Get event by ID |
| `create_event` | Track a custom event |
| `get_metrics_timeline` | Query events timeline |

### Metrics (3 tools)
| Tool | Description |
|------|-------------|
| `list_metrics` | List all metrics |
| `get_metric` | Get metric by ID |
| `query_metric_aggregates` | Query aggregated analytics |

### Templates (6 tools)
| Tool | Description |
|------|-------------|
| `list_templates` | List all templates |
| `get_template` | Get template by ID |
| `create_template` | Create a template |
| `update_template` | Update a template |
| `delete_template` | Delete a template |
| `clone_template` | Clone a template |

### Coupons (5 tools)
| Tool | Description |
|------|-------------|
| `list_coupons` | List coupon pools |
| `get_coupon` | Get coupon by ID |
| `create_coupon` | Create a coupon pool |
| `list_coupon_codes` | List codes in a pool |
| `create_coupon_codes` | Upload codes to a pool |

### Webhooks (5 tools)
| Tool | Description |
|------|-------------|
| `list_webhooks` | List all webhooks |
| `get_webhook` | Get webhook by ID |
| `create_webhook` | Create a webhook |
| `update_webhook` | Update a webhook |
| `delete_webhook` | Delete a webhook |

---

## Setup

### 1. Get your Klaviyo API Key

1. Log into [Klaviyo](https://www.klaviyo.com/)
2. Go to **Settings → Account → API Keys**
3. Create a **Private API Key** with the required scopes:
   - Profiles: Read/Write
   - Lists: Read/Write
   - Segments: Read/Write
   - Campaigns: Read/Write
   - Flows: Read/Write
   - Events: Read/Write
   - Metrics: Read
   - Templates: Read/Write
   - Coupons: Read/Write
   - Webhooks: Read/Write

### 2. Install and Build

```bash
git clone https://github.com/BusyBee3333/klaviyo-mcp-2026-complete.git
cd klaviyo-mcp-2026-complete
npm install
npm run build
```

### 3. Configure Environment

```bash
cp .env.example .env
# Edit .env and set your KLAVIYO_API_KEY
```

### 4. Add to Claude Desktop

Edit `~/Library/Application Support/Claude/claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "klaviyo": {
      "command": "node",
      "args": ["/path/to/klaviyo-mcp-2026-complete/dist/index.js"],
      "env": {
        "KLAVIYO_API_KEY": "pk_your_api_key_here"
      }
    }
  }
}
```

### 5. Add to Cursor / other MCP clients

```json
{
  "mcp": {
    "servers": {
      "klaviyo": {
        "command": "node",
        "args": ["/path/to/klaviyo-mcp-2026-complete/dist/index.js"],
        "env": {
          "KLAVIYO_API_KEY": "pk_your_api_key_here"
        }
      }
    }
  }
}
```

---

## Usage Examples

Once connected to your MCP client:

```
"List all my Klaviyo email lists"
"Create a profile for john@example.com with first name John"
"Show me the last 50 events for metric ID abc123"
"Get recipient estimation for campaign xyz789"
"Create a webhook to https://myapp.com/klaviyo-events for profile.created events"
"Clone template abc123 with name 'Holiday Sale 2025'"
```

---

## API Reference

- [Klaviyo API Docs](https://developers.klaviyo.com/en/reference/api-overview)
- API Version: `2024-10-15`
- Base URL: `https://a.klaviyo.com/api/`

---

## License

MIT
