# pip install anthropic
# export SPORELINK_API_KEY=sl-...   (from: sporelink keys add my-script)
import os

import anthropic

client = anthropic.Anthropic(base_url="http://127.0.0.1:8377", api_key=os.environ["SPORELINK_API_KEY"])

message = client.messages.create(
    model="anthropic/claude-haiku-5.5",
    max_tokens=300,
    messages=[{"role": "user", "content": "Explain what a local AI gateway does, in one sentence."}],
)
print(message.content[0].text)
