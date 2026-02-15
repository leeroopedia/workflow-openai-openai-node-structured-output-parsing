/**
 * Entity Extraction Schema
 *
 * Defines a structured output for extracting named entities from text.
 * The model identifies people, organizations, locations, and dates.
 */

import { z } from 'zod';

export const EntitySchema = z.object({
  name: z.string().describe('The entity text as it appears'),
  type: z.enum(['person', 'organization', 'location', 'date', 'other']).describe('Entity category'),
  context: z.string().describe('Brief context for why this was identified'),
});

export const EntityExtractionSchema = z.object({
  entities: z.array(EntitySchema).describe('All entities found in the text'),
  summary: z.string().describe('A brief summary of the text content'),
});

export type Entity = z.infer<typeof EntitySchema>;
export type EntityExtraction = z.infer<typeof EntityExtractionSchema>;
