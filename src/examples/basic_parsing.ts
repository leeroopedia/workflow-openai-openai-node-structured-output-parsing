#!/usr/bin/env npx ts-node
/**
 * Basic Structured Output Parsing
 *
 * Demonstrates non-streaming structured output via the Chat Completions API.
 * The model solves a math problem and returns step-by-step reasoning
 * as a typed object validated by a Zod schema.
 *
 * Usage:
 *   export OPENAI_API_KEY="sk-..."
 *   npx ts-node src/examples/basic_parsing.ts
 *   npx ts-node src/examples/basic_parsing.ts --problem "solve 3x - 7 = 14"
 *   npx ts-node src/examples/basic_parsing.ts --model gpt-4o-mini
 */

import { createClient, parseWithChatCompletions } from '..';
import { MathResponseSchema } from '../schemas';

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const modelIdx = args.indexOf('--model');
  const problemIdx = args.indexOf('--problem');

  const model = modelIdx !== -1 ? args[modelIdx + 1]! : 'gpt-4o-2024-08-06';
  const problem = problemIdx !== -1 ? args[problemIdx + 1]! : 'solve 8x + 31 = 2';

  const client = createClient();

  console.log(`Model:   ${model}`);
  console.log(`Problem: ${problem}`);
  console.log('---');

  const result = await parseWithChatCompletions(
    client,
    MathResponseSchema,
    'math_response',
    {
      model,
      systemPrompt: 'You are a helpful math tutor. Solve problems step by step.',
      userMessage: problem,
    },
  );

  if (result.refusal) {
    console.log('Model refused:', result.refusal);
    return;
  }

  if (result.parsed) {
    console.log('Steps:');
    for (const [i, step] of result.parsed.steps.entries()) {
      console.log(`  ${i + 1}. ${step.explanation}`);
      console.log(`     => ${step.output}`);
    }
    console.log('---');
    console.log(`Final answer: ${result.parsed.final_answer}`);
  }
}

main().catch(console.error);
