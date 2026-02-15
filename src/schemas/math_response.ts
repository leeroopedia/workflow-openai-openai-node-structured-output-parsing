/**
 * Math Response Schema
 *
 * Defines a structured output for step-by-step math problem solving.
 * The model returns an array of reasoning steps and a final answer.
 */

import { z } from 'zod';

export const StepSchema = z.object({
  explanation: z.string().describe('The reasoning for this step'),
  output: z.string().describe('The result of this step'),
});

export const MathResponseSchema = z.object({
  steps: z.array(StepSchema).describe('The step-by-step solution'),
  final_answer: z.string().describe('The final answer to the problem'),
});

export type Step = z.infer<typeof StepSchema>;
export type MathResponse = z.infer<typeof MathResponseSchema>;
