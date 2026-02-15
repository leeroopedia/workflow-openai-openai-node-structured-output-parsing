# OpenAI Structured Output Parsing

> Extract structured, schema-validated data from OpenAI language models using Zod schemas and the SDK's auto-parsing helpers.

## Overview

### What is this?

This project demonstrates how to get **typed, structured responses** from OpenAI models instead of free-form text. You define the shape of the data you want using a [Zod](https://zod.dev/) schema, and the SDK automatically constrains the model to produce valid JSON matching that schema, then parses and validates the response for you.

### Why use this?

Without structured outputs, extracting data from LLM responses requires fragile text parsing, regex extraction, or manual JSON validation. This approach:

- **Eliminates manual parsing** -- the model is constrained to produce valid JSON matching your schema
- **Provides type safety** -- parsed responses are fully typed in TypeScript via Zod inference
- **Handles validation automatically** -- the SDK validates the response against your Zod schema
- **Supports streaming** -- partial JSON is parsed incrementally for progressive UI updates

### When to use this?

Use structured output parsing when you need the model to return data in a specific, predictable format rather than prose. This is the right approach when downstream code requires typed data objects.

**Example use cases:**

- Extracting named entities (people, places, dates) from unstructured text
- Generating step-by-step solutions with structured reasoning chains
- Producing API-compatible JSON objects from natural language descriptions
- Building form data, database records, or UI component trees from user input
- Converting between data formats using the model as a transformation layer

---

## Quick Start

### Prerequisites

- Node.js 18+
- An [OpenAI API key](https://platform.openai.com/api-keys)
- A model that supports structured outputs (e.g. `gpt-4o-2024-08-06` or later)

### Installation

```bash
git clone https://github.com/leeroopedia/workflow-openai-openai-node-structured-output-parsing.git
cd workflow-openai-openai-node-structured-output-parsing
npm install
```

### Set your API key

```bash
export OPENAI_API_KEY="sk-..."
```

### Basic Usage

```bash
# Non-streaming math problem solving
npx ts-node src/examples/basic_parsing.ts

# With a custom problem
npx ts-node src/examples/basic_parsing.ts --problem "solve 3x - 7 = 14"

# Streaming with progressive output
npx ts-node src/examples/streaming_parsing.ts

# Using the Responses API
npx ts-node src/examples/responses_api_parsing.ts

# Entity extraction from text
npx ts-node src/examples/entity_extraction.ts --text "Apple was founded by Steve Jobs in 1976."
```

---

## Project Structure

```
workflow-openai-openai-node-structured-output-parsing/
├── README.md
├── package.json
├── tsconfig.json
├── config/
│   └── default.json              # Default model and parameter settings
├── src/
│   ├── index.ts                  # Public API exports
│   ├── schemas/                  # Zod schema definitions
│   │   ├── index.ts
│   │   ├── math_response.ts      # Step-by-step math solving schema
│   │   └── entity_extraction.ts  # Named entity extraction schema
│   ├── parsing/                  # OpenAI API integration
│   │   ├── index.ts
│   │   ├── client.ts             # OpenAI client factory
│   │   ├── chat_completions.ts   # Chat Completions parse() wrapper
│   │   ├── responses_api.ts      # Responses API parse() wrapper
│   │   └── streaming.ts          # Streaming parse with callbacks
│   └── examples/                 # Runnable example scripts
│       ├── basic_parsing.ts      # Non-streaming Chat Completions
│       ├── streaming_parsing.ts  # Streaming with delta callbacks
│       ├── responses_api_parsing.ts  # Responses API usage
│       └── entity_extraction.ts  # Practical entity extraction
└── .gitignore
```

**Why this structure?**

The code is organized by responsibility: `schemas/` contains the data shape definitions (Step 1 of the workflow), `parsing/` contains the API integration logic (Steps 2-4), and `examples/` provides runnable entry points. This separation makes it easy to add new schemas or swap between APIs without modifying unrelated code.

---

## How It Works

The workflow follows four steps, matching the OpenAI SDK's structured output pipeline:

### Step 1: Define a Zod Schema

```typescript
import { z } from 'zod';

const MathResponseSchema = z.object({
  steps: z.array(z.object({
    explanation: z.string(),
    output: z.string(),
  })),
  final_answer: z.string(),
});
```

### Step 2: Create a Response Format

The SDK converts your Zod schema to JSON Schema and wraps it in the format the API expects.

```typescript
import { zodResponseFormat } from 'openai/helpers/zod';

// For Chat Completions API
const format = zodResponseFormat(MathResponseSchema, 'math_response');

// For Responses API
import { zodTextFormat } from 'openai/helpers/zod';
const textFormat = zodTextFormat(MathResponseSchema, 'math_response');
```

### Step 3: Call the Parsing Endpoint

```typescript
// Chat Completions API
const completion = await client.chat.completions.parse({
  model: 'gpt-4o-2024-08-06',
  messages: [
    { role: 'system', content: 'You are a helpful math tutor.' },
    { role: 'user', content: 'solve 8x + 31 = 2' },
  ],
  response_format: zodResponseFormat(MathResponseSchema, 'math_response'),
});

// Responses API
const response = await client.responses.parse({
  model: 'gpt-4o-2024-08-06',
  input: 'solve 8x + 31 = 2',
  text: { format: zodTextFormat(MathResponseSchema, 'math_response') },
});
```

### Step 4: Consume the Parsed Output

```typescript
// Chat Completions -- access via message.parsed
const message = completion.choices[0]?.message;
if (message?.parsed) {
  console.log(message.parsed.steps);       // Step[] (typed!)
  console.log(message.parsed.final_answer); // string
}

// Responses API -- access via output_parsed
console.log(response.output_parsed?.final_answer);
```

---

## Configuration

### Key Parameters

| Parameter | Description | Default |
|-----------|-------------|---------|
| `model` | OpenAI model ID (must support structured outputs) | `gpt-4o-2024-08-06` |
| `temperature` | Sampling temperature (0 = deterministic) | `0` |
| `max_tokens` | Maximum response tokens | `4096` |
| `OPENAI_API_KEY` | Environment variable for API authentication | (required) |

### Using the Helper Functions

The `parsing/` module exposes high-level wrappers that handle the full pipeline:

```typescript
import { createClient, parseWithChatCompletions } from './src';
import { MathResponseSchema } from './src/schemas';

const client = createClient();

const result = await parseWithChatCompletions(
  client,
  MathResponseSchema,
  'math_response',
  {
    model: 'gpt-4o-2024-08-06',
    systemPrompt: 'You are a helpful math tutor.',
    userMessage: 'solve 8x + 31 = 2',
  },
);

// result.parsed is typed as MathResponse | null
// result.refusal is string | null (if model refused)
// result.raw is the raw JSON string
```

### Streaming

```typescript
import { createClient, streamWithChatCompletions } from './src';
import { MathResponseSchema } from './src/schemas';

const client = createClient();

await streamWithChatCompletions(
  client,
  MathResponseSchema,
  'math_response',
  { model: 'gpt-4o-2024-08-06', userMessage: 'solve 2x + 5 = 11' },
  {
    onDelta: (snapshot, partial) => {
      // `partial` is incrementally parsed as JSON arrives
      console.log('Partial:', partial);
    },
    onDone: (parsed) => {
      console.log('Final:', parsed?.final_answer);
    },
  },
);
```

---

## Adding Your Own Schemas

1. Create a new file in `src/schemas/`:

```typescript
// src/schemas/my_schema.ts
import { z } from 'zod';

export const MySchema = z.object({
  field1: z.string(),
  field2: z.number(),
  items: z.array(z.object({
    name: z.string(),
    value: z.boolean(),
  })),
});

export type MyType = z.infer<typeof MySchema>;
```

2. Re-export from `src/schemas/index.ts`

3. Use with any of the parsing functions:

```typescript
const result = await parseWithChatCompletions(client, MySchema, 'my_schema', {
  model: 'gpt-4o-2024-08-06',
  userMessage: 'Generate data matching the schema...',
});
```

---

## References

- [OpenAI Structured Outputs Guide](https://platform.openai.com/docs/guides/structured-outputs)
- [OpenAI Node.js SDK](https://github.com/openai/openai-node)
- [Zod Documentation](https://zod.dev/)
- [OpenAI API Reference](https://platform.openai.com/docs/api-reference)

---

## License

MIT
