# RewardVane for DeepSeek Harness

Credit and payment cards with their sources, inside DeepSeek Harness: look up a card in full, compare cards side by side, rank which card pays the most for a purchase, and read your authorized account workspace after connecting your RewardVane account.

Every fee, rate, perk and offer comes from the RewardVane card library with the page it was taken from and the day it was checked. Rewards are worked out by fixed, published rules rather than estimated by the assistant.

## What you can ask

- “Tell me about the Capital One Venture X: its annual fee, how it earns and the perks it lists.”
- “Compare the Chase Sapphire Reserve and the Amex Platinum side by side.”
- “Which card pays the most for a 120 USD dinner?”
- “What are this quarter's rotating bonus categories, and when must I activate them?”
- “When do Marriott Bonvoy points expire?”
- “Show my RewardVane workspace.”

## Included in this bundle

| Component | What it provides | Sign-in |
|---|---|---|
| `rewardvane-library` | Public card library (`https://rewardvane.com/api/public/mcp`): cards, fees, perks, offers, rotating categories, points programmes, travel SIMs, cashback rates and purchase ranking. | None |
| `rewardvane` | Personal connector (`https://rewardvane.com/api/connector/mcp`): your shared cards, accounts, benefits, offers, deadlines and personal purchase comparisons. | Explicit OAuth in the DeepSeek Harness MCP manager, then confirm in the RewardVane app on your phone |
| Skills | `get-started`, `card-library`, `which-card`, `my-cards`, bundled with the package and registered in DeepSeek Harness | — |
| Browser UI (`dsh.client`) | Main workbench with Today, Tools, Offers and Accounts modes, a left-sidebar RewardVane entry, a right-sidebar tab and structured tool-result views for rankings, card sheets, overviews, workspaces and task preparation. Uses DeepSeek Harness navigation when available and holds no key and makes no network request on its own. | Works before and after sign-in |
| Plugin metadata | Localized `locale/*.json` metadata and this bilingual-friendly guide for the Plugins detail page | — |

## Connect your own cards

The public card library works immediately with no account or key. To connect your personal workspace:

1. Open **Plugins → RewardVane** (or the MCP manager) in DeepSeek Harness.
2. Start sign-in for `rewardvane` and choose the read scopes you want to share.
3. Approve the exact connection in the RewardVane app on your phone.

Until you approve the connection on your phone, personal tools are unavailable and the assistant should say so rather than substituting the public library. You can disconnect or revoke access at any time from DeepSeek Harness or RewardVane account settings.

## Tool-result views

The browser half registers a view for each RewardVane wire tool name under `tool.call.toolview`:

- Public library: `best_card_for_purchase`, `top_cards_for_purchase`, `get_card`, `compare_cards`, `prepare_purchase`, `find_cards`, `find_benefits`, `find_offers`, `point_values` and `annual_fee_value`.
- Personal workspace: `compare_purchase`, `get_workspace`, `get_overview`, `get_next_actions`, `prepare_task` and `get_status`.

Views display only the structured answer already returned by the host. They do not call tools, start OAuth, read or store credentials, persist personal data or make background requests.

## Updates

Check for updates in the same DeepSeek Harness profile and package source. Install the newer bundle version in that profile and restart DeepSeek Harness when the manager prompts you. This package declares its validated Harness version range in `engines.dsh`; do not bypass a compatibility refusal.

## Privacy and data

- Public library lookups require no account. Keep private account details out of public questions.
- Personal reads require explicit OAuth authorization and phone approval, and exclude bank balances, transactions, card numbers, phone numbers, precise locations and credentials.
- Where supported and separately authorized, activity or memo suggestions are sent to your phone for review before saving and never enroll you with an issuer. Pending, refused, expired or conflicting suggestions are not saved changes.
- The bundle holds no connection key, token or request header. Personal access goes only through DeepSeek Harness's explicit MCP OAuth flow.

Privacy policy: `https://rewardvane.com/privacy` · Terms: `https://rewardvane.com/terms` · Support: `https://rewardvane.com/contact`

Version 0.0.7.
