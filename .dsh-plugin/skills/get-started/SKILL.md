---
name: get-started
description: Use when someone wants to connect, check, refresh, reconnect or revoke their RewardVane workspace in an AI host. Explains phone pairing, authorized scopes, data freshness, quota and recovery without ever asking for a connection key.
---

# Connect RewardVane

Use personal tools only in a private session with the account owner. In a shared or multi-user conversation, ask the person to switch to a private session before any personal call, and keep private details out of public questions.

This skill uses the `rewardvane` server. The host signs the person in with OAuth, then the person allows the exact connection in the RewardVane app on their phone. Never ask for, accept or paste a connection key, password or token in this plugin.

## Tool

| Tool | For |
|---|---|
| `get_status` | Whether the shared view is ready, when it was made, which scopes are authorized, when the key ends and how much personal agent allowance remains. |

## Check and recover

1. Check the host’s current tool list. If the status tool is missing, explain how to refresh or reconnect and stop. Call `get_status` before relying on any personal answer.
2. `not_activated`: host sign-in alone is not enough. Ask the person to open RewardVane on the phone, go to Settings → AI assistant → Connect an AI agent, choose this connection and allow it. Nothing personal is available until then.
3. Ready but `stale`: say the answer is older than a week and ask them to open the app so the phone uploads a fresh view.
4. Partial access: `categories` and the missing-scope lists say what this authorization covers. Never present an unauthorized scope as empty; the person may reconnect or adjust it themselves.
5. Quota exhausted: say the personal agent allowance is used up, using the reset time in the answer when present. Public card-library answers stay separate.
6. Revoked, expired or unreadable: stop using earlier results. Ask the person to reconnect or refresh the view; never treat old data as current.
7. For uninstall or revocation, send the person to the host’s connection settings and RewardVane’s account connection management. Copies already given to the host cannot be taken back; say so when asked.

## Boundaries

- Memo and activity suggestions each need their own permission, explicit approval of the preview and confirmation on the phone. `can_manage_activities` false or absent in a fresh status means this connection cannot manage activity records; an existing connection gains no new permission on update.
- Balances, transactions, card numbers, phone numbers, precise places, credentials and free notes are never in the view.
- Do not create a second authorization silently, do not refresh personal data in the background, and do not charge a personal reading just to redraw, filter or change tabs in an answer already returned.
- Read only authorized personal facts and ask when a fact is missing. Synchronize or save records only when the person explicitly requests and confirms it and the connected tools actually support that action; never enroll with a bank or upgrade membership on the person’s behalf.
