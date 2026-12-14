---
name: which-card
description: Answer "which card should I use for this purchase?" with the RewardVane card library. Works a purchase through the cards the person names, or ranks every card in the library, by fixed published rules, and says which line decided it and what would pay more.
---

# Which card for this purchase

Uses the `rewardvane-library` server. It needs no account. Read the rules in the `card-library` skill first: figures come from the tools, with their dates.

## Tools

| Tool | For |
|---|---|
| `find_merchant` | What kind of purchase a named shop or web address is, and where it charges. |
| `find_cards` | The ids of the cards the person names. |
| `best_card_for_purchase` | Works one purchase through the named cards and ranks them. |
| `top_cards_for_purchase` | Ranks every card in the library for one purchase when no card is named. |
| `get_card` | A card's own terms, to say whether it is open to the person. |
| `find_cashback_rates` | What cashback portals show for a shop, kept apart from card rewards. |

## Steps

1. **The purchase.** You need an amount (a string such as `"120"`), its ISO currency, and when known: what it is (`kind`), at home or abroad (`place`), and how it is paid (`platform`). If the person named a shop, call `find_merchant` and use its `kind`; use `place: "overseas"` when the shop charges in another market than the card. If `kind` is null the shop sells many kinds: ask what is being bought. If the shop is not found, ask; never guess.
2. **The cards.**
   - The person named cards: call `find_cards` for each and ask when a name matches several. Then call `best_card_for_purchase` with `card_ids` and the purchase.
   - No cards named: call `top_cards_for_purchase` with the purchase (and `market` when known). Then say which of the top cards are open to the person; the library cannot know, so use `get_card` for the issuer's terms and ask.
3. **The answer.** Say the best card and its `net`, the line that decided it (`decided_by`) and the gap to the next (`lead_over_next`).
   - A `would_pay_more_if` line counts only once the person has done the step it asks first (`asks_first`). Ask whether they have; it is not in `net`.
   - Name a promotion with the day it ends (`runs_until`). If `sign_up_closed` is true, say it has closed instead of suggesting it.
   - Points and miles are valued into `net` and also come back as a count with what they are worth. Say both; never convert them yourself.
   - `not_counted.needs_more` says how many cards would pay if the purchase said more. Ask for that rather than guessing.
4. **Cashback portals** only when asked: `find_cashback_rates` gives each portal's own words, the day it was read and the page. Say the day, say portals change their rates, and never add a portal rate to a card's figure.

## Do not

- Do not estimate a reward the tools did not give.
- Do not guess which cards the person holds. Ask, or use the `my-cards` skill if their account is connected.
- Do not call a card "the best card" without the purchase it was worked out for.

## How to say it

(Made-up figures.) "For 120 USD of dining, the Gold card pays most: 4.80 USD against 2.40 on the other card, by the library's rules as checked on 2026-10-14."

If the assistant shows the ranking beside your answer, the person already sees every card and figure: name the best card, the line that decides it and what would pay more, in a sentence or two.
