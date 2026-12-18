# Changelog

## 0.0.4

- Added Google Antigravity installation guidance for the portable Agent Plugins package, including local validation, discovery checks and the remaining OAuth boundary.
- Updated Google host selection guidance: free, Google AI Pro and Google AI Ultra terminal users are directed to Antigravity, while Gemini CLI guidance is limited to accounts it still serves.
- Corrected plugin update guidance. Claude Code updates are reloaded explicitly, Codex refreshes the marketplace and reinstalls because it has no separate plugin-update subcommand, and Antigravity Git or local installs are reinstalled when a newer package is available.
- Made the Claude Code hooks manifest explicit for Gemini CLI hook discovery. Gemini accepts the extension without treating the Claude mod metadata as a broken Gemini hook configuration.
- Declared the Harness manifest format, validated Harness range and bundled display icon in the Harness package. The manager can reject an incompatible Harness instead of loading an untested bundle.
- Updated point-value wording for governed programme-level rows and fixed-redemption routes. Assistants report the server's exact per-unit and total values and never recalculate, convert units or infer card earning and transfer eligibility from them.
- Made card-and-programme link pagination explicit. A non-null `next_offset` means there are more rows for the same filters, not that the first page was the whole set.
- Added separate Muse custom connector requests for public lookups and optional personal access. Updated Hermes, Grok Bot and ChatGPT/dots guidance for shared accounts and sign-in.
- Personal comparisons can ask for a missing balance or redemption condition one question at a time. You can skip a question and still see the current recommendation, with possible extra rewards shown separately.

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
