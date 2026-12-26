---
name: which-card
description: Answer “which card should I use for this purchase?” with the RewardVane card library. Use when an amount, merchant or named card set needs a deterministic ranking under fixed published rules, with the deciding line, conditions and missing facts stated.
---

# Which card for this purchase

For a personal purchase, use the `my-cards` skill and its authorized `compare_purchase` workflow first. If access is missing, explain how to connect or ask for named cards. If the wallet is disconnected and no comparison scope was given, ask whether to connect, compare named cards or search the public library; wait for the answer and never switch to a full-library comparison on your own. Never substitute the library winner for a wallet result. If the intended scope is unclear, ask.

Uses the `rewardvane-library` server and needs no account. Read the rules in the `card-library` skill first: figures come from the tools only, with their dates and sources.

## Tools

| Tool | For |
|---|---|
| `prepare_purchase` | Free structured preparation: confirmed facts, the next question, real choices and the exact strict tool input once enough is known. |
| `find_merchant` | What kind of purchase a confirmed shop or web address is, and the merchant facts eligibility rules may use. |
| `find_cards` | The ids of the cards the person names. |
| `best_card_for_purchase` | Works one purchase through the named cards and ranks them. |
| `top_cards_for_purchase` | Ranks every card in the library for one purchase when no card is named. |
| `get_card` | A card’s own terms, to say whether it is open to the person. |
| `find_cashback_rates` | What cashback portals show for a shop, kept apart from card rewards. |

## Check available inputs

Use only the host’s current tool list and input schemas. When preparation is unavailable, ask for one missing fact at a time in conversation, keep corrections and allow cancellation. If the strict tool cannot express a required fact, stop and explain the gap. Never replace a charge region with one relative place for cards from different markets. Without evidence of full coverage and a unique leader, describe only the supported comparison.

Merchant category, checkout channel and wallet or platform are independent facts. Never infer in-store from a dining category, never assume an in-app mobile-wallet payment (such as Apple Pay inside an app) is in-store card-present, and never exclude it merely for being in-app. When the confirmed shop is online-only, present only the channel choices the host returns (online or mobile wallet); never add an in-store option. For wallet payments, check whether the result accounts for the wallet fee. An omitted fee is unknown; never deduct it yourself.

## Steps

1. **Prepare.** When a purchase fact is missing, uncertain, corrected or ambiguous, call `prepare_purchase` first when available. It is free and sessionless. For an explicitly public purchase, start with known facts, e.g. `{"task":"purchase","target":"library","facts":{"amount":"120","currency":"USD","merchant":"Example Shop"}}`. On `needs_input`, show the question and choices in the person’s language and **stop until they reply**. Never answer for them. Only after an explicit skip or “I don’t know” use `"reply":{"unsure":true}`. Continue with the returned `draft` plus one structured `reply` for a choice, text, `unsure`, `cancel` or `revise`. Never invent a missing fact or silently correct a merchant. When the status is `ready`, execute only the strict tool and input it names. In a host without clickable choices, read the question and choices as text; `unsure` means unknown, not zero. Preparation never reads or charges personal data. A correction to the merchant, amount, currency, date, platform, channel, charge region or candidate cards revises the draft: re-enter preparation and do not carry old self-reports or conditional evidence into the changed purchase. An unchanged value or evidence supplied in the same turn is not stale; cancellation clears the draft.
2. **Purchase facts.** You need an amount (a string such as `"120"`), its ISO currency, and when known: what it is (`kind`), how it is paid (`platform` and `channel`), and where it is actually charged (`charge_region`). `merchant` is only a confirmed shop identity: the server may use the directory’s confirmed kind or debit market as labelled defaults, while `merchant_region` is merchant eligibility, not the debit place and never a card’s issuing market. Use `place` only when the person truly means the same card-relative override for every candidate. If `place` and `charge_region` would both be needed, ask which fact they mean; never send both.
3. **Merchant.** If the person named a shop, call `find_merchant` and use only an exact confirmed result. Send only the confirmed merchant name. Once a shop is confirmed, keep its directory `kind` and `charges_in` as defaults: never override the confirmed directory `kind` (for example changing a confirmed local name of Meituan from `dining` to `shopping`) unless the person explicitly stated a different category such as groceries, hotel or taxi. Omit directory-derived kind and charge_region from facts so the server can label their source, and keep explicit user overrides only when the person actually said them. Never infer a posted MCC from the shop or category. A confirmed `charges_in` is only a labelled debit-place default when neither `charge_region` nor `place` is given; never send both. A null kind means the shop sells many kinds: ask what is being bought. If the shop is not found or the name is uncertain, ask; never guess geography, merchant kind or issuing market.
4. **Cards.**
   - The person named cards: call `find_cards` for each, ask when a name matches several, then call `best_card_for_purchase` with `card_ids` and the purchase.
   - No cards named and an explicitly requested public comparison: call `top_cards_for_purchase` with the purchase. Use `market` only when the person explicitly asks for cards issued in that market, never because of the merchant, currency or charge place. Then say which of the top cards are open to the person; the library cannot know, so use `get_card` for the issuer’s terms and ask.
