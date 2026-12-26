# RewardVane plugins

Credit and payment cards with their sources, in the AI assistant you already use: look a card up, compare cards, see which card pays most on a purchase, and, where the connected server and phone app offer those tools, read your own cards and what is due after connecting your account.

Every figure comes from the RewardVane card library with the page it was taken from and the day it was checked. Rewards are worked out by fixed, published rules, never by the assistant.

## What is inside

| | What it is | Sign-in |
|---|---|---|
| `rewardvane-library` | The card library: cards, fees, perks, offers, rotating categories, points programmes, travel SIMs, cashback rates and which card pays most. `https://rewardvane.com/api/public/mcp` | None |
| `rewardvane` | Your shared cards, accounts, benefits, offers, deadlines, subscriptions and trips, and personal purchase comparisons where supported. `https://rewardvane.com/api/connector/mcp` | Your RewardVane account, then allow the connection in the app on your phone |
| Skills | `get-started`, `card-library`, `which-card`, `my-cards`: which tool answers which question | — |

When a host supports apps, the assistant can show a card or a ranking beside the answer. In Claude Code with mod support, run `/rewardvane-workspace` to request one personal reading; this requires the server's `get_workspace` tool, and switching tabs uses the same reading.

## Install

Choose the host that matches your account. For Google's terminal agents, use Antigravity for a free, Google AI Pro or Google AI Ultra account; Gemini CLI also loads this repository as an extension where it still serves your account. The download page has step-by-step copy buttons and manual files: https://rewardvane.com/download/plugins

### Claude Code

```sh
claude plugin install rewardvane --marketplace houshanai/rewardvane-plugins
```

Inside an existing session, `/plugin marketplace add houshanai/rewardvane-plugins` then `/plugin install rewardvane@rewardvane` does the same in two steps. The hosted marketplace at `https://rewardvane.com/downloads/plugins/marketplace.json` installs the downloadable package by its address and SHA-256.

### Codex

```sh
codex plugin marketplace add houshanai/rewardvane-plugins
codex plugin add rewardvane@rewardvane
```

You can also open `/plugins` and install RewardVane there. The repository's `.agents/plugins/marketplace.json` points at this folder, and `.codex-plugin/plugin.json` carries the plugin listing.

### Google Antigravity

```sh
agy plugin install https://github.com/houshanai/rewardvane-plugins
```

This uses the portable Agent Plugins manifest (`plugin.json` and `mcp.json`) in this repository. Check what the host discovered with `agy plugin list --json`. To install a local folder instead, unzip the universal package into `rewardvane/`, then run `agy plugin validate ./rewardvane` and `agy plugin install ./rewardvane`. Installation does not authorize personal data; the personal server's OAuth flow still depends on the host and the RewardVane server completing their respective authorization steps.

### Gemini CLI

```sh
gemini extensions install https://github.com/houshanai/rewardvane-plugins
```

Use this line only for a Gemini CLI installation that still serves your account. Gemini CLI enforces trust in the workspace or local source before extension management; install from a workspace you trust and review its extension consent prompt. For a local install, unzip the universal package into `rewardvane/` and run `gemini extensions install ./rewardvane`.

### DeepSeek Harness

```sh
dsh plugin --profile web add github:houshanai/rewardvane-plugins
```

DeepSeek Harness gets both servers, all four skills, a right-sidebar RewardVane guide tab and structured tool-result views (`dsh.client`) that work before sign-in, hold no key and make no network request on their own. The bundle declares its tested Harness range in `engines.dsh`; do not bypass a compatibility refusal without understanding the risk. The personal server appears in its MCP manager; authorize it explicitly there before any personal tool can connect. To install the website bundle instead, download `rewardvane-dsh-<version>.tgz` from `https://rewardvane.com/download/plugins` and pass that file to `dsh plugin --profile web add`.

### ChatGPT, the Claude app and other MCP clients

