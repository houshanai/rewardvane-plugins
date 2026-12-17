# RewardVane plugins

Credit and payment cards with their sources, in the AI assistant you already use: look a card up, compare cards, see which card pays most on a purchase, and, where the connected server and phone app offer those tools, read your own cards and what is due after connecting your account.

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
codex plugin add rewardvane@rewardvane
```

You can also open `/plugins` and install RewardVane there.

**Gemini CLI**

```
gemini extensions install https://github.com/houshanai/rewardvane-plugins
```

**DeepSeek Harness**

```
dsh plugin --profile web add github:houshanai/rewardvane-plugins
```

DeepSeek Harness gets both servers and all skills. The personal server appears in its MCP manager; authorize it explicitly there before any personal tool can connect.

**ChatGPT, the Claude app and other MCP clients**

Add `https://rewardvane.com/api/public/mcp` as a custom MCP server or connector (no sign-in). Add `https://rewardvane.com/api/connector/mcp` the same way for your own cards; it asks you to sign in. In the Gemini app, use only the public library. For Gemini CLI sign-in, see below.

Step-by-step for each assistant, with copy buttons: https://rewardvane.com/download/plugins

## Other MCP clients

Use a private conversation for your cards. In a shared, team or multi-user setting, connect only the public card library. Choose what to share when you sign in and confirm on your phone. If a tool is missing, check the connection or open the RewardVane app.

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

Approve the connection in the RewardVane app. Run `hermes mcp test rewardvane` to check the personal connection.

### Grok Bot

Open **Connect apps**, choose **Add a custom connector**, then **Remote HTTPS**. Use `https://rewardvane.com/api/public/mcp` for the public library without headers. For your own workspace, add `https://rewardvane.com/api/connector/mcp`, complete OAuth in the browser, and allow the exact connection in the phone app. Leave the optional OAuth client fields empty unless you deliberately registered a client of your own; the server supports OAuth discovery and dynamic registration. Attach the installed app with `@` in chat. Grok Bot app connections are account-wide, and team connector policy can block a custom server. If a shared or team Bot can use the account, connect only the public library there.

### ChatGPT and dots

In ChatGPT, open **Plugins**, select the plus button, then **Add custom MCP server**. Enter `https://rewardvane.com/api/public/mcp` and choose no authentication for the public library, or enter `https://rewardvane.com/api/connector/mcp` and choose OAuth for your own workspace. Create the plugin, install it, review the tools it discovered, then mention it with `@` in a conversation. The personal connection still requires approval in the phone app.

If your dot is not offered the plugin, use it in an ordinary ChatGPT chat. Review your dot’s permissions before scheduling tasks. Use only the public library with a shared dot.

### Muse personal assistant

Open the Muse app, go to **Settings** → **Connectors**, and look for a custom remote MCP connector. If that entry is offered, use `https://rewardvane.com/api/public/mcp` for the public library. Use `https://rewardvane.com/api/connector/mcp` only when the connector explicitly supports OAuth; finish the browser sign-in and then allow the exact connection in the RewardVane phone app. If no custom remote MCP connector is offered, MCP access is unavailable there; use https://rewardvane.com/mcp for a supported connection path instead. If the connector exists but does not explicitly support OAuth, use only the public library there and treat personal access as unavailable.

### Muse Code

Use Muse Code's own MCP settings rather than installing this plugin package. In `$XDG_CONFIG_HOME/muse/settings.json` (or `~/.config/muse/settings.json` when `XDG_CONFIG_HOME` is unset), add the public server, and optionally your own server:

```json
{
  "schema_version": 1,
  "mcpServers": {
    "rewardvane-library": {
      "type": "streamable-http",
      "url": "https://rewardvane.com/api/public/mcp"
    },
    "rewardvane": {
      "type": "streamable-http",
      "url": "https://rewardvane.com/api/connector/mcp"
    }
  }
}
```

Omit the `rewardvane` entry if you only want the public library. For personal access, run:

```sh
muse mcp login rewardvane
```

Sign in to RewardVane in your browser, then approve the connection in the mobile app. Start a new session after signing in. For browser or callback options, run `muse mcp login --help`.

### Gemini CLI personal connection

Gemini CLI can discover OAuth for a remote HTTP MCP server. It needs a local browser and a loopback redirect; finish the RewardVane sign-in there, then allow the connection in the phone app. In a headless, container or SSH environment without that redirect, the personal connection is unavailable even though the public library still works. Use these instructions only in Gemini CLI; compatibility with other Google clients is not verified and is not promised here.

## Availability

Version 0.0.3 tightens guidance for corrections, activity receipts and unavailable capabilities. Your host, the connected server, the phone app and your permissions determine which tools and views you can use. Updating this package alone cannot enable account features, expand authorization or change calculation rules. If a tool or input is missing, refresh the host’s tool list and check the connection; the assistant should say which capability is unavailable instead of guessing or widening a query.

## Updates

Ask “Check for RewardVane plugin updates”. If the server supports version checks, the assistant can compare this package with its own channel. Otherwise check the installed version in the host against the same source. Website downloads and Git releases can differ. No wallet access is needed. Card data and calculations run on the server. Refresh the host’s tool list when tools change and review any new permissions separately.

In Claude Code, enable auto-update in the RewardVane marketplace settings or run `claude plugin update rewardvane@rewardvane`. For a Git install in Gemini CLI, opt into `--auto-update` when installing or run `gemini extensions update rewardvane`. For a local Gemini install, refresh the original folder first. Restart Gemini CLI after updating. In Codex, `codex plugin marketplace upgrade rewardvane` refreshes the Git marketplace. Check the installed version in `/plugins`. In DeepSeek Harness, keep the same profile and package source.

## Your data

- Public library questions need no account. Keep private account details out of them.
- Your own cards are read only after you sign in, choose what to share, and allow it in the RewardVane app on your phone. If you share memberships, your assistant can see recorded points and expiry dates. The shared view excludes bank balances, transactions, card numbers, phone numbers, precise locations and credentials. You can revoke access at any time.
- Where supported and separately authorized, you can send a suggestion for a memo or an activity record to your phone. Review it there before saving. Recording a status does not enroll you with the issuer.

Privacy policy: https://rewardvane.com/privacy · Terms: https://rewardvane.com/terms

## Help

Questions and problems: https://rewardvane.com/contact. Security reports: see [SECURITY.md](SECURITY.md).

## Licence

The manifests and skills in this repository are under the [MIT licence](LICENSE). The RewardVane name and logo are trademarks of their owner and are not covered by it.
