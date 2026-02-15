/**
 * OpenAI Client Factory
 *
 * Creates and configures an OpenAI client instance.
 * Reads the API key from the OPENAI_API_KEY environment variable by default.
 */

import OpenAI from 'openai';

export interface ClientOptions {
  apiKey?: string;
  organization?: string;
  baseURL?: string;
  maxRetries?: number;
  timeout?: number;
}

/**
 * Create a configured OpenAI client.
 *
 * @param options - Optional client configuration. If `apiKey` is omitted,
 *   the client reads from the `OPENAI_API_KEY` environment variable.
 * @returns A configured OpenAI client instance.
 */
export function createClient(options: ClientOptions = {}): OpenAI {
  return new OpenAI({
    apiKey: options.apiKey,
    organization: options.organization,
    baseURL: options.baseURL,
    maxRetries: options.maxRetries ?? 2,
    timeout: options.timeout ?? 60_000,
  });
}