Where the client offers a custom MCP server or connector, add `https://rewardvane.com/api/public/mcp` (no sign-in). Add `https://rewardvane.com/api/connector/mcp` the same way for your own cards; it asks you to sign in and then requires approval in the phone app. In the Gemini app, use only the public library.

## Other MCP clients

Use a private conversation for your cards. In a shared, team or multi-user setting, connect only the public card library. Choose what to share when you sign in and confirm on your phone. If a tool is missing, check the connection or open the RewardVane app.

### Google Antigravity local package

Antigravity CLI 1.5.9 and later reads this package's Agent Plugins 1.0.0 manifest. Unzip the universal package into a `rewardvane` folder, then validate and install that folder:

```sh
agy plugin validate ./rewardvane
agy plugin install ./rewardvane
agy plugin list --json
```

Installing the package does not authorize personal data. When the `rewardvane` server asks for OAuth, complete the browser sign-in and then allow the exact connection in the phone app. If the OAuth step is unavailable in a remote or headless session, use only the public library there. GitHub installation is `agy plugin install https://github.com/houshanai/rewardvane-plugins`; Marketplace listings, if any appear later, are separate and should use the host's own listing.

### Hermes Agent

Add the public library first. When Hermes asks whether it requires authentication, answer `n`. Select the tools you want to use.

```sh
hermes mcp add rewardvane-library --url https://rewardvane.com/api/public/mcp
hermes mcp test rewardvane-library
```

For your own cards, use a private Hermes profile and sign in through your browser.

```sh
hermes mcp add rewardvane --url https://rewardvane.com/api/connector/mcp --auth oauth
```

Approve the connection in the RewardVane app. Run `hermes mcp test rewardvane` to check the personal connection. In an already open Hermes session, run `/reload mcp` after adding a server. On a remote or headless host, Hermes can print the authorization URL and accept the final redirect URL pasted back; use its exact prompt rather than copying a loopback address into another machine's browser.

### Grok Bot

Open **Connect apps**, choose **Add a custom connector**, then **Remote HTTPS**. Use `https://rewardvane.com/api/public/mcp` for the public library without headers. For your own workspace, add `https://rewardvane.com/api/connector/mcp`, complete OAuth in the browser, and allow the exact connection in the phone app. Leave the optional OAuth client fields empty unless you deliberately registered a client of your own; the server supports OAuth discovery and dynamic registration. Attach the installed app with `@` in chat. Grok Bot app connections are account-wide rather than private to one Bot, and a Team Bot can use connectors its owner added when teammates use it. Team connector policy can also block a custom server. If a shared or team Bot can use the account, connect only the public library there.

### ChatGPT and dots

Custom MCP server creation in ChatGPT is workspace-oriented. Where your plan and role offer it, open **Plugins**, select the plus button, then **Add custom MCP server**. Enter `https://rewardvane.com/api/public/mcp` and choose no authentication for the public library, or enter `https://rewardvane.com/api/connector/mcp` and choose OAuth for your own workspace. Test and publish the connection as the workspace requires, review the tools it discovered, then mention it with `@` in a conversation. The personal connection still requires approval in the phone app. If **Add custom MCP server** is absent, direct custom MCP access is unavailable for that account; do not treat a dot as a way around it.

A dot can use plugins already installed and enabled for the account, within the permissions the dot and connector already have. If your dot is not offered the plugin, use it in an ordinary ChatGPT chat. Review your dot’s permissions before scheduling tasks. Use only the public library with a shared dot.

### Muse personal assistant

In Muse, check **Settings → Connectors** for an existing connection. If you can add custom connectors, paste the request you need into a Muse chat. No plugin download is required.

- Public library. “Add a custom connector called RewardVane Library. Use Streamable HTTP for the remote MCP endpoint https://rewardvane.com/api/public/mcp without sign-in.”
- Optional personal access. “Add a custom connector called RewardVane Personal. Use Streamable HTTP for the remote MCP endpoint https://rewardvane.com/api/connector/mcp with OAuth. After I authorize it, check my connection status.”

