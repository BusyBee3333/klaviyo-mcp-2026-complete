import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import { getClient } from '../client.js';

export function registerProfileTools(server: McpServer): void {
  // list_profiles
  server.tool(
    'list_profiles',
    'List all profiles in Klaviyo with pagination support',
    {
      page_cursor: z.string().optional().describe('Cursor for next page of results'),
      page_size: z.number().min(1).max(100).optional().default(20).describe('Number of results per page (max 100)'),
      sort: z.string().optional().describe('Sort field, e.g. "email" or "-created"'),
      filter: z.string().optional().describe('Filter expression, e.g. "equals(email,\'test@example.com\')"'),
      fields_profile: z.string().optional().describe('Comma-separated profile fields to include'),
      additional_fields_profile: z.string().optional().describe('Additional computed fields to include'),
    },
    { readOnlyHint: true },
    async (params) => {
      const client = getClient();
      const queryParams: Record<string, string | number | boolean | undefined> = {
        'page[cursor]': params.page_cursor,
        'page[size]': params.page_size,
        sort: params.sort,
        filter: params.filter,
        'fields[profile]': params.fields_profile,
        'additional-fields[profile]': params.additional_fields_profile,
      };
      const data = await client.get('profiles', queryParams);
      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data as Record<string, unknown>,
      };
    }
  );

  // get_profile
  server.tool(
    'get_profile',
    'Get a single Klaviyo profile by ID',
    {
      profile_id: z.string().describe('The Klaviyo profile ID'),
      fields_profile: z.string().optional().describe('Comma-separated profile fields to include'),
      additional_fields_profile: z.string().optional().describe('Additional computed fields to include'),
      include: z.string().optional().describe('Related resources to include, e.g. "lists,segments"'),
    },
    { readOnlyHint: true },
    async (params) => {
      const client = getClient();
      const data = await client.get(`profiles/${params.profile_id}`, {
        'fields[profile]': params.fields_profile,
        'additional-fields[profile]': params.additional_fields_profile,
        include: params.include,
      });
      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data as Record<string, unknown>,
      };
    }
  );

  // create_profile
  server.tool(
    'create_profile',
    'Create a new profile in Klaviyo',
    {
      email: z.string().email().optional().describe('Profile email address'),
      phone_number: z.string().optional().describe('Profile phone number in E.164 format'),
      external_id: z.string().optional().describe('External ID for the profile'),
      first_name: z.string().optional().describe('Profile first name'),
      last_name: z.string().optional().describe('Profile last name'),
      organization: z.string().optional().describe('Profile organization'),
      title: z.string().optional().describe('Profile job title'),
      image: z.string().url().optional().describe('Profile image URL'),
      location: z.object({
        address1: z.string().optional(),
        address2: z.string().optional(),
        city: z.string().optional(),
        country: z.string().optional(),
        region: z.string().optional(),
        zip: z.string().optional(),
        timezone: z.string().optional(),
        ip: z.string().optional(),
      }).optional().describe('Profile location details'),
      properties: z.record(z.unknown()).optional().describe('Custom profile properties'),
    },
    async (params) => {
      const client = getClient();
      const { email, phone_number, external_id, first_name, last_name, organization, title, image, location, properties } = params;
      const attributes: Record<string, unknown> = {};
      if (email) attributes['email'] = email;
      if (phone_number) attributes['phone_number'] = phone_number;
      if (external_id) attributes['external_id'] = external_id;
      if (first_name) attributes['first_name'] = first_name;
      if (last_name) attributes['last_name'] = last_name;
      if (organization) attributes['organization'] = organization;
      if (title) attributes['title'] = title;
      if (image) attributes['image'] = image;
      if (location) attributes['location'] = location;
      if (properties) attributes['properties'] = properties;

      const data = await client.post('profiles', {
        data: { type: 'profile', attributes },
      });
      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data as Record<string, unknown>,
      };
    }
  );

  // update_profile
  server.tool(
    'update_profile',
    'Update an existing Klaviyo profile',
    {
      profile_id: z.string().describe('The Klaviyo profile ID to update'),
      email: z.string().email().optional().describe('New email address'),
      phone_number: z.string().optional().describe('New phone number in E.164 format'),
      external_id: z.string().optional().describe('New external ID'),
      first_name: z.string().optional().describe('New first name'),
      last_name: z.string().optional().describe('New last name'),
      organization: z.string().optional().describe('New organization'),
      title: z.string().optional().describe('New job title'),
      image: z.string().url().optional().describe('New image URL'),
      location: z.object({
        address1: z.string().optional(),
        address2: z.string().optional(),
        city: z.string().optional(),
        country: z.string().optional(),
        region: z.string().optional(),
        zip: z.string().optional(),
        timezone: z.string().optional(),
        ip: z.string().optional(),
      }).optional().describe('Updated location details'),
      properties: z.record(z.unknown()).optional().describe('Updated custom properties'),
    },
    async (params) => {
      const client = getClient();
      const { profile_id, ...rest } = params;
      const attributes: Record<string, unknown> = {};
      if (rest.email) attributes['email'] = rest.email;
      if (rest.phone_number) attributes['phone_number'] = rest.phone_number;
      if (rest.external_id) attributes['external_id'] = rest.external_id;
      if (rest.first_name) attributes['first_name'] = rest.first_name;
      if (rest.last_name) attributes['last_name'] = rest.last_name;
      if (rest.organization) attributes['organization'] = rest.organization;
      if (rest.title) attributes['title'] = rest.title;
      if (rest.image) attributes['image'] = rest.image;
      if (rest.location) attributes['location'] = rest.location;
      if (rest.properties) attributes['properties'] = rest.properties;

      const data = await client.patch(`profiles/${profile_id}`, {
        data: { type: 'profile', id: profile_id, attributes },
      });
      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data as Record<string, unknown>,
      };
    }
  );

  // delete_profile — Klaviyo uses suppress instead; this suppresses by email
  server.tool(
    'delete_profile',
    'Delete (suppress) a profile from Klaviyo by profile ID. Note: Klaviyo does not hard-delete profiles; this suppresses the profile.',
    {
      profile_id: z.string().describe('The Klaviyo profile ID to delete/suppress'),
    },
    async (params) => {
      const client = getClient();
      // Fetch email first
      const profile = await client.get<{ data: { attributes: { email?: string } } }>(`profiles/${params.profile_id}`);
      const email = profile?.data?.attributes?.email;
      if (!email) {
        return {
          content: [{ type: 'text', text: 'Profile has no email; cannot suppress.' }],
          structuredContent: { error: 'Profile has no email; cannot suppress.' },
        };
      }
      await client.post('profile-suppression-bulk-create-jobs', {
        data: {
          type: 'profile-suppression-bulk-create-job',
          attributes: {
            profiles: {
              data: [{ type: 'profile', attributes: { email } }],
            },
          },
        },
      });
      return {
        content: [{ type: 'text', text: `Profile ${params.profile_id} (${email}) has been suppressed.` }],
        structuredContent: { success: true, profile_id: params.profile_id, email },
      };
    }
  );

  // get_profile_lists
  server.tool(
    'get_profile_lists',
    'Get all lists a profile belongs to',
    {
      profile_id: z.string().describe('The Klaviyo profile ID'),
      fields_list: z.string().optional().describe('Comma-separated list fields to include'),
    },
    { readOnlyHint: true },
    async (params) => {
      const client = getClient();
      const data = await client.get(`profiles/${params.profile_id}/lists`, {
        'fields[list]': params.fields_list,
      });
      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data as Record<string, unknown>,
      };
    }
  );

  // get_profile_segments
  server.tool(
    'get_profile_segments',
    'Get all segments a profile belongs to',
    {
      profile_id: z.string().describe('The Klaviyo profile ID'),
      fields_segment: z.string().optional().describe('Comma-separated segment fields to include'),
    },
    { readOnlyHint: true },
    async (params) => {
      const client = getClient();
      const data = await client.get(`profiles/${params.profile_id}/segments`, {
        'fields[segment]': params.fields_segment,
      });
      return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
        structuredContent: data as Record<string, unknown>,
      };
    }
  );

  // merge_profiles
  server.tool(
    'merge_profiles',
    'Merge one or more source profiles into a destination profile',
    {
      destination_profile_id: z.string().describe('The profile ID to merge into (destination)'),
      source_profile_ids: z.array(z.string()).min(1).describe('Array of profile IDs to merge from (sources)'),
    },
    async (params) => {
      const client = getClient();
      const data = await client.post('profile-merge-jobs', {
        data: {
          type: 'profile-merge-job',
          attributes: {},
          relationships: {
            profiles: {
              data: [
                { type: 'profile', id: params.destination_profile_id },
                ...params.source_profile_ids.map((id) => ({ type: 'profile', id })),
              ],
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

  // suppress_profiles
  server.tool(
    'suppress_profiles',
    'Suppress one or more profiles by email address to stop marketing communications',
    {
      emails: z.array(z.string().email()).min(1).describe('Array of email addresses to suppress'),
    },
    async (params) => {
      const client = getClient();
      const data = await client.post('profile-suppression-bulk-create-jobs', {
        data: {
          type: 'profile-suppression-bulk-create-job',
          attributes: {
            profiles: {
              data: params.emails.map((email) => ({
                type: 'profile',
                attributes: { email },
              })),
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

  // unsuppress_profiles
  server.tool(
    'unsuppress_profiles',
    'Unsuppress one or more profiles by email address to re-enable marketing communications',
    {
      emails: z.array(z.string().email()).min(1).describe('Array of email addresses to unsuppress'),
    },
    async (params) => {
      const client = getClient();
      const data = await client.post('profile-suppression-bulk-delete-jobs', {
        data: {
          type: 'profile-suppression-bulk-delete-job',
          attributes: {
            profiles: {
              data: params.emails.map((email) => ({
                type: 'profile',
                attributes: { email },
              })),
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
