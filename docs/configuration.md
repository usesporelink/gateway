# Configuration

The gateway keeps everything in one folder on your computer, `~/.sporelink`. Nothing else is stored anywhere.

## Files

| File | What is in it |
|---|---|
| `config.json` | Your OpenRouter key, the gateway defaults and your local keys. Written with mode `600` (only your user can read it) in a folder with mode `700`. |
| `usage.jsonl` | One line per request: time, key, model, provider, status, tokens, cost and duration. Never the prompt or the answer. |
| `gateway.log` | What `sporelink start --detach` prints, since it has no terminal. |
| `gateway.pid` | The process ID of a detached gateway, so `sporelink stop` can find it. |

Move the folder with `SPORELINK_HOME`, for example per project: `SPORELINK_HOME=./.sporelink sporelink start`.

## Environment variables

| Variable | Default | What it does |
|---|---|---|
| `OPENROUTER_API_KEY` | none | Use this OpenRouter key instead of the one saved by `sporelink login`. Handy in CI or a container. |
| `SPORELINK_HOME` | `~/.sporelink` | Where config, usage log and gateway log live. |
| `SPORELINK_KEY` | `default` | Which local key `sporelink claude` and `sporelink codex` use. Created if it does not exist. |
| `SPORELINK_UPSTREAM` | `https://openrouter.ai/api` | Where requests go. The tests point it at a local stand-in. |
| `SPORELINK_RPC` | `https://rpc.mainnet.chain.robinhood.com` | The Robinhood Chain RPC that `chain` and `usdg` read. |

## config.json

You rarely need to edit it by hand: `login`, `keys add` and `keys rm` write it for you. The fields:

```jsonc
{
  "port": 8377,                 // sporelink start --port
  "host": "127.0.0.1",          // sporelink start --host
  "route": "balanced",          // default route: balanced, price, speed or latency
  "private": false,             // default privacy for keys without their own setting
  "upstreamKey": "sk-or-...",   // your OpenRouter key, from sporelink login
  "keys": [
    {
      "name": "my-agent",
      "key": "sl-...",          // what the tool sends as its API key
      "route": "price",         // null: use the default route
      "budget": 2,              // US dollars per UTC day, 0: no limit
      "private": true,          // optional
      "models": ["deepseek/deepseek-v4.1-flash"],   // optional allowlist
      "providers": ["deepinfra"],                    // optional allowlist, OpenRouter provider slugs
      "created": 1765700000000
    }
  ]
}
```

`--port`, `--host`, `--route` and `--private` on `sporelink start` apply to that run only; they are not saved.

## How routing is applied

For each request the gateway picks the key's own route, or else the default, and adds OpenRouter provider preferences to the request body:

| Route | Sent to OpenRouter |
|---|---|
| `balanced` | nothing, so OpenRouter weighs price, throughput, latency and uptime itself |
| `price` | `"provider": { "sort": "price" }` |
| `speed` | `"provider": { "sort": "throughput" }` |
| `latency` | `"provider": { "sort": "latency" }` |
| private key | adds `"data_collection": "deny", "zdr": true` |
| `--providers` | adds `"only": [ ... ]` |

If your own request already has a `provider` object, the gateway leaves it exactly as you sent it.

## Budgets

A key's daily budget adds up the `cost` that OpenRouter reports with each answer, from midnight UTC. On Chat Completions and Completions the gateway asks OpenRouter to include usage, so the cost is always there. If an answer arrives without a cost, the request is still logged, without one, and does not count toward the budget. Once a key has spent its budget, its requests get HTTP 402 until the next UTC day.

## usage.jsonl

Each line is one JSON object. For example:

```json
{"t":1765700000000,"key":"my-agent","path":"/v1/chat/completions","model":"deepseek/deepseek-v4.1-flash","served":"deepseek/deepseek-v4.1-flash","provider":"DeepInfra","status":200,"in":412,"out":96,"cost":0.0000776,"ms":1830,"route":"price","private":false}
```

| Field | Meaning |
|---|---|
| `t` | Time the request finished, in milliseconds since 1970 |
| `key` | Local key name |
| `path` | Endpoint called |
| `model` | Model the client asked for |
| `served` | Model OpenRouter reports it used |
| `provider` | Provider that served it |
| `status` | HTTP status returned |
| `in`, `out` | Input and output tokens |
| `cost` | US dollars, as reported by OpenRouter |
| `ms` | Total time including streaming |
| `route`, `private` | Routing applied |

`sporelink usage` summarises this file; `sporelink usage --json` prints the rows.
