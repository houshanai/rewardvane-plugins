# Changelog

## 0.0.8

- Added a visible DeepSeek Harness left-sidebar entry (`sidebar.panellist`) paired with a full-column RewardVane panel (`main`) so the RewardVane starter pane is immediately accessible from the main navigation rail before and after sign-in, alongside the right-sidebar Guide tab (`sidebar.right.pane.tab` and `sidebar.right.pane.tab.title`).
- Aligned DeepSeek Harness keyed slot descriptors (`main`, `sidebar.right.pane.tab`, `sidebar.right.pane.tab.title`, `tool.call.toolview`) and `dsh.client.inject` (`@deepseek-ai/dsh-client-ui-layout`, `@deepseek-ai/dsh-client-ui-sidebar`, `@deepseek-ai/dsh-client-ui-sidebar-right`, `@deepseek-ai/dsh-client-ui-tool`) with the DeepSeek Harness `0.3.x` client module contract.
- Replaced the shared multi-host README inside the DeepSeek Harness bundle (`package/README.md` and `.dsh-plugin/README.md`) with a dedicated DeepSeek Harness–only description and localized `locale/*.json` metadata so other AI host plugins are no longer mixed into the Harness plugin detail page.
- Added a non-empty `docs/DETAIL.md` under the package for the DeepSeek Harness plugin detail page and pointed every `locale/*.json` `meta.detail` at it, so Harness loads the localized metadata and dedicated Harness-only guide without falling back to a root-level README.
- Moved to strict per-host documentation: `DSH-README.md`, each `openai` README and every mine/harness-specific manifest stay dedicated to their host, while the universal and GitHub README separate host install and update instructions instead of mixing features.
- Expanded the browser client views and starter panel (dark/light parity, clearer public versus personal states, step-by-step connect guidance, explicit no-leader/error/partial messages, DeepSeek Harness `ToolResultNode.content` parsing) and added per-host isolation assertions to the unit tests.
- Aligned manifests with 2026 host contracts: DSH package docs and locale exports, Claude Code support/terms URLs, Codex marketplace policies and OpenAI directory copy.

## 0.0.7

- Switched every host package to the white-background RewardVane logo (`assets/icon.png`, 512×512 PNG) for DeepSeek Harness, OpenAI/ChatGPT, Codex, Claude Code, Antigravity and Gemini CLI.
- Fixed DeepSeek Harness plugin metadata resolution: the bundle and repository `package.json` now export `./package.json` and `./icon` and declare the sidebar-right and tool client packages in `dsh.client.inject`, so Harness renders the plugin icon instead of dropping it with `ERR_PACKAGE_PATH_NOT_EXPORTED`.
- Fixed DeepSeek Harness client registration: the right-sidebar tab type is registered in `ctx.sidebarRightTabs` with the package id and a Guide entry, the pane body uses the same id as its key, and tool views are keyed by the real MCP wire names (`mcp__rewardvane-library__*` and `mcp__rewardvane__*`) with prefixed name normalization and the inline pinwheel glyph.
- Tightened guided purchase preparation so confirmed online-only platforms, portals, streaming services and travel portals offer only Online and Mobile wallet payment channels instead of an in-store choice, derived from the shared brand directory rather than merchant-specific rules.

## 0.0.6

- Added a lightweight, credential-free DeepSeek Harness browser client (`dsh.client` with `exports["./client"]`): a right-sidebar RewardVane starter pane available before and after sign-in with quick prompts, card-library starters and explicit MCP OAuth guidance, plus structured tool-result views for purchase rankings, card details, personal workspaces, overviews and task preparation. The client holds no key, makes no network request on its own and never bypasses the DSH MCP manager's explicit OAuth flow.
- Declared the Skybridge/Apps SDK compatibility resource alias (`text/html+skybridge`) beside the MCP Apps resource (`text/html;profile=mcp-app`), with `openai/outputTemplate` pointing at the alias, `_meta.ui.visibility` for model and app use, `openai/widgetAccessible`, `openai/widgetPrefersBorder`, `openai/widgetDescription` and tool invocation status text, so ChatGPT, Claude, Grok Bot and Muse all render the interactive views.
- Extended the view runtime to hydrate synchronously from `window.openai` and `openai:set_globals` as well as the standard MCP Apps handshake, including stringified and `structuredContent`-wrapped ChatGPT outputs, and to answer a legacy `openai/callTool` probe without ever calling tools itself. Refined card, ranking, overview and workspace styling for clear hierarchy, dark and light parity, narrow layouts and accessible focus states.
- Verified the Claude Code workspace pane against the latest mod interfaces: explicit numbered tab and refresh hotkeys, local-only redraws after one authorized reading, clear refusal states and no timers, persistence or network calls in the bundle. Kept the plugin version at 0.0.6 across all host manifests and the public plugin repository.

## 0.0.5

- Purchase rankings now lead with one row per product in the public library and one row per actual held account in the personal comparison, without merging membership, caps or registration across accounts: the highest attainable `ranking_value` for the chosen preference and `ranking_mode`, with the same path, deciding rule, extras and required conditions; `base_net` is the regular base value, not an ordinary-member promotional tier, and is shown with the confirmed `net` only as secondary comparisons, with an ordinary tier side by side only when the service returns one. Switching cash, airline, hotel, travel or both re-ranks from the tool without changing earned units, conditions or fees. An omitted personal preference is left unset so the service uses a fresh authorized app preference or its own default instead of a cash value filled in for you.
- Clarified checkout facts: merchant category, checkout channel and wallet or platform are independent. An in-app mobile-wallet payment such as Apple Pay inside an app is not assumed to be an in-store card-present payment from a dining category, nor excluded merely for being in-app; the tool's conditions decide. Confirming that a payment was made does not mean a reward has been earned or credited.
- Clarified membership-tier handling: an unknown tier shows only a conditional upper bound, and a tier known to be insufficient does not recommend the higher-tier path.
- Clarified personal data use: assistants read only authorized facts, ask for missing facts, and synchronize or save records only when the person explicitly requests and confirms it through tools that actually support the action. They never enroll with a bank or upgrade membership on the person's behalf.
- Updated the `which-card` and `my-cards` skills for the current `value_preference`, `ranking_mode` and `valuation_tier` schemas, including one-at-a-time condition questions, non-cash third-party valuation notes and one-row-per-product ranking presentation.
- Kept a confirmed shop's directory default category: once a merchant matches `find_merchant` (for example Meituan or its local Chinese name), the agent must not override its default `kind` unless the person explicitly stated a different category. Answers now lead with one headline figure per card (`ranking_value` under the active `ranking_mode`) and compress confirmed and base figures into one brief parenthetical.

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
