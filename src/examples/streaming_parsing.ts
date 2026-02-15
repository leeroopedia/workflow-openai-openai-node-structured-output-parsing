#!/usr/bin/env npx ts-node
/**
 * Streaming Structured Output Parsing
 *
 * Demonstrates streaming structured output via the Chat Completions API.
 * Partial JSON is parsed incrementally so callers can display progressive
 * results as the model generates its response.
 *
 * Usage:
 *   export OPENAI_API_KEY="sk-..."
 *   npx ts-node src/examples/streaming_parsing.ts
 *   npx ts-node src/examples/streaming_parsing.ts --problem "factor x^2 - 5x + 6"
 */

import { createClient, streamWithChatCompletions } from '..';
import { MathResponseSchema, MathResponse } from '../schemas';

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const problemIdx = args.indexOf('--problem');
  const problem = problemIdx !== -1 ? args[problemIdx + 1]! : 'solve 8x + 31 = 2';

  const client = createClient();

  console.log(`Streaming structured output for: "${problem}"`);
  console.log('---');

  let lastStepCount = 0;

  const result = await streamWithChatCompletions(
    client,
    MathResponseSchema,
    'math_response',
    {
      model: 'gpt-4o-2024-08-06',
      systemPrompt: 'You are a helpful math tutor. Solve problems step by step.',
      userMessage: problem,
    },
    {
      onDelta: (_snapshot: string, partial: Partial<MathResponse> | null) => {
        if (partial?.steps && partial.steps.length > lastStepCount) {
          const newStep = partial.steps[partial.steps.length - 1];
          if (newStep?.explanation) {
            console.log(`  Step ${partial.steps.length}: ${newStep.explanation}`);
          }
          lastStepCount = partial.steps.length;
        }
      },
      onDone: (parsed: MathResponse | null) => {
        if (parsed) {
          console.log('---');
          console.log(`Final answer: ${parsed.final_answer}`);
        }
      },
      onRefusal: (refusal: string) => {
        process.stdout.write(refusal);
      },
    },
  );

  if (result.refusal) {
    console.log('\nModel refused the request.');
  }
}

main().catch(console.error);
