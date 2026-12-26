# RewardVane plugins

Credit and payment cards with their sources, inside the AI assistant you already use. Look a card up, compare cards, see which card pays most on a purchase, and read your own cards after you connect your RewardVane account.

Every fee, rate, perk and offer comes from the RewardVane card library with its source page and check date. Rewards follow fixed, published rules, never assistant estimates.

## Servers

| Server | What it provides | Sign-in |
|---|---|---|
| `rewardvane-library` | Public card library: cards, fees, perks, offers, rotating categories, points programmes, travel SIMs, cashback rates and purchase rankings. `https://rewardvane.com/api/public/mcp` | None |
| `rewardvane` | Your shared cards, accounts, benefits, offers, deadlines, subscriptions and trips, plus personal purchase comparisons where supported. `https://rewardvane.com/api/connector/mcp` | RewardVane account, then allow the connection in the phone app |
| Skills | `get-started`, `card-library`, `which-card`, `my-cards` route each task to the right tool | — |

When a host supports apps, the card sheet and purchase ranking appear beside the answer. In Claude Code with mod support, `/rewardvane-workspace` requests one personal workspace reading. Switching tabs reuses that reading.

## Install

Choose the host that matches your assistant. The download page has copy buttons and manual files: https://rewardvane.com/download/plugins

For Google’s terminal agents, use Antigravity for free, Google AI Pro and Google AI Ultra accounts. Gemini CLI guidance applies to installations that still serve the account, such as Gemini Code Assist Standard or Enterprise, or legacy paid API and Vertex access.

### Claude Code

```sh
claude plugin install rewardvane --marketplace houshanai/rewardvane-plugins
```

Inside an existing session, `/plugin marketplace add houshanai/rewardvane-plugins` then `/plugin install rewardvane@rewardvane` does the same in two steps. The hosted marketplace at `https://rewardvane.com/downloads/plugins/marketplace.json` installs the downloaded package by address and SHA-256.

### Codex

```sh
codex plugin marketplace add houshanai/rewardvane-plugins
codex plugin add rewardvane@rewardvane
```

You can also open `/plugins` and install RewardVane there. The repository’s `.agents/plugins/marketplace.json` points at this folder, and `.codex-plugin/plugin.json` carries the plugin listing.

### Google Antigravity

```sh
agy plugin install https://github.com/houshanai/rewardvane-plugins
```

The package uses the portable Agent Plugins 1.0.0 manifest (`plugin.json` and `mcp.json`) in this repository. Check what the host discovered with `agy plugin list --json`. For a local folder, unzip the universal package into `rewardvane/`, then run `agy plugin validate ./rewardvane` and `agy plugin install ./rewardvane`. Installation does not authorize personal data; personal OAuth depends on the host and server authorization flow.

### Gemini CLI

```sh
gemini extensions install https://github.com/houshanai/rewardvane-plugins
```

Use this command only in a Gemini CLI installation that still serves your account. Install from a workspace you trust and review the extension consent prompt. For a local install, unzip the universal package into `rewardvane/` and run `gemini extensions install ./rewardvane`.

### DeepSeek Harness

```sh
dsh plugin --profile web add github:houshanai/rewardvane-plugins
```

DeepSeek Harness receives both servers, all four skills, a right-sidebar RewardVane guide tab and structured tool-result views that work before sign-in, hold no key and make no network request on their own. The bundle declares its tested Harness range in `engines.dsh`. Authorize the personal server explicitly in the MCP manager before any personal tool connects. To install the website bundle instead, download `rewardvane-dsh-<version>.tgz` from `https://rewardvane.com/download/plugins` and pass that file to the same `dsh plugin --profile web add` command.

### ChatGPT, the Claude app and other MCP clients

Where a client offers a custom MCP server or connector, add `https://rewardvane.com/api/public/mcp` without sign-in. Add `https://rewardvane.com/api/connector/mcp` the same way for your own cards; it asks you to sign in, then requires approval in the phone app. In the Gemini app, use only the public library.

## Other MCP clients

Use a private conversation for your own cards. In a shared, team or multi-user setting, connect only the public card library. Choose what to share when you sign in, then confirm in the RewardVane app on your phone. If a tool is missing, check the connection first.

### Google Antigravity

Antigravity reads the Agent Plugins 1.0.0 manifest at the package root: `plugin.json`, `mcp.json` and `skills/`.

From a GitHub install:

```sh
agy plugin install https://github.com/houshanai/rewardvane-plugins
agy plugin list --json
```

From the universal download, unzip the package into a `rewardvane` folder, then validate and install that folder:

```sh
agy plugin validate ./rewardvane
agy plugin install ./rewardvane
```

Installing the package does not authorize personal data. When the `rewardvane` server asks for OAuth, finish the browser sign-in and allow the exact connection in the phone app. If OAuth cannot open in a remote or headless session, use only the public library there. The package keeps Antigravity-specific extension data under `com.google.antigravity` and declares no other host namespace.

### Hermes Agent

Add the public library first. When Hermes asks whether authentication is required, answer `n`. Select only the tools you want to use.

```sh
hermes mcp add rewardvane-library --url https://rewardvane.com/api/public/mcp
hermes mcp test rewardvane-library
```

For your own cards, use a private Hermes profile and sign in through your browser:

