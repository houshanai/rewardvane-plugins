# Changelog

## 0.0.2

- Added connection guidance and multi-step questions for purchases, benefits, deadlines and other personal tasks. Skills check the available tools and inputs before using them.
- Added a Claude Code workspace command for hosts with mod support and a personal connection for DeepSeek Harness. Opening the pane requires the workspace tool. Filters and tabs reuse that answer.
- Kept charge market, merchant location and card issue market separate. The assistant asks about missing conditions and avoids declaring a winner from partial results.
- Added channel-specific update instructions. Version checks use only the public library when supported.
- Added guidance for reviewing activity records on your phone. Activity suggestions require a compatible connector, phone app and separate permission. Installing the plugin does not update those services or register you with an issuer.

## 0.0.1

- The card library (`rewardvane-library`) and your own cards (`rewardvane`) as one plugin for Claude Code, Codex and Gemini CLI, and a DeepSeek Harness bundle with the card library.
- Skills: `card-library`, `which-card`, `my-cards`.
- In assistants that show apps: the ranking for a purchase, the card sheet and comparisons, and your overview beside the answer.
