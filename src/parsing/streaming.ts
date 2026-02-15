/**
 * Streaming Structured Parsing
 *
 * Uses `client.chat.completions.stream()` with `zodResponseFormat` to
 * receive structured output incrementally. Partial JSON is parsed on
 * each delta so callers can display progressive results.
 */

import OpenAI from 'openai';
import { zodResponseFormat } from 'openai/helpers/zod';
import type { z } from 'zod';
import type { AutoParseableResponseFormat } from 'openai/lib/parser';

export interface StreamCallbacks<T> {
  /** Called on each content delta with the current snapshot and partial parse. */
  onDelta?: (snapshot: string, partialParsed: Partial<T> | null) => void;
  /** Called when content streaming is complete with the final parsed result. */
  onDone?: (parsed: T | null) => void;
  /** Called if the model issues a refusal. */
  onRefusal?: (refusal: string) => void;
}

export interface StreamOptions {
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

export interface StreamResult<T> {
  parsed: T | null;
  refusal: string | null;
}

/**
 * Stream a structured parsing request via Chat Completions.
 *
 * This function:
 * 1. Wraps the provided Zod schema with `zodResponseFormat`
 * 2. Opens a streaming connection via `chat.completions.stream()`
 * 3. Fires callbacks on each delta with partial parsed output
 * 4. Returns the final parsed result once streaming completes
 *
 * @param client - Configured OpenAI client instance.
 * @param schema - A Zod schema defining the expected output structure.
 * @param name - A label for the schema (sent to the API).
 * @param options - Request configuration (model, messages, etc.).
 * @param callbacks - Optional callbacks for deltas, completion, and refusals.
 * @returns The final parsed response matching the Zod schema type.
 *
 * @example
 * ```ts
 * const result = await streamWithChatCompletions(client, MySchema, 'my_schema', {
 *   model: 'gpt-4o-2024-08-06',
 *   userMessage: 'Solve this problem step by step...',
 * }, {
 *   onDelta: (snapshot, partial) => console.log('partial:', partial),
 *   onDone: (parsed) => console.log('done:', parsed),
 * });
 * ```
 */
export async function streamWithChatCompletions<T>(
  client: OpenAI,
  schema: z.ZodType<T>,
  name: string,
  options: StreamOptions,
  callbacks: StreamCallbacks<T> = {},
): Promise<StreamResult<T>> {
  const messages: OpenAI.ChatCompletionMessageParam[] = [];

  if (options.systemPrompt) {
    messages.push({ role: 'system', content: options.systemPrompt });
  }

  messages.push({ role: 'user', content: options.userMessage });

  const responseFormat = zodResponseFormat(schema as any, name) as AutoParseableResponseFormat<T>;

  const stream = client.chat.completions
    .stream({
      model: options.model,
      messages,
      response_format: responseFormat,
      temperature: options.temperature ?? 0,
      ...(options.maxTokens ? { max_completion_tokens: options.maxTokens } : {}),
    })
    .on('content.delta', ({ snapshot, parsed }: { snapshot: string; parsed: unknown }) => {
      callbacks.onDelta?.(snapshot, parsed as Partial<T> | null);
    })
    .on('content.done', (props: { parsed: unknown }) => {
      callbacks.onDone?.(props.parsed as T | null);
    });

  if (callbacks.onRefusal) {
    stream.on('refusal.delta', ({ delta }: { delta: string }) => {
      callbacks.onRefusal?.(delta);
    });
  }

  await stream.done();

  const completion = await stream.finalChatCompletion();
  const message = completion.choices[0]?.message;

  return {
    parsed: (message?.parsed as T) ?? null,
    refusal: message?.refusal ?? null,
  };
}
