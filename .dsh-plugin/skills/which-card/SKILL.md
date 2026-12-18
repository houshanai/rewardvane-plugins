---
name: which-card
description: Answer "which card should I use for this purchase?" with the RewardVane card library. Works a purchase through the cards the person names, or ranks every card in the library, by fixed published rules, and says which line decided it and what would pay more.
---

# Which card for this purchase

For a personal purchase, use the `my-cards` skill and its authorized `compare_purchase` workflow first. If access is missing, explain how to connect or ask for named cards. Never substitute the library winner for a wallet result. If the intended scope is unclear, ask.

Uses the `rewardvane-library` server. It needs no account. Read the rules in the `card-library` skill first: figures come from the tools, with their dates.

## Tools

| Tool | For |
|---|---|
| `prepare_purchase` | Free structured preparation: confirmed facts, the next question, real choices, and the exact strict tool input once enough is known. |
| `find_merchant` | What kind of purchase a confirmed shop or web address is, and the merchant facts eligibility rules may use. |
| `find_cards` | The ids of the cards the person names. |
| `best_card_for_purchase` | Works one purchase through the named cards and ranks them. |
| `top_cards_for_purchase` | Ranks every card in the library for one purchase when no card is named. |
| `get_card` | A card's own terms, to say whether it is open to the person. |
| `find_cashback_rates` | What cashback portals show for a shop, kept apart from card rewards. |

## Check available inputs

Use the host’s current tool list and input schemas. When preparation is unavailable, ask for one missing fact at a time in conversation. Keep corrections and allow cancellation. If the strict tool cannot express a required fact, stop and explain the gap. In particular, never replace a charge region with one relative place for cards from different markets. Without evidence of full coverage and a unique leader, describe only the supported comparison. For wallet payments, check whether the result accounts for the wallet fee. An omitted fee is unknown. Never deduct it yourself.

## Steps

1. **Preparation.** When any purchase fact is missing, uncertain, corrected or ambiguous, call `prepare_purchase` first when available. It is free and sessionless. Return to it with the exact `draft` it returned plus one structured `reply` for a choice, text, `unsure`, `cancel` or `revise`; never invent the missing fact or silently correct a merchant. When its status is `ready`, execute only the strict tool and input it names. In a host without clickable choices, read the question and choices as text; `unsure` means unknown, not zero. Preparation never reads or charges personal data. A correction to the merchant, amount, currency, date, platform, channel, charge region or candidate cards is a revision of the returned draft: re-enter preparation and do not carry old activity self-reports or conditional evidence into the changed purchase. An unchanged value or evidence supplied in the same turn is not stale; cancellation clears the draft.
2. **The purchase.** You need an amount (a string such as `"120"`), its ISO currency, and when known: what it is (`kind`), how it is paid (`platform` and `channel`), and where it is actually charged (`charge_region`). `merchant` is only a confirmed shop identity: the server may use the directory's confirmed kind or debit market as defaults and labels them as merchant-derived, while `merchant_region` is merchant eligibility, not the debit place and never a card's issuing market. Use `place` only when the person truly means the same card-relative override for every candidate. If `place` and `charge_region` would both be needed, ask which fact they mean; do not send both.
3. **The merchant.** If the person named a shop, call `find_merchant` and use only an exact confirmed result. Treat its `kind` as a default only when the purchase kind was not said. Never infer a posted MCC from the shop or category. A confirmed `charges_in` becomes the debit-place default unless `charge_region` says otherwise. A null kind means the shop sells many kinds: ask what is being bought. If the shop is not found or the name is uncertain, ask; never guess geography, merchant kind or issuing market.
4. **The cards.**
   - The person named cards: call `find_cards` for each and ask when a name matches several. Then call `best_card_for_purchase` with `card_ids` and the purchase.
   - Public comparison with no cards named: call `top_cards_for_purchase` with the purchase. Use `market` only when the person explicitly asks for cards issued in that market, never because of the merchant, currency or charge place. Then say which of the top cards are open to the person; the library cannot know, so use `get_card` for the issuer's terms and ask.
5. **The answer.** Only name a winner when `unique_leader` is true. Give its `net`, `decided_by` and `lead_over_next` when available. Otherwise explain the tie or evidence gap. For `conditions_unconfirmed`, ask about the most relevant missing fact. Keep estimates conditional until the tool confirms the result.
   - A `would_pay_more_if` line counts only once the person has done the step it asks first (`asks_first`). Ask whether they have; it is not in `net`.
   - Name a promotion with the day it ends (`runs_until`). Only offer the current answer’s `registration_url`. If `sign_up_closed` is true, say it has closed instead of suggesting it.
   - Report earned units separately from the estimated value included in `net`. Give the valuation route when available. When `nominal_ratio` is true, keep `reference_worth` outside `net` and the ranking. Show any confirmed cash separately. A conditional alternative replaces the corresponding route, so never add both totals. A transfer estimate does not establish eligibility, a redeemable balance or a completed transfer. For `no_valuation`, explain the gap and leave the value unknown. Never convert points yourself or credit a bonus on an existing balance to this purchase.
   - `not_counted.needs_more` says how many cards would pay if the purchase said more. Ask for that rather than guessing. A conditional line carries `step_key` or `step_keys`; only when the person says they did or deliberately skipped the exact named step, recalculate through the original tool with `activity_self_reports` for this one comparison. A multi-step line needs every required step's own key marked done; one report must not be copied across steps, programmes, cards, purchases or accounts. Say this is the person’s current self-report, not issuer-confirmed state; never persist it.
6. **Cashback portals** only when asked: `find_cashback_rates` gives each portal's own words, the day it was read and the page. Say the day, say portals change their rates, and never add a portal rate to a card's figure.

## Do not

- Do not estimate a reward the tools did not give.
- Do not guess which cards the person holds. Ask which cards to compare if the wallet is unavailable.
- Do not call a card "the best card" without the purchase it was worked out for.

## How to say it

(Made-up figures.) "For 120 USD of dining, the Gold card pays most: 4.80 USD against 2.40 on the other card, by the library's rules as checked on 2026-10-14."

When the ranking is visible, summarize the deciding line and the next useful question. Never turn the first row of an incomplete or tied comparison into a recommendation.
