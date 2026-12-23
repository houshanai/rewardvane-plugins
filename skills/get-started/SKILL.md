---
name: get-started
description: Connect, check, reconnect or revoke the person's RewardVane workspace in an AI host. Explains pairing on the phone, authorized scopes, freshness, quota and recovery without ever asking for a connection key.
---

# Connect RewardVane

Use personal tools only in a private session with the account owner. In a shared chat, ask them to switch to a private session before any personal call. Keep private details out of public queries.

Uses the `rewardvane` server. The host signs the person in with OAuth; the person then allows the exact connection in the RewardVane app on their phone. Never ask for or paste a connection key in this plugin.

## Tool

| Tool | For |
|---|---|
| `get_status` | Whether the shared view is ready, when it was made, which scopes are authorized, when the key ends and how much personal agent allowance remains. |

## Check and recover

1. Check the host’s current tool list. If the status tool is missing, explain how to refresh or reconnect and stop. Call `get_status` before relying on any personal answer.
2. `not_activated`: the host sign-in is not enough. Ask the person to open RewardVane on the phone, go to Settings → AI assistant → Connect an AI agent, choose this connection and allow it. Nothing personal is available until then.
3. Ready but `stale`: say the answer is older than a week and ask them to open the app so the phone uploads a fresh view.
4. Partial access: `categories` and the missing-scope lists say what this authorization covers. Do not present an unauthorized scope as empty; the person may reconnect or adjust it themselves.
5. Quota exhausted: say the personal agent allowance is used up, using the reset time in the answer when present. Public card-library answers remain separate.
6. Revoked, expired or unreadable: stop using earlier results. Ask the person to reconnect or refresh the view; do not treat old data as current.
7. For uninstall or revocation, send the person to the host's connection settings and RewardVane's account connection management. Copies already given to the host cannot be taken back; say so when asked.

## Boundaries

- Memo and activity suggestions each need their own permission, explicit approval of the preview and confirmation on the phone. `can_manage_activities` false or absent in a fresh status means this connection cannot manage activity records; an existing connection gains no new permission on update.
- Balances, transactions, card numbers, phone numbers, precise places, credentials and free notes are never in the view.
- Do not create a second authorization silently, do not refresh personal data in the background, and do not charge a personal reading just to redraw, filter or change tabs in an answer already returned.
- Read only authorized personal facts and ask when a fact is missing. Synchronize or save records only when the person explicitly requests and confirms it and the connected tools actually support that action; never enroll with a bank or upgrade membership on the person's behalf.
