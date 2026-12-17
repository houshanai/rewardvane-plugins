# RewardVane plugins

Credit and payment cards with their sources, in the AI assistant you already use: look a card up, compare cards, see which card pays most on a purchase, and, once you connect your account, read your own cards and what is due.

Every figure comes from the RewardVane card library with the page it was taken from and the day it was checked. Rewards are worked out by fixed, published rules, never by the assistant.

## What is inside

| | What it is | Sign-in |
|---|---|---|
| `rewardvane-library` | The card library: cards, fees, perks, offers, rotating categories, points programmes, travel SIMs, cashback rates and which card pays most. `https://rewardvane.com/api/public/mcp` | None |
| `rewardvane` | Your shared cards, benefits, offers and dates. Additional account views and purchase comparisons depend on available tools. `https://rewardvane.com/api/connector/mcp` | Your RewardVane account, then allow it in the app |
| Skills | `get-started`, `card-library`, `which-card`, `my-cards`: which tool answers which question | — |

When supported, the assistant can show a card or a ranking beside the answer. In Claude Code with mod support, run `/rewardvane-workspace` to request one personal reading. This requires the server’s `get_workspace` tool. Switching tabs uses the same reading.

## Install

**Claude Code**

```
/plugin marketplace add houshanai/rewardvane-plugins
/plugin install rewardvane@rewardvane
```

**Codex**

```
codex plugin marketplace add houshanai/rewardvane-plugins
```

Then open `/plugins` and install RewardVane.

**Gemini CLI**

```
gemini extensions install https://github.com/houshanai/rewardvane-plugins
```

**DeepSeek Harness**

```
dsh plugin --profile web add github:houshanai/rewardvane-plugins
```

DeepSeek Harness gets both servers and all skills. The personal server appears in its MCP manager; authorize it explicitly there before any personal tool can connect.

**ChatGPT, the Claude app, the Gemini app and other MCP clients**

Add `https://rewardvane.com/api/public/mcp` as a custom MCP server or connector (no sign-in). Add `https://rewardvane.com/api/connector/mcp` the same way for your own cards; it asks you to sign in.

Step-by-step for each assistant, with copy buttons: https://rewardvane.com/download/plugins

## Availability

Version 0.0.2 adds guidance for multi-step tasks. Your host, the connected server, the phone app and your permissions determine which tools and views you can use. Updating this package alone cannot enable account features or change calculation rules. If a tool is missing, refresh your host’s tool list and check the connection. The assistant should explain which part it can verify.

## Updates

Ask “Check for RewardVane plugin updates”. If the server supports version checks, the assistant can compare this package with its own channel. Otherwise check the installed version in the host against the same source. Website downloads and Git releases can differ. No wallet access is needed. Card data and calculations run on the server. Refresh the host’s tool list when tools change and review any new permissions separately.

In Claude Code, enable auto-update in the RewardVane marketplace settings or run `claude plugin update rewardvane@rewardvane`. For a Git install in Gemini CLI, opt into `--auto-update` when installing or run `gemini extensions update rewardvane`. For a local Gemini install, refresh the original folder first. Restart Gemini CLI after updating. In Codex, `codex plugin marketplace upgrade rewardvane` refreshes the Git marketplace. Check the installed version in `/plugins`. In DeepSeek Harness, keep the same profile and package source.

## Your data

- Public library questions need no account. Keep private account details out of them.
- Your own cards are read only after you sign in, choose what to share, and allow it in the RewardVane app on your phone. Balances, transactions, card numbers, phone numbers, precise places and credentials are never shared. You can revoke access at any time.
- Where supported and separately authorized, you can send a suggestion for a memo or an activity record to your phone. Review it there before saving. Recording a status does not enroll you with the issuer.

Privacy policy: https://rewardvane.com/privacy · Terms: https://rewardvane.com/terms

## Help

Questions and problems: https://rewardvane.com/contact. Security reports: see [SECURITY.md](SECURITY.md).

## Licence

The manifests and skills in this repository are under the [MIT licence](LICENSE). The RewardVane name and logo are trademarks of their owner and are not covered by it.
