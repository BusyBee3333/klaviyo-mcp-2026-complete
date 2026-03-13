// Klaviyo API Types

export interface KlaviyoApiError {
  errors: Array<{
    id: string;
    status: number;
    code: string;
    title: string;
    detail: string;
    source?: {
      pointer?: string;
      parameter?: string;
    };
  }>;
}

export interface KlaviyoAttributes {
  [key: string]: unknown;
}

export interface KlaviyoRelationship {
  data: { type: string; id: string } | Array<{ type: string; id: string }>;
}

export interface KlaviyoResource {
  type: string;
  id: string;
  attributes: KlaviyoAttributes;
  relationships?: Record<string, KlaviyoRelationship>;
  links?: Record<string, string>;
}

export interface KlaviyoCollectionResponse {
  data: KlaviyoResource[];
  links?: {
    self?: string;
    first?: string;
    last?: string;
    prev?: string | null;
    next?: string | null;
  };
  meta?: {
    total?: number;
    [key: string]: unknown;
  };
}

export interface KlaviyoSingleResponse {
  data: KlaviyoResource;
}

export interface ProfileAttributes {
  email?: string;
  phone_number?: string;
  external_id?: string;
  first_name?: string;
  last_name?: string;
  organization?: string;
  title?: string;
  image?: string;
  location?: {
    address1?: string;
    address2?: string;
    city?: string;
    country?: string;
    region?: string;
    zip?: string;
    timezone?: string;
    ip?: string;
  };
  properties?: Record<string, unknown>;
  subscriptions?: {
    email?: { marketing?: { consent?: string } };
    sms?: { marketing?: { consent?: string } };
  };
}

export interface ListAttributes {
  name: string;
  opt_in_process?: string;
  created?: string;
  updated?: string;
}

export interface SegmentAttributes {
  name: string;
  definition?: {
    condition_groups: unknown[];
  };
  created?: string;
  updated?: string;
  is_active?: boolean;
  is_processing?: boolean;
  is_starred?: boolean;
}

export interface CampaignAttributes {
  name: string;
  status?: string;
  archived?: boolean;
  audiences?: {
    included?: string[];
    excluded?: string[];
  };
  send_options?: {
    use_smart_sending?: boolean;
    ignore_unsubscribes?: boolean;
  };
  tracking_options?: {
    is_add_utm?: boolean;
    utm_params?: Array<{ name: string; value: string }>;
  };
  send_strategy?: {
    method?: string;
    options_static?: {
      datetime?: string;
      send_past_recipients_immediately?: boolean;
    };
    options_throttled?: {
      datetime?: string;
      throttle_percentage?: number;
    };
    options_sto?: {
      date?: string;
    };
  };
  created_at?: string;
  scheduled_at?: string;
  updated_at?: string;
  send_time?: string;
}

export interface FlowAttributes {
  name: string;
  status?: string;
  archived?: boolean;
  created?: string;
  updated?: string;
  trigger_type?: string;
}

export interface EventAttributes {
  metric?: { data?: { type: string; id: string; attributes: { name: string } } };
  profile?: { data?: { type: string; id: string } };
  timestamp?: string;
  event_properties?: Record<string, unknown>;
  datetime?: string;
  uuid?: string;
}

export interface MetricAttributes {
  name: string;
  created?: string;
  updated?: string;
  integration?: {
    object?: string;
    name?: string;
  };
}

export interface TemplateAttributes {
  name: string;
  editor_type?: string;
  html?: string;
  text?: string;
  created?: string;
  updated?: string;
}

export interface CouponAttributes {
  external_id: string;
  description?: string;
  created?: string;
  updated?: string;
}

export interface WebhookAttributes {
  name: string;
  endpoint_url: string;
  enabled?: boolean;
  event_types?: string[];
  created_at?: string;
  updated_at?: string;
}

export interface PaginationParams {
  page_cursor?: string;
  page_size?: number;
  sort?: string;
  filter?: string;
  fields?: string;
  include?: string;
}
