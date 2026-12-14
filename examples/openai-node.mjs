// npm i openai
// export SPORELINK_API_KEY=sl-...   (from: sporelink keys add my-script)
import OpenAI from 'openai';

const client = new OpenAI({ baseURL: 'http://127.0.0.1:8377/v1', apiKey: process.env.SPORELINK_API_KEY });

const reply = await client.chat.completions.create({
  model: 'deepseek/deepseek-v4.1-flash',
  messages: [{ role: 'user', content: 'Explain what a local AI gateway does, in one sentence.' }],
});
console.log(reply.choices[0].message.content);
