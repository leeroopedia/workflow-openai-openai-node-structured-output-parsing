#!/usr/bin/env npx ts-node
/**
 * Responses API Structured Output Parsing
 *
 * Demonstrates structured output via the newer Responses API using
 * `zodTextFormat` and `client.responses.parse()`.
 *
 * Usage:
 *   export OPENAI_API_KEY="sk-..."
 *   npx ts-node src/examples/responses_api_parsing.ts
 *   npx ts-node src/examples/responses_api_parsing.ts --input "solve 5x + 3 = 18"
 */

import { createClient, parseWithResponsesApi } from '..';
import { MathResponseSchema } from '../schemas';

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const inputIdx = args.indexOf('--input');
  const input = inputIdx !== -1 ? args[inputIdx + 1]! : 'solve 8x + 31 = 2';

  const client = createClient();

  console.log(`Using Responses API for: "${input}"`);
  console.log('---');

  const result = await parseWithResponsesApi(
    client,
    MathResponseSchema,
    'math_response',
    {
      model: 'gpt-4o-2024-08-06',
      input,
      instructions: 'You are a helpful math tutor. Solve problems step by step.',
    },
  );

  if (result.parsed) {
    console.log('Steps:');
    for (const [i, step] of result.parsed.steps.entries()) {
      console.log(`  ${i + 1}. ${step.explanation}`);
      console.log(`     => ${step.output}`);
    }
    console.log('---');
    console.log(`Final answer: ${result.parsed.final_answer}`);
  } else {
    console.log('No parsed output received.');
    console.log('Raw output:', result.raw);
  }
}

main().catch(console.error);