```sh
hermes mcp add rewardvane --url https://rewardvane.com/api/connector/mcp --auth oauth
hermes mcp test rewardvane
```

Approve the connection in the RewardVane app. In an open Hermes session, run `/reload mcp` after changing servers. On a remote or headless host, Hermes can print the authorization URL and accept the final redirect URL pasted back; follow its exact prompt instead of opening another machine’s loopback address.

### Grok Bot

Open **Connect apps**, choose **Add a custom connector**, then **Remote HTTPS**. Use `https://rewardvane.com/api/public/mcp` for the public library without headers. For your own workspace, add `https://rewardvane.com/api/connector/mcp`, complete OAuth in the browser and allow the exact connection in the phone app. Leave optional OAuth client fields empty unless you registered a client yourself; the server supports OAuth discovery and dynamic registration.

Attach the installed app with `@` in chat. Grok Bot connections are account-wide, and a Team Bot can use connectors its owner added when teammates use it; team policy can also block a custom server. If a shared or team Bot can use the account, connect only the public library there.

### ChatGPT and dots

Custom MCP server creation in ChatGPT is workspace-oriented. Where your plan and role offer it, open **Plugins**, select the plus button, then **Add custom MCP server**. Enter `https://rewardvane.com/api/public/mcp` and choose no authentication for the public library. For your own workspace, enter `https://rewardvane.com/api/connector/mcp` and choose OAuth. Test and publish the connection as the workspace requires, review the discovered tools, then mention it with `@` in a conversation. The personal connection still needs approval in the phone app. If **Add custom MCP server** is absent, direct custom MCP access is unavailable for that account; do not treat a dot as a way around it.

A dot can use plugins already installed and enabled for the account, within the permissions the dot and connector already have. If your dot is not offered the plugin, use it in an ordinary ChatGPT chat. Review the dot’s permissions before scheduling tasks. Use only the public library with a shared dot.

### Muse personal assistant

In Muse, check **Settings → Connectors** for an existing connection. If custom connectors are available, paste the request you need into a Muse chat. No plugin download is required.

- Public library: “Add a custom connector called RewardVane Library. Use Streamable HTTP for the remote MCP endpoint https://rewardvane.com/api/public/mcp without sign-in.”
- Optional personal access: “Add a custom connector called RewardVane Personal. Use Streamable HTTP for the remote MCP endpoint https://rewardvane.com/api/connector/mcp with OAuth. After I authorize it, check my connection status.”

Review the permissions in the browser and approve the connection in the RewardVane phone app. Never paste credentials into chat. If OAuth is unavailable, use only the public library. Try asking which cards suit a purchase, and ask Muse to check any missing details first. A registration or reminder suggestion needs separate confirmation on your phone. It cannot enroll you with an issuer or make a payment.

### Gemini CLI personal connection

Gemini CLI discovers OAuth for a remote HTTP MCP server. It needs a local browser and a loopback redirect; finish the RewardVane sign-in there, then allow the connection in the phone app. In a headless, container or SSH environment without that redirect, the personal connection is unavailable while the public library still works. Run `/mcp auth rewardvane` to restart authentication when a token expires or is revoked.

Since 2026-06-18, free individual, Google AI Pro and Google AI Ultra accounts are served by Antigravity rather than Gemini CLI. Use these instructions only in a Gemini CLI installation that still serves your account, such as Gemini Code Assist Standard or Enterprise, or legacy paid API and Vertex authentication. Compatibility with other Google clients is not verified.

## Updates

Ask “Check for RewardVane plugin updates”. When the server supports version checks, the assistant compares this package with its own channel. Otherwise check the installed version in the host against the same source. Card data, calculations and views update on the server; refresh the host’s tool list when tools change and review any new permissions.

- **Claude Code**: enable auto-update in the marketplace settings, or run `claude plugin update rewardvane@rewardvane`, then `/reload-plugins` or start a new session.
- **Codex**: run `codex plugin marketplace upgrade rewardvane`, then `codex plugin add rewardvane@rewardvane`, and check the version in `/plugins`.
- **Google Antigravity**: app marketplace installs update through the host. For a GitHub or local install, check `agy plugin list --json` and reinstall the newer package from the same source.
- **Gemini CLI**: opt into `--auto-update` on a Git install or run `gemini extensions update rewardvane`. A local install needs the refreshed folder, the same update command and a restart. Review the fresh consent prompt when servers, context, skills or files change.
- **DeepSeek Harness**: keep the same profile and package source, install the newer artifact or repository revision there, and restart when the manager asks.

## Your data

- Public library questions need no account. Keep private account details out of them.
- Your own cards are read only after you sign in, choose what to share and allow the connection in the RewardVane app on your phone. The shared view excludes bank balances, transactions, card numbers, phone numbers, precise locations and credentials. You can revoke access at any time.
- Where supported and separately authorized, you can send a memo or activity suggestion to your phone. Review it there before saving. Recording a status does not enroll you with the issuer.

Privacy policy: https://rewardvane.com/privacy · Terms: https://rewardvane.com/terms

## Help

Questions and problems: https://rewardvane.com/contact. Report a security problem as described in [SECURITY.md](SECURITY.md).

## Licence

The manifests and skills in this repository are under the [MIT licence](LICENSE). The RewardVane name and logo are trademarks of their owner and are not covered by it.

Version 0.0.7.
