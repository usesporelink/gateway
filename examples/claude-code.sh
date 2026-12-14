#!/usr/bin/env sh
# Claude Code through the gateway. The short way:
#   sporelink claude --model anthropic/claude-sonnet-5.5
# The long way, with a key of your own (sporelink keys add coding):
export ANTHROPIC_BASE_URL=http://127.0.0.1:8377
export ANTHROPIC_AUTH_TOKEN="$SPORELINK_API_KEY"
export ANTHROPIC_API_KEY=""
exec claude --model anthropic/claude-sonnet-5.5 "$@"
