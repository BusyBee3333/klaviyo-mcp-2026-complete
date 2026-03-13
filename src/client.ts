// Klaviyo API Client — v2024-10-15

const KLAVIYO_API_BASE = 'https://a.klaviyo.com/api';
const KLAVIYO_REVISION = '2024-10-15';

export class KlaviyoClient {
  private apiKey: string;

  constructor(apiKey?: string) {
    this.apiKey = apiKey ?? process.env['KLAVIYO_API_KEY'] ?? '';
    if (!this.apiKey) {
      throw new Error('KLAVIYO_API_KEY environment variable is required');
    }
  }

  private buildUrl(path: string, params?: Record<string, string | number | boolean | undefined>): string {
    const url = new URL(`${KLAVIYO_API_BASE}/${path}`);
    if (params) {
      for (const [key, value] of Object.entries(params)) {
        if (value !== undefined && value !== null && value !== '') {
          url.searchParams.set(key, String(value));
        }
      }
    }
    return url.toString();
  }

  private get headers(): Record<string, string> {
    return {
      'Authorization': `Klaviyo-API-Key ${this.apiKey}`,
      'revision': KLAVIYO_REVISION,
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };
  }

  async get<T = unknown>(path: string, params?: Record<string, string | number | boolean | undefined>): Promise<T> {
    const url = this.buildUrl(path, params);
    const res = await fetch(url, {
      method: 'GET',
      headers: this.headers,
    });
    return this.handleResponse<T>(res);
  }

  async post<T = unknown>(path: string, body: unknown): Promise<T> {
    const url = this.buildUrl(path);
    const res = await fetch(url, {
      method: 'POST',
      headers: this.headers,
      body: JSON.stringify(body),
    });
    return this.handleResponse<T>(res);
  }

  async patch<T = unknown>(path: string, body: unknown): Promise<T> {
    const url = this.buildUrl(path);
    const res = await fetch(url, {
      method: 'PATCH',
      headers: this.headers,
      body: JSON.stringify(body),
    });
    return this.handleResponse<T>(res);
  }

  async delete(path: string): Promise<void> {
    const url = this.buildUrl(path);
    const res = await fetch(url, {
      method: 'DELETE',
      headers: this.headers,
    });
    if (!res.ok && res.status !== 204) {
      const text = await res.text();
      let errorData: unknown;
      try { errorData = JSON.parse(text); } catch { errorData = text; }
      throw new Error(`Klaviyo API Error ${res.status}: ${JSON.stringify(errorData)}`);
    }
  }

  private async handleResponse<T>(res: Response): Promise<T> {
    const text = await res.text();
    let data: unknown;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = text;
    }
    if (!res.ok) {
      throw new Error(`Klaviyo API Error ${res.status}: ${JSON.stringify(data)}`);
    }
    return data as T;
  }
}

// Singleton factory
let _client: KlaviyoClient | null = null;
export function getClient(): KlaviyoClient {
  if (!_client) {
    _client = new KlaviyoClient();
  }
  return _client;
}
