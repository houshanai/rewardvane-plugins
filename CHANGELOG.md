# Changelog

## 0.0.3

- Clarified multi-turn corrections: changed purchase, object, route or account facts retire dependent self-reports and conditional evidence, while unchanged values and independent preferences are not discarded.
- Clarified held-card preferences: an authorized fresh preference context informs the personal comparison, but missing or stale preferences are not treated as a choice and never cross into public calls.
- Clarified activity registration outcomes and workspace labels. Pending, refused, expired and conflicting suggestions are not saved changes; applied and undone receipts are phone user records, never issuer confirmation.
- Made unavailable servers, tools and inputs explicit stopping conditions rather than reasons to substitute broader reads.
- Added setup guides for Hermes Agent, Grok Bot, ChatGPT and dots, Muse and Muse Code. The guides identify which options depend on your account.
- Documented the Gemini CLI browser and loopback OAuth boundary; its existing streamable-HTTP manifest shape stays aligned with the validated Gemini CLI 0.74.0 format.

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
