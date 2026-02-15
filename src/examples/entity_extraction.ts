#!/usr/bin/env npx ts-node
/**
 * Entity Extraction Example
 *
 * Demonstrates a practical use case: extracting named entities
 * (people, organizations, locations, dates) from unstructured text.
 *
 * Usage:
 *   export OPENAI_API_KEY="sk-..."
 *   npx ts-node src/examples/entity_extraction.ts
 *   npx ts-node src/examples/entity_extraction.ts --text "Apple Inc. was founded by Steve Jobs in Cupertino, California in 1976."
 */

import { createClient, parseWithChatCompletions } from '..';
import { EntityExtractionSchema } from '../schemas';

const DEFAULT_TEXT =
  'On January 15, 2024, OpenAI announced a partnership with Microsoft to expand ' +
  'Azure AI services. CEO Sam Altman presented the initiative at their San Francisco ' +
  'headquarters, alongside Microsoft CTO Kevin Scott.';

async function main(): Promise<void> {
  const args = process.argv.slice(2);
  const textIdx = args.indexOf('--text');
  const text = textIdx !== -1 ? args[textIdx + 1]! : DEFAULT_TEXT;

  const client = createClient();

  console.log('Input text:');
  console.log(`  "${text}"`);
  console.log('---');

  const result = await parseWithChatCompletions(
    client,
    EntityExtractionSchema,
    'entity_extraction',
    {
      model: 'gpt-4o-2024-08-06',
      systemPrompt:
        'You are an entity extraction system. Extract all named entities ' +
        'from the provided text and classify them by type.',
      userMessage: text,
    },
  );

  if (result.refusal) {
    console.log('Model refused:', result.refusal);
    return;
  }

  if (result.parsed) {
    console.log(`Summary: ${result.parsed.summary}`);
    console.log('');
    console.log('Entities found:');
    for (const entity of result.parsed.entities) {
      console.log(`  [${entity.type.toUpperCase()}] ${entity.name}`);
      console.log(`    Context: ${entity.context}`);
    }
  }
}

main().catch(console.error);
