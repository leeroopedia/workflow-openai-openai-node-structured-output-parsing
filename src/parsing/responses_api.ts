/**
 * Responses API Structured Parsing
 *
 * Uses `client.responses.parse()` with `zodTextFormat` to get
 * structured, schema-validated responses from the Responses API.
 */

import OpenAI from 'openai';
import { zodTextFormat } from 'openai/helpers/zod';
import type { z } from 'zod';
import type { AutoParseableTextFormat } from 'openai/lib/parser';

export interface ResponsesParseOptions {
  /** The model to use (e.g. 'gpt-4o-2024-08-06'). */
  model: string;
  /** The input text or prompt. */
  input: string;
  /** Optional instructions for the model. */
  instructions?: string;
  /** Sampling temperature (0 = deterministic). */
  temperature?: number;
  /** Maximum tokens in the response. */
  maxTokens?: number;
}

export interface ResponsesParseResult<T> {
  parsed: T | null;
  raw: string;
}

/**
 * Send a structured parsing request via the Responses API.
 *
 * This function:
 * 1. Wraps the provided Zod schema with `zodTextFormat`
 * 2. Calls `responses.parse()` which constrains the model output
 * 3. Returns the parsed, type-safe result via `output_parsed`
 *
 * @param client - Configured OpenAI client instance.
 * @param schema - A Zod schema defining the expected output structure.
 * @param name - A label for the schema (sent to the API).
 * @param options - Request configuration (model, input, etc.).
 * @returns The parsed response matching the Zod schema type.
 *
 * @example
 * ```ts
 * const result = await parseWithResponsesApi(client, MySchema, 'my_schema', {
 *   model: 'gpt-4o-2024-08-06',
 *   input: 'solve 8x + 31 = 2',
 * });
 * console.log(result); // Typed object matching MySchema
 * ```
 */
export async function parseWithResponsesApi<T>(
  client: OpenAI,
  schema: z.ZodType<T>,
  name: string,
  options: ResponsesParseOptions,
): Promise<ResponsesParseResult<T>> {
  const textFormat = zodTextFormat(schema as any, name) as AutoParseableTextFormat<T>;

  const response = await client.responses.parse({
    model: options.model,
    input: options.input,
    instructions: options.instructions,
    temperature: options.temperature ?? 0,
    ...(options.maxTokens ? { max_output_tokens: options.maxTokens } : {}),
    text: {
      format: textFormat,
    },
  });

  return {
    parsed: (response.output_parsed as T) ?? null,
    raw: response.output_text,
  };
}