Review the permissions in the browser and approve the connection in the RewardVane phone app. Never paste credentials into chat. If OAuth is unavailable, use only the public library. Try asking which cards suit a purchase and ask Muse to check any missing details first. A registration or reminder suggestion needs separate confirmation on your phone. It cannot enroll you with an issuer or make a payment.

### Gemini CLI personal connection

Gemini CLI can discover OAuth for a remote HTTP MCP server. It needs a local browser and a loopback redirect; finish the RewardVane sign-in there, then allow the connection in the phone app. In a headless, container or SSH environment without that redirect, the personal connection is unavailable even though the public library still works. Since 2026-06-18, free individual, Google AI Pro and Google AI Ultra accounts are served by Antigravity rather than Gemini CLI; use these instructions only in a Gemini CLI installation that still serves your account (principally Gemini Code Assist Standard or Enterprise, or legacy paid API and Vertex authentication). Compatibility with other Google clients is not verified and is not promised here.

## Availability

Version 0.0.8 aligns purchase-ranking guidance across hosts: one row per product in the public library and one row per actual held account in the personal comparison, without merging membership, caps or registration across accounts, each with the chosen preference's highest attainable value and required conditions, secondary regular base and confirmed amounts (never treating the base value as an ordinary-member promotional tier), conditional membership bounds, and explicit-consent-only personal record updates. Your host, the connected server, the app on your phone and your permissions determine which tools and views you can use. Updating this package alone cannot enable account features, expand authorization or change calculation rules. If a tool or input is missing, refresh the host's tool list and check the connection; the assistant should say which capability is unavailable instead of guessing or widening a query.

## Updates

Ask “Check for RewardVane plugin updates”. If the server supports version checks, the assistant can compare this package with its own channel. Otherwise check the installed version in the host against the same source. Website downloads and Git releases can differ. No wallet access is needed. Card data and calculations run on the server. Refresh the host's tool list when tools change and review any new permissions separately.

Update instructions by host:

- **Claude Code**: enable auto-update in the RewardVane marketplace settings, or run `claude plugin update rewardvane@rewardvane`, then run `/reload-plugins` or start a new session.
- **Codex**: there is no separate plugin-update subcommand. Run `codex plugin marketplace upgrade rewardvane`, then `codex plugin add rewardvane@rewardvane`, and check the installed version in `/plugins`.
- **Google Antigravity**: Marketplace installs in the app are updated by the host. For a GitHub or local install, Antigravity CLI 1.6.0 documents no `agy plugin update`; check `agy plugin list --json` and reinstall the newer package from the same source.
- **Gemini CLI**: for a Git install, opt into `--auto-update` when installing or run `gemini extensions update rewardvane`. For a local install, refresh the original folder, run the same update command, then restart Gemini CLI. Gemini shows a fresh consent review when MCP entries, context, hooks, skills or files change; review the source before continuing.
- **DeepSeek Harness**: keep the same profile and package source; install the newer artifact or repository revision in that profile and restart when the manager says it is required. The bundle declares the Harness versions it was validated with, and the manager refuses an incompatible target instead of widening permissions.

## Your data

- Public library questions need no account. Keep private account details out of them.
- Your own cards are read only after you sign in, choose what to share, and allow it in the RewardVane app on your phone. If you share memberships, your assistant can see recorded points and expiry dates. The shared view excludes bank balances, transactions, card numbers, phone numbers, precise locations and credentials. You can revoke access at any time.
- Where supported and separately authorized, you can send a suggestion for a memo or an activity record to your phone. Review it there before saving. Recording a status does not enroll you with the issuer.

Privacy policy: https://rewardvane.com/privacy · Terms: https://rewardvane.com/terms

## Help

Questions and problems: https://rewardvane.com/contact. Security reports: see [SECURITY.md](SECURITY.md).

## Licence

The manifests and skills in this repository are under the [MIT licence](LICENSE). The RewardVane name and logo are trademarks of their owner and are not covered by it.

Version 0.0.8.
