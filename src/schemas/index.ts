/**
 * Schema Definitions
 *
 * Reusable Zod schemas for structured output parsing.
 * Each schema defines the shape of data the model should return.
 */

export { MathResponseSchema, StepSchema } from './math_response';
export type { MathResponse, Step } from './math_response';

export { EntityExtractionSchema, EntitySchema } from './entity_extraction';
export type { EntityExtraction, Entity } from './entity_extraction';