5. **Answer.** Only name a winner when `unique_leader` is true. Only `top_tied` indicates a tie for first place, even when the list is truncated. Explain missing evidence or open conditions separately. Give each card ONE clear headline figure: the highest supported `ranking_value` for `ranking_mode` (default `attainable`), with its `ranking_path`, `ranking_rule`, `ranking_extras`, valuation and fees, and state what must be true for that figure, including `conditional_lines` and any offer activation. Compress secondary figures into one brief parenthetical or footnote per card so they never look like contradictory answers: put the confirmed `net` (with its own `assumed_path`) and the regular `base_net` there, never as separate headline numbers or extra ranking rows; `base_net` is not an ordinary-member promotional tier, and show an ordinary tier side by side only when the service returns one. A null amount is unknown. Never add `base_net`, `net`, `attainable_net` or individual gains together. Offer `confirmed` or `no_action` on request. Ask about one unresolved `asks_first` step at a time, keep valid earlier answers, and never treat an unmarked registration as a refusal. Use the account of the offer marked `included_in_ranking` for the ranked estimate; `included_in_net` refers to the current offer, never combine them. Check `conditional_candidates` as well as the displayed ranks. For a closed sign-up, ask only whether they joined in time. For `conditions_unconfirmed`, ask about the most relevant missing fact. Keep estimates conditional until the tool confirms the result.
   - A `would_pay_more_if` line counts only once the person has done the step it asks first (`asks_first`). Ask whether they have; it is not in `net`.
   - Name a promotion with the day it ends (`runs_until`). Only offer the current answer’s `registration_url`. If `sign_up_closed` is true, say it has closed instead of suggesting it.
   - Report earned units separately from the estimated value included in `net`. Keep earned units, conditions and fees intact when discussing or changing the tier or preference, and never promise a cash value, payout or eligibility. Give the valuation route when available. Default cash excludes third-party programme estimates. Offer to switch preferences when relevant. When `reference_only_reason` is present or `nominal_ratio` is true, keep `reference_worth` outside `net` and the ranking. Show any confirmed cash separately. A conditional alternative replaces the corresponding route, so never add both totals. A transfer estimate does not establish eligibility, a redeemable balance or a completed transfer; third-party estimates are not cash and fixed redemptions follow their terms. For `no_valuation`, explain the gap and leave the value unknown. Never convert points yourself or credit a bonus on an existing balance to this purchase.
   - `not_counted.needs_more` says how many cards would pay if the purchase had more facts. Ask for that rather than guessing. A conditional line carries `step_key` or `step_keys`; only when the person says they did or deliberately skipped the exact named step, recalculate through the original tool with `activity_self_reports` for this one comparison. A multi-step line needs every required step’s own key marked done; one report must not be copied across steps, programmes, cards, purchases or accounts. Say this is the person’s current self-report, not issuer-confirmed state; never persist it.
6. **Cashback portals** only when asked: `find_cashback_rates` gives each portal’s own words, the day it was read and the page. Say the day, say portals change their rates, and never add a portal rate to a card’s figure.

## Do not

- Do not estimate a reward the tools did not give.
- Do not guess which cards the person holds. Ask which cards to compare when scope is unavailable.
- Do not call a card “the best card” without the purchase it was worked out for.
- Do not offer a channel the host or confirmed merchant rules exclude.

## How to say it

Example: “For 120 USD of dining, Card A leads at 4.80 USD attainable (confirmed 2.40, base 2.00), by the library’s rules as checked on 2026-10-14.”

One headline figure per card; secondary figures stay in a single short parenthetical. Never present the confirmed or base figure as the ranking value, and never list several headline figures for one card. When the ranking is visible, summarize the deciding line and the next useful question. Never turn the first row of an incomplete or tied comparison into a recommendation.
