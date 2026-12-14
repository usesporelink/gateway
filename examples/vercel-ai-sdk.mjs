// npm i ai @ai-sdk/openai-compatible
// export SPORELINK_API_KEY=sl-...   (from: sporelink keys add my-app)
import { createOpenAICompatible } from '@ai-sdk/openai-compatible';
import { generateText } from 'ai';

const sporelink = createOpenAICompatible({
  name: 'sporelink',
  baseURL: 'http://127.0.0.1:8377/v1',
  apiKey: process.env.SPORELINK_API_KEY,
});

const { text } = await generateText({
  model: sporelink('deepseek/deepseek-v4.1-flash'),
  prompt: 'Explain what a local AI gateway does, in one sentence.',
});
console.log(text);
