/**
 * OpenAI Structured Output Parsing
 *
 * This package provides utilities for extracting structured, schema-validated
 * data from OpenAI language models using Zod schemas and the SDK's
 * auto-parsing helpers.
 *
 * Supports both the Chat Completions API and the Responses API,
 * with streaming and non-streaming modes.
 */

// Client
export { createClient } from './parsing/client';
export type { ClientOptions } from './parsing/client';

// Parsing functions
export { parseWithChatCompletions } from './parsing/chat_completions';
export type { ParseOptions } from './parsing/chat_completions';

export { parseWithResponsesApi } from './parsing/responses_api';
export type { ResponsesParseOptions } from './parsing/responses_api';

export { streamWithChatCompletions } from './parsing/streaming';
export type { StreamCallbacks, StreamOptions } from './parsing/streaming';

// Schemas
export {
  MathResponseSchema,
  StepSchema,
  EntityExtractionSchema,
  EntitySchema,
} from './schemas';
export type { MathResponse, Step, EntityExtraction, Entity } from './schemas';
