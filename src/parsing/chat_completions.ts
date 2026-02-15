/**
 * Chat Completions Structured Parsing
 *
 * Uses `client.chat.completions.parse()` with `zodResponseFormat` to get
 * structured, schema-validated responses from the Chat Completions API.
 */

import OpenAI from 'openai';
import { zodResponseFormat } from 'openai/helpers/zod';
import type { z } from 'zod';
import type { AutoParseableResponseFormat } from 'openai/lib/parser';

export interface ParseOptions {
  /** The model to use (e.g. 'gpt-4o-2024-08-06'). */
  model: string;
  /** System prompt providing context for the model. */
  systemPrompt?: string;
  /** The user message / input to process. */
  userMessage: string;
  /** Sampling temperature (0 = deterministic). */
  temperature?: number;
  /** Maximum tokens in the response. */
  maxTokens?: number;
}

export interface ParseResult<T> {
  parsed: T | null;
  refusal: string | null;
  raw: string | null;
}

/**
 * Send a structured parsing request via the Chat Completions API.
 *
 * This function:
 * 1. Wraps the provided Zod schema with `zodResponseFormat`
 * 2. Calls `chat.completions.parse()` which constrains the model output
 * 3. Returns the parsed, type-safe result
 *
 * @param client - Configured OpenAI client instance.
 * @param schema - A Zod schema defining the expected output structure.
 * @param name - A label for the schema (sent to the API).
 * @param options - Request configuration (model, messages, etc.).
 * @returns The parsed response matching the Zod schema type.
 *
 * @example
 * ```ts
 * const result = await parseWithChatCompletions(client, MathResponseSchema, 'math_response', {
 *   model: 'gpt-4o-2024-08-06',
 *   userMessage: 'solve 8x + 31 = 2',
 * });
 * console.log(result.parsed); // Typed object matching MathResponseSchema
 * ```
 */
export async function parseWithChatCompletions<T>(
  client: OpenAI,
  schema: z.ZodType<T>,
  name: string,
  options: ParseOptions,
): Promise<ParseResult<T>> {
  const messages: OpenAI.ChatCompletionMessageParam[] = [];

  if (options.systemPrompt) {
    messages.push({ role: 'system', content: options.systemPrompt });
  }

  messages.push({ role: 'user', content: options.userMessage });

  // Cast needed: zodResponseFormat expects a union of zod/v3 | zod/v4 types
  // which doesn't align with the generic z.ZodType<T> signature
  const responseFormat = zodResponseFormat(schema as any, name) as AutoParseableResponseFormat<T>;

  const completion = await client.chat.completions.parse({
    model: options.model,
    messages,
    response_format: responseFormat,
    temperature: options.temperature ?? 0,
    ...(options.maxTokens ? { max_completion_tokens: options.maxTokens } : {}),
  });

  const message = completion.choices[0]?.message;

  return {
    parsed: (message?.parsed as T) ?? null,
    refusal: message?.refusal ?? null,
    raw: message?.content ?? null,
  };
}
