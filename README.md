# RewardVane plugins

Credit and payment cards with their sources, in the AI assistant you already use: look a card up, compare cards, see which card pays most on a purchase, and, once you connect your account, read your own cards and what is due.

Every figure comes from the RewardVane card library with the page it was taken from and the day it was checked. Rewards are worked out by fixed, published rules, never by the assistant.

## What is inside

| | What it is | Sign-in |
|---|---|---|
| `rewardvane-library` | The card library: cards, fees, perks, offers, rotating categories, points programmes, travel SIMs, cashback rates and which card pays most. `https://rewardvane.com/api/public/mcp` | None |
| `rewardvane` | Your own cards: what is left to use, offers, dates coming up and the card to use for a kind of spending. `https://rewardvane.com/api/connector/mcp` | Your RewardVane account, then allow it in the app |
| Skills | `card-library`, `which-card`, `my-cards`: which tool answers which question | — |

In assistants that show apps, the ranking, the card sheet and your overview appear beside the answer: expand a card, open its page, or ask a follow-up with a tap.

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

DeepSeek Harness gets the card library and its two skills.

**ChatGPT, the Claude app, the Gemini app and other MCP clients**

Add `https://rewardvane.com/api/public/mcp` as a custom MCP server or connector (no sign-in). Add `https://rewardvane.com/api/connector/mcp` the same way for your own cards; it asks you to sign in.

Step-by-step for each assistant, with copy buttons: https://rewardvane.com/download/plugins

## Your data

- The card library needs no account and stores nothing about what you ask.
- Your own cards are read only after you sign in, choose what to share, and allow it in the RewardVane app on your phone. Balances, transactions and card numbers are never shared. You can revoke access at any time.
- The one thing the connection can do besides reading is suggest a calendar memo, which waits until you confirm it on your phone.

Privacy policy: https://rewardvane.com/privacy · Terms: https://rewardvane.com/terms

## Help

Questions and problems: https://rewardvane.com/contact. Security reports: see [SECURITY.md](SECURITY.md).

## Licence

The manifests and skills in this repository are under the [MIT licence](LICENSE). The RewardVane name and logo are trademarks of their owner and are not covered by it.
