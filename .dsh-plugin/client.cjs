/* RewardVane client extension for DeepSeek Harness.
 *
 * Zero dependencies, holds no sign-in data and makes zero network calls.
 * Registers the main workbench, the left-sidebar panel entry, the right-sidebar
 * guide tab and desktop-grade tool result cards. Navigation uses the host's
 * optional uiWorkspace and pluginNavigation services when available; a minimal
 * host without them still renders and can copy a prompt.
 */
// biome-ignore-all format: single-file browser bundle kept compact by hand
(() => {
  'use strict';

  const PACKAGE_ID = 'rewardvane-plugins';
  const SLUG = 'rewardvane';
  const BLADE_PATH =
    'M35 43V21C35 9 43 2 56 2H64Q67 2 66 5L52 37A13 13 0 0 0 39 44Q35 47 35 43Z';
  const PUBLIC_WIRE_PREFIX = 'mcp__rewardvane-library__';
  const PERSONAL_WIRE_PREFIX = 'mcp__rewardvane__';
  const PUBLIC_TOOL_NAMES = ['best_card_for_purchase', 'top_cards_for_purchase', 'get_card', 'compare_cards', 'prepare_purchase', 'find_cards', 'find_benefits', 'find_offers', 'point_values', 'annual_fee_value'];
  const PERSONAL_TOOL_NAMES = ['compare_purchase', 'get_workspace', 'get_overview', 'get_next_actions', 'prepare_task', 'get_status'];
  const TOOL_NAMES = PUBLIC_TOOL_NAMES.concat(PERSONAL_TOOL_NAMES);
  const WIRE_TOOL_NAMES = PUBLIC_TOOL_NAMES.map((name) => PUBLIC_WIRE_PREFIX + name).concat(PERSONAL_TOOL_NAMES.map((name) => PERSONAL_WIRE_PREFIX + name));
  const WIRE_PREFIX = /^mcp__(?:rewardvane-library|rewardvane)__/;
  const CURRENCIES = ['USD', 'CNY', 'HKD', 'JPY', 'EUR', 'GBP'];
  const CATEGORIES = ['Dining', 'Travel', 'Hotel', 'Online', 'Transit'];
  const CHANNELS = [{ id: 'auto', label: 'Auto' }, { id: 'online', label: 'Online' }, { id: 'mobile', label: 'Mobile pay' }, { id: 'store', label: 'In-store' }];
  const FACETS = [{ id: 'offers', label: 'Offers', phrase: 'offers' }, { id: 'perks', label: 'Perks', phrase: 'perks' }, { id: 'points', label: 'Points', phrase: 'points and earning rates' }, { id: 'annual_fee', label: 'Annual fee', phrase: 'annual fees' }];
  const MODES = [{ id: 'today', label: 'Today', icon: 'today' }, { id: 'tools', label: 'Tools', icon: 'tools' }, { id: 'offers', label: 'Offers', icon: 'perks' }, { id: 'accounts', label: 'Accounts', icon: 'accounts' }];
  const TOOL_VIEWS = [{ id: 'spend', label: 'Spend' }, { id: 'rates', label: 'Rates' }, { id: 'lounges', label: 'Lounges' }, { id: 'fee', label: 'Annual fee' }];
  const OFFER_VIEWS = [{ id: 'offers', label: 'Offers & perks', icon: 'perks' }, { id: 'compare', label: 'Compare', icon: 'compare' }, { id: 'lookup', label: 'Lookup', icon: 'search' }];
  const TODAY_TILES = [{ title: 'Due soon', icon: 'today', prompt: 'What bills or payments are due soon?' }, { title: 'Perks & credits', icon: 'perks', prompt: 'Which perks and credits are expiring soon?' }, { title: 'Deadlines', icon: 'deadlines', prompt: 'What deadlines are coming up?' }, { title: 'News & guides', icon: 'news', prompt: 'Show the latest card, offer and programme news and guides.' }];
  const QUICK_ASKS = [{ title: 'Dining \u00b7 $120', icon: 'spark', prompt: 'Which card earns the most on a USD 120 dinner?' }, { title: 'Quarterly 5%', icon: 'perks', prompt: 'Show this quarter\u2019s rotating 5% categories.' }, { title: 'Annual fee', icon: 'card', prompt: 'Compare annual fees on top travel cards.' }];
  const ACCOUNT_TILES = [{ title: 'All accounts', icon: 'accounts', prompt: 'Show all my accounts and assets.' }, { title: 'Overview', icon: 'cards', prompt: 'Give me an overview of my accounts and assets.' }, { title: 'Points & perks', icon: 'perks', prompt: 'Check my points, perks and current offers.' }, { title: 'Subs & trips', icon: 'deadlines', prompt: 'Check my subscriptions and upcoming trips.' }];
  const ICONS = {
    card: ['M3.5 6.5h17v11h-17z', 'M3.5 10h17', 'M7 14.2h3.5'],
    compare: ['M5 8h13', 'M15 5l3 3-3 3', 'M19 16H6', 'M9 13l-3 3 3 3'],
    cards: ['M12 3.5l8 4.5-8 4.5-8-4.5z', 'M4 12l8 4.5 8-4.5', 'M4 16l8 4.5 8-4.5'],
    accounts: ['M4 6.5h16v11H4z', 'M8.5 10.5a1.8 1.8 0 1 0 0 3.6 1.8 1.8 0 0 0 0-3.6z', 'M6.5 15.5c.6-1.4 1.6-2 3.5-2s2.9.6 3.5 2M14 10.5h3.5M14 13.5h2.5'],
    spark: ['M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9L12 17.5l-1.9-5.1L5 10.5l5.1-1.9z', 'M18.5 3.5v3M17 5h3'],
    search: ['M10.5 5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11z', 'M14.5 14.5L19 19'],
    arrow: ['M5 12h14', 'M13 6l6 6-6 6'],
    check: ['M5 12.5l4.5 4.5L19 7.5'],
    plug: ['M9 7V4M15 7V4', 'M8 7h8v4a4 4 0 0 1-8 0z', 'M12 15v5'],
    workspace: ['M4 6.5h6l1.6 2H20v10.5H4z', 'M4 10.5h16'],
    today: ['M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', 'M12 3v2M12 19v2M3 12h2M19 12h2', 'M5.6 5.6L7 7M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4'],
    perks: ['M12 3.8l2.5 5.1 5.6.8-4.1 4 1 5.6L12 16.6l-5 2.7 1-5.6-4.1-4 5.6-.8z'],
    deadlines: ['M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z', 'M12 8v4.5l3 1.8'],
    chevron: ['M6 9l6 6 6-6'],
    tools: ['M5 7h14M5 12h14M5 17h14', 'M9 5v4M15 10v4M11 15v4'],
    news: ['M5 4.5h11l3 3V19.5H5z', 'M8 9h6M8 12h6M8 15h4'],
  };

  const DARK_TOKENS =
    '--rv-bg:#08090b;--rv-surface:#1c1c1f;--rv-surface-2:#27272b;--rv-ink:#f6f5f3;--rv-ink-2:#b3b2b8;--rv-ink-3:#96959c;--rv-line:rgba(255,255,255,.09);--rv-hair:rgba(255,255,255,.08);--rv-accent-ink:#ff985c;--rv-gain-ink:#85dcb0;--rv-error-ink:#ff7a6b;--rv-field:color-mix(in srgb,var(--rv-surface) 45%,var(--rv-bg));--rv-field-line:color-mix(in srgb,var(--rv-ink) 16%,transparent);--rv-tile:#242428;--rv-tile-line:rgba(255,255,255,.1);--rv-tile-shadow:0 1px 2px rgba(0,0,0,.5),0 4px 12px rgba(0,0,0,.3);--rv-shadow-sm:0 0 0 1px rgba(255,255,255,.04);--rv-shadow-md:0 0 0 1px rgba(255,255,255,.05),0 12px 32px rgba(0,0,0,.55)';
  const STYLE = `
.rv-client{--rv-bg:var(--dsw-alias-bg-base,#f3f3f6);--rv-surface:var(--dsw-alias-bg-layer-1,#fff);--rv-surface-2:var(--dsw-alias-bg-layer-2,#ececee);--rv-ink:var(--dsw-alias-label-primary,#202023);--rv-ink-2:var(--dsw-alias-label-secondary,#454a51);--rv-ink-3:var(--dsw-alias-label-tertiary,#595f67);--rv-line:var(--dsw-alias-border-l2,rgba(0,0,0,.1));--rv-hair:var(--dsw-alias-border-l1,rgba(0,0,0,.075));--rv-accent:#ff6b2c;--rv-on-accent:#2c170c;--rv-accent-ink:#a93800;--rv-accent-soft:color-mix(in srgb,var(--rv-accent) 12%,var(--rv-surface));--rv-gold:#ffb100;--rv-gain:#17c964;--rv-gain-ink:#216b47;--rv-error:#d64545;--rv-error-ink:#b3261e;--rv-field:var(--rv-surface);--rv-field-line:color-mix(in srgb,var(--rv-ink) 17%,transparent);--rv-tile:#ffffff;--rv-tile-line:rgba(0,0,0,.09);--rv-tile-shadow:0 1px 2px rgba(0,0,0,.14),0 3px 8px rgba(0,0,0,.08);--rv-shadow-sm:0 1px 2px rgba(0,0,0,.04);--rv-shadow-md:0 1px 2px rgba(0,0,0,.04),0 12px 30px rgba(0,0,0,.08);--rv-radius-sm:8px;--rv-radius-md:12px;--rv-radius-lg:16px;--rv-radius-pill:999px;--rv-ease:cubic-bezier(.2,.8,.2,1);--rv-spring:cubic-bezier(.16,1,.3,1);font:13.5px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI Variable","Segoe UI","PingFang SC","Hiragino Sans","Microsoft YaHei UI","Noto Sans JP",sans-serif;color:var(--rv-ink);box-sizing:border-box}
.rv-client *{box-sizing:border-box}
@media(prefers-color-scheme:dark){:root:not([data-theme=light]) .rv-client{${DARK_TOKENS}}}
:root[data-theme=dark] .rv-client,body[data-ds-dark-theme] .rv-client{${DARK_TOKENS}}
.rv-main{width:100%;height:100%;overflow:auto;display:flex;justify-content:center;padding:28px 24px 32px;min-width:0}
.rv-main-inner{width:100%;max-width:720px;min-width:0;margin:auto 0}
.rv-pane{display:flex;flex-direction:column;min-width:0;padding:14px 12px 18px}
.rv-workbench{display:flex;flex-direction:column;gap:14px;min-width:0;position:relative}
.rv-head{display:flex;align-items:center;gap:10px;min-width:0;padding:0 2px}
.rv-brand-tile{display:inline-grid;place-items:center;flex:none;width:34px;height:34px;border-radius:10px;background:#ffffff;border:1px solid var(--rv-tile-line);box-shadow:var(--rv-tile-shadow);user-select:none}
:root[data-theme=dark] .rv-brand-tile,body[data-ds-dark-theme] .rv-brand-tile{background:#242428}
@media(prefers-color-scheme:dark){:root:not([data-theme=light]) .rv-brand-tile{background:#242428}}
.rv-brand-tile .rv-pinwheel-rotor{transition:transform 900ms var(--rv-spring)}
.rv-brand-tile:hover .rv-pinwheel-rotor{transform:rotate(180deg)}
.rv-title{font-size:15px;font-weight:700;letter-spacing:-.015em;white-space:nowrap}
.rv-spacer{flex:1;min-width:0}
.rv-status-pill{display:inline-flex;align-items:center;gap:6px;min-height:28px;padding:4px 10px;border:1px solid var(--rv-hair);border-radius:var(--rv-radius-pill);background:var(--rv-surface);color:var(--rv-ink-2);font:inherit;font-size:12px;font-weight:600;line-height:1;cursor:pointer;transition:border-color 160ms var(--rv-ease),background-color 160ms var(--rv-ease),color 160ms var(--rv-ease)}
.rv-status-pill:hover{border-color:var(--rv-line);background:var(--rv-surface-2);color:var(--rv-ink)}
.rv-status-pill:active{transform:scale(.985)}
.rv-status-pill:focus-visible,.rv-tab:focus-visible,.rv-subpill:focus-visible,.rv-chip-btn:focus-visible,.rv-primary:focus-visible,.rv-quick-card:focus-visible,.rv-tile-btn:focus-visible,.rv-connect-inline:focus-visible,.rv-details summary:focus-visible{outline:2px solid var(--rv-accent);outline-offset:2px}
.rv-status-dot{width:7px;height:7px;border-radius:50%;background:var(--rv-ink-3);opacity:.75;flex:none}
.rv-status-pill.is-on .rv-status-dot{background:var(--rv-gain);opacity:1;box-shadow:0 0 0 3px color-mix(in srgb,var(--rv-gain) 18%,transparent)}
.rv-status-pill.is-on{color:var(--rv-ink)}
.rv-tabs{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:2px;padding:3px;border:1px solid var(--rv-hair);border-radius:var(--rv-radius-pill);background:var(--rv-surface-2);min-width:0}
.rv-tab{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-width:0;min-height:32px;padding:5px 6px;border:1px solid transparent;border-radius:var(--rv-radius-pill);background:transparent;color:var(--rv-ink-2);font:inherit;font-size:12px;font-weight:600;white-space:nowrap;cursor:pointer;transition:background-color 160ms var(--rv-ease),border-color 160ms var(--rv-ease),color 160ms var(--rv-ease),box-shadow 160ms var(--rv-ease)}
.rv-tab:hover{color:var(--rv-ink)}
.rv-tab.is-on{border-color:var(--rv-hair);background:var(--rv-surface);color:var(--rv-ink);box-shadow:0 1px 2px rgba(0,0,0,.07)}
.rv-tab.is-on .rv-icon{color:var(--rv-accent-ink)}
.rv-tab .rv-icon{flex:none;color:var(--rv-ink-3)}
.rv-icon{display:block;flex:none}
.rv-pinwheel{display:block;overflow:visible}
.rv-pinwheel-rotor{transform-box:view-box;transform-origin:50% 50%}
.rv-pinwheel--spin .rv-pinwheel-rotor{animation:rv-turn 1.15s linear infinite}
@keyframes rv-turn{to{transform:rotate(360deg)}}
.rv-composer{display:flex;flex-direction:column;gap:11px;padding:14px 14px 12px;border:1px solid var(--rv-line);border-radius:var(--rv-radius-lg);background:radial-gradient(120% 80% at 0% 0%,color-mix(in srgb,var(--rv-accent) 5%,transparent),transparent 58%),var(--rv-surface);box-shadow:var(--rv-shadow-sm);transition:border-color 180ms var(--rv-ease),box-shadow 180ms var(--rv-ease)}
.rv-composer:focus-within{border-color:var(--rv-accent);box-shadow:0 0 0 3px color-mix(in srgb,var(--rv-accent) 22%,transparent)}
.rv-best-grid{display:grid;grid-template-columns:96px 132px minmax(0,1fr);gap:8px;align-items:stretch}
.rv-compare-grid{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:8px;align-items:end}
.rv-vs{align-self:center;padding-bottom:7px;font-size:11px;font-weight:700;color:var(--rv-ink-3);letter-spacing:.02em}
.rv-field{display:flex;flex-direction:column;gap:4px;min-width:0;padding:7px 10px 6px;border:1px solid var(--rv-field-line);border-radius:var(--rv-radius-md);background:var(--rv-field);cursor:text;transition:border-color 160ms var(--rv-ease),box-shadow 160ms var(--rv-ease)}
.rv-field:focus-within{border-color:var(--rv-accent);box-shadow:0 0 0 3px color-mix(in srgb,var(--rv-accent) 16%,transparent)}
.rv-field-label{font-size:11px;font-weight:600;line-height:1.2;color:var(--rv-ink-3);overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rv-input{display:block;width:100%;min-width:0;height:22px;padding:0;border:0;outline:0;background:transparent;color:var(--rv-ink);font:inherit;font-size:14px;font-weight:500;line-height:22px}
.rv-input::placeholder{color:var(--rv-ink-3);opacity:.78;font-weight:450}
.rv-num{font-variant-numeric:tabular-nums}
.rv-select-wrap{position:relative;display:flex;align-items:center}
.rv-select{appearance:none;-webkit-appearance:none;cursor:pointer;padding-right:16px}
.rv-select-chevron{position:absolute;right:0;top:50%;transform:translateY(-50%);pointer-events:none;color:var(--rv-ink-3)}
.rv-search-field{cursor:text}
.rv-input-row{display:flex;align-items:center;gap:7px;min-width:0;color:var(--rv-ink-3)}
.rv-input-row .rv-input{flex:1}
.rv-subtoggle{display:inline-flex;align-items:center;gap:2px;width:fit-content;padding:2px;border:1px solid var(--rv-hair);border-radius:var(--rv-radius-pill);background:var(--rv-surface-2)}
.rv-subpill{display:inline-flex;align-items:center;justify-content:center;gap:5px;min-height:26px;padding:3px 10px;border:1px solid transparent;border-radius:var(--rv-radius-pill);background:transparent;color:var(--rv-ink-2);font:inherit;font-size:11.5px;font-weight:600;line-height:1.2;white-space:nowrap;cursor:pointer;transition:background-color 140ms var(--rv-ease),border-color 140ms var(--rv-ease),color 140ms var(--rv-ease)}
.rv-subpill:hover{color:var(--rv-ink)}
.rv-subpill.is-on{border-color:var(--rv-hair);background:var(--rv-surface);color:var(--rv-ink);box-shadow:0 1px 2px rgba(0,0,0,.06)}
.rv-subpill.is-on .rv-icon{color:var(--rv-accent-ink)}
.rv-subpill .rv-icon{color:var(--rv-ink-3)}
.rv-chip-row{display:flex;flex-wrap:wrap;align-items:center;gap:6px;min-width:0}
.rv-chip-btn{display:inline-flex;align-items:center;justify-content:center;min-height:28px;padding:4px 10px;border:1px solid var(--rv-hair);border-radius:var(--rv-radius-pill);background:transparent;color:var(--rv-ink-2);font:inherit;font-size:12px;font-weight:600;line-height:1.2;white-space:nowrap;cursor:pointer;transition:background-color 140ms var(--rv-ease),border-color 140ms var(--rv-ease),color 140ms var(--rv-ease),transform 140ms var(--rv-spring)}
.rv-chip-btn:hover{border-color:var(--rv-line);background:var(--rv-surface-2);color:var(--rv-ink)}
.rv-chip-btn:active{transform:scale(.97)}
.rv-chip-btn.is-on{border-color:color-mix(in srgb,var(--rv-accent) 36%,var(--rv-hair));background:var(--rv-accent-soft);color:var(--rv-accent-ink)}
.rv-composer-foot{display:flex;align-items:center;justify-content:space-between;gap:10px;min-width:0;flex-wrap:wrap}
.rv-channel-row{display:flex;flex-wrap:wrap;align-items:center;gap:6px;min-width:0}
.rv-channel-row .rv-chip-btn{min-height:26px;padding:3px 9px;font-size:11.5px;color:var(--rv-ink-3)}
.rv-channel-row .rv-chip-btn.is-on{border-color:color-mix(in srgb,var(--rv-accent) 30%,var(--rv-hair));color:var(--rv-accent-ink)}
.rv-primary{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:38px;margin-left:auto;padding:8px 16px;border:1px solid transparent;border-radius:var(--rv-radius-md);background:var(--rv-accent);color:var(--rv-on-accent);font:inherit;font-size:13px;font-weight:700;line-height:1.1;white-space:nowrap;cursor:pointer;box-shadow:0 1px 2px rgba(0,0,0,.1);transition:filter 140ms var(--rv-ease),transform 140ms var(--rv-spring)}
.rv-primary:hover{filter:brightness(1.03)}
.rv-primary:active{transform:scale(.985)}
.rv-quick-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;min-width:0}
.rv-quick-card{display:flex;align-items:center;gap:9px;min-width:0;min-height:54px;padding:10px 11px;border:1px solid var(--rv-hair);border-radius:14px;background:var(--rv-surface);color:var(--rv-ink);font:inherit;font-size:12.5px;font-weight:650;text-align:left;cursor:pointer;box-shadow:var(--rv-shadow-sm);transition:transform 180ms var(--rv-spring),border-color 180ms var(--rv-ease),background-color 180ms var(--rv-ease)}
.rv-quick-card:hover{transform:translateY(-1px);border-color:color-mix(in srgb,var(--rv-accent) 24%,var(--rv-hair));background:color-mix(in srgb,var(--rv-surface) 96%,var(--rv-accent) 4%)}
.rv-quick-card:active{transform:scale(.988)}
.rv-quick-icon{display:inline-grid;place-items:center;flex:none;width:28px;height:28px;border-radius:9px;background:var(--rv-accent-soft);color:var(--rv-accent-ink)}
.rv-quick-title{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rv-quick-card .rv-icon:last-child{color:var(--rv-ink-3)}
.rv-accounts-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}
.rv-tile-btn{display:flex;align-items:center;gap:10px;min-width:0;min-height:58px;padding:12px;border:1px solid var(--rv-hair);border-radius:14px;background:var(--rv-surface);color:var(--rv-ink);font:inherit;font-size:13px;font-weight:650;text-align:left;cursor:pointer;box-shadow:var(--rv-shadow-sm);transition:transform 180ms var(--rv-spring),border-color 180ms var(--rv-ease),background-color 180ms var(--rv-ease)}
.rv-tile-btn:hover{transform:translateY(-1px);border-color:color-mix(in srgb,var(--rv-accent) 24%,var(--rv-hair));background:color-mix(in srgb,var(--rv-surface) 96%,var(--rv-accent) 4%)}
.rv-tile-btn:active{transform:scale(.988)}
.rv-tile-icon{display:inline-grid;place-items:center;flex:none;width:34px;height:34px;border-radius:10px;background:var(--rv-accent-soft);color:var(--rv-accent-ink)}
.rv-tile-title{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.rv-tile-btn .rv-icon:last-child{color:var(--rv-ink-3)}
.rv-connect-inline{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:38px;margin-top:10px;padding:8px 14px;border:1px solid var(--rv-line);border-radius:var(--rv-radius-md);background:var(--rv-surface);color:var(--rv-ink);font:inherit;font-size:13px;font-weight:650;cursor:pointer;box-shadow:var(--rv-shadow-sm);transition:border-color 160ms var(--rv-ease),background-color 160ms var(--rv-ease)}
.rv-connect-inline:hover{border-color:color-mix(in srgb,var(--rv-accent) 36%,var(--rv-line));background:var(--rv-surface-2)}
.rv-connect-inline .rv-icon{color:var(--rv-accent-ink)}
.rv-connect-pill{min-height:32px;margin-top:10px;padding:6px 14px;border-radius:var(--rv-radius-pill);font-size:12.5px}
.rv-toast{align-self:flex-end;display:inline-flex;align-items:center;gap:5px;padding:5px 10px;border-radius:var(--rv-radius-pill);background:var(--rv-surface-2);color:var(--rv-ink-2);font-size:12px;font-weight:600}
.rv-toast .rv-icon{color:var(--rv-gain-ink)}
.rv-compact .rv-best-grid{grid-template-columns:1fr 1.2fr}
.rv-compact .rv-field-wide{grid-column:1/-1}
.rv-compact .rv-quick-grid{grid-template-columns:1fr;gap:8px}
.rv-compact .rv-quick-card{min-height:46px;padding:8px 10px}
.rv-compact .rv-tile-btn{padding:10px;gap:8px}
.rv-compact .rv-tile-icon{width:30px;height:30px}
.rv-compact .rv-tile-title{font-size:12px}
.rv-compact .rv-tile-btn > .rv-icon:last-child{display:none}
.rv-compact .rv-tabs{padding:2px}
.rv-compact .rv-tab{gap:0;padding:5px 4px;font-size:11.5px}
.rv-compact .rv-tab .rv-icon{display:none}
.rv-compact .rv-subpill{padding:3px 8px;font-size:11px}
.rv-compact .rv-composer{padding:12px}
.rv-compact .rv-composer-foot{align-items:stretch}
.rv-compact .rv-composer-foot .rv-primary{flex:1}
.rv-compact .rv-compare-grid{grid-template-columns:minmax(0,1fr);gap:8px}
.rv-compact .rv-vs{display:none}
.rv-tool{display:flex;flex-direction:column;gap:12px;padding:12px 2px;min-width:0}
.rv-tool-head{display:flex;align-items:center;gap:8px;min-width:0}
.rv-tool-head h3{margin:0;font-size:15px;font-weight:700;letter-spacing:-.012em;overflow-wrap:anywhere}
.rv-tool-mark{display:inline-grid;place-items:center;flex:none;width:22px;height:22px;border-radius:6px;background:var(--rv-tile);border:1px solid var(--rv-tile-line)}
.rv-thinking{display:flex;align-items:center;gap:10px;padding:12px 14px;border:1px solid var(--rv-hair);border-radius:var(--rv-radius-lg);background:var(--rv-surface);color:var(--rv-ink-2);font-size:13px;font-weight:600}
.rv-ask-hero{display:flex;flex-direction:column;gap:4px;padding:16px;border:1px solid color-mix(in srgb,var(--rv-accent) 40%,var(--rv-hair));border-radius:18px;background:radial-gradient(120% 80% at 0% 0%,color-mix(in srgb,var(--rv-accent) 7%,transparent),transparent 58%),var(--rv-surface);box-shadow:inset 0 1px 0 rgba(255,255,255,.82),0 18px 42px -30px color-mix(in srgb,var(--rv-accent) 38%,transparent);min-width:0}
.rv-eyebrow{display:inline-flex;width:fit-content;margin:0 0 4px;padding:2px 8px;border-radius:6px;background:color-mix(in srgb,var(--rv-accent) 14%,transparent);color:var(--rv-accent-ink);font-size:12px;font-weight:650}
.rv-hero-name{margin:0;font-size:22px;font-weight:700;line-height:1.2;letter-spacing:-.012em;overflow-wrap:anywhere}
.rv-hero-bank{margin:0 0 8px;color:var(--rv-ink-2);font-size:14px}
.rv-hero-figure{margin:0 0 6px;font-size:26px;font-weight:750;line-height:1.1;letter-spacing:-.02em;font-variant-numeric:tabular-nums;color:var(--rv-accent-ink)}
.rv-hero-pills{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:2px}
.rv-rate-pill{display:inline-flex;align-items:center;padding:2px 8px;border-radius:var(--rv-radius-pill);background:var(--rv-accent-soft);color:var(--rv-accent-ink);font-size:12px;font-weight:700;font-variant-numeric:tabular-nums}
.rv-meta{margin:0;color:var(--rv-ink-3);font-size:12px}
.rv-chip{display:inline-flex;align-items:center;gap:4px;border:1px solid var(--rv-line);border-radius:var(--rv-radius-pill);padding:2px 8px;font-size:11.5px;line-height:1.45;background:transparent;color:var(--rv-ink-2);font-weight:600}
.rv-chip.is-ok{color:var(--rv-gain-ink);border-color:color-mix(in srgb,var(--rv-gain) 30%,var(--rv-hair))}
.rv-chip.is-warn{border-color:transparent;background:color-mix(in srgb,var(--rv-accent) 12%,var(--rv-surface));color:var(--rv-accent-ink)}
.rv-chip.is-brand{border-color:color-mix(in srgb,var(--rv-accent) 36%,var(--rv-hair));color:var(--rv-accent-ink)}
.rv-rows{display:grid;gap:8px;list-style:none;margin:0;padding:0}
.rv-rank-row{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:10px;align-items:center;padding:10px 12px;border:1px solid var(--rv-hair);border-radius:var(--rv-radius-md);background:var(--rv-surface)}
.rv-rank{display:inline-grid;place-items:center;width:24px;height:24px;border-radius:50%;background:var(--rv-surface-2);font-size:12px;font-weight:700;color:var(--rv-ink-2)}
.rv-rank-main{display:flex;flex-direction:column;gap:2px;min-width:0}
.rv-rank-main strong{font-size:13.5px;overflow-wrap:anywhere}
.rv-rank-rule{font-size:11.5px;color:var(--rv-ink-3);overflow-wrap:anywhere}
.rv-rank-value{font-size:14px;font-weight:650;font-variant-numeric:tabular-nums;white-space:nowrap}
.rv-details{margin-top:6px}
.rv-details summary{display:inline-flex;align-items:center;gap:4px;min-height:26px;padding:2px 8px 2px 6px;border-radius:var(--rv-radius-pill);font-size:12px;font-weight:600;color:var(--rv-ink-3);cursor:pointer;list-style:none}
.rv-details summary::-webkit-details-marker{display:none}
.rv-details summary:hover{background:var(--rv-surface-2);color:var(--rv-ink)}
.rv-details summary::after{content:"";width:6px;height:6px;border-right:1.5px solid currentColor;border-bottom:1.5px solid currentColor;transform:rotate(45deg);margin-top:-2px;transition:transform 140ms var(--rv-ease)}
.rv-details[open] summary::after{transform:rotate(-135deg);margin-top:2px}
.rv-details-body{display:flex;flex-direction:column;align-items:flex-start;gap:7px;margin-top:6px;padding:10px;border:1px solid var(--rv-hair);border-radius:var(--rv-radius-md);background:color-mix(in srgb,var(--rv-surface-2) 55%,var(--rv-surface))}
.rv-line{font-size:12.5px;margin:0}
.rv-muted{color:var(--rv-ink-3)}
.rv-alert{display:flex;align-items:center;gap:7px;margin:0;padding:8px 10px;border-radius:10px;background:color-mix(in srgb,var(--rv-accent) 10%,var(--rv-surface));color:var(--rv-accent-ink);font-size:12.5px}
.rv-empty{margin:0;padding:10px;border-radius:10px;background:var(--rv-surface-2);color:var(--rv-ink-3);font-size:12.5px}
.rv-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}
.rv-tile{border:1px solid var(--rv-hair);border-radius:var(--rv-radius-md);padding:10px;background:var(--rv-surface)}
.rv-tile-label{font-size:11.5px;color:var(--rv-ink-3);margin:0}
.rv-tile-value{font-size:19px;font-weight:750;margin:3px 0 0;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.rv-card{border:1px solid var(--rv-hair);border-radius:14px;padding:12px;background:var(--rv-surface)}
.rv-card h3{font-size:13px;font-weight:700;margin:0 0 6px;display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.rv-card p{margin:0;color:var(--rv-ink-2);font-size:12.5px}
.rv-facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin:0}
.rv-facts div{background:var(--rv-surface-2);border-radius:10px;padding:7px 9px}
.rv-facts dt{font-size:11.5px;color:var(--rv-ink-3)}
.rv-facts dd{margin:2px 0 0;font-weight:650;overflow-wrap:anywhere}
.rv-section{border-top:1px solid var(--rv-hair);padding-top:10px;display:grid;gap:6px}
.rv-section:first-child{border-top:0;padding-top:0}
.rv-section h4{margin:0;font-size:12.5px;font-weight:700}
.rv-list{list-style:none;margin:0;padding:0;display:grid;gap:5px}
.rv-list li{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:baseline;font-size:12.5px}
.rv-list li strong{font-weight:650}
.rv-json{margin:6px 0 0;padding:8px;border-radius:10px;background:var(--rv-surface-2);font:11.5px/1.45 ui-monospace,SFMono-Regular,Menlo,monospace;overflow-wrap:anywhere;white-space:pre-wrap;max-height:240px;overflow:auto}
@media(pointer:coarse){.rv-chip-btn,.rv-status-pill,.rv-tab{min-height:38px}.rv-primary,.rv-connect-inline,.rv-input{min-height:44px}.rv-input{font-size:16px}}
@media(prefers-reduced-motion:reduce){.rv-client *{transition:none!important;animation:none!important}.rv-details summary::after{transition:none}}
`;

  function objectOf(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value) ? value : {};
  }
  function listOf(value) {
    return Array.isArray(value) ? value : [];
  }
  function textOf(value) {
    if (value === null || value === undefined) return '';
    if (typeof value === 'string') return value;
    if (typeof value === 'number' || typeof value === 'boolean') return String(value);
    if (Array.isArray(value)) return value.map(textOf).filter(Boolean).join(', ');
    return '';
  }
  function partsOf(parts) {
    return parts.map(textOf).filter((part) => part !== '').join(' \u00b7 ');
  }
  function errorOf(value) {
    if (value === null || value === undefined) return '';
    if (typeof value === 'string') return value.trim();
    if (typeof value === 'number' || typeof value === 'boolean') return String(value);
    const record = objectOf(value);
    return partsOf([textOf(record.reason), textOf(record.message), textOf(record.code), textOf(record.name)]);
  }
  function moneyOf(value, fallbackCurrency) {
    const money = objectOf(value);
    if (typeof money.amount !== 'string') return '';
    const currency = money.currency || fallbackCurrency || '';
    return currency ? money.amount + ' ' + currency : money.amount;
  }
  function rateOf(rate) {
    const item = objectOf(rate);
    if (item.type === 'percent' && typeof item.basis_points === 'number') return String(item.basis_points / 100) + '%';
    if (item.type === 'multiplier' && typeof item.tenths === 'number') return String(item.tenths / 10) + 'x';
    if (item.type === 'per_spend' && typeof item.units === 'string') return item.units + ' per ' + textOf(item.spend_minor);
    return '';
  }
  function dayOf(value) {
    return typeof value === 'string' ? value.slice(0, 10) : '';
  }
  function injectStyles() {
    if (typeof document === 'undefined' || !document.head) return;
    if (document.getElementById('rv-dsh-client-style')) return;
    const style = document.createElement('style');
    style.id = 'rv-dsh-client-style';
    style.textContent = STYLE;
    document.head.appendChild(style);
  }
  function copyPrompt(prompt, done) {
    let finished = false;
    function finish(ok) {
      if (finished) return;
      finished = true;
      if (typeof done === 'function') done(ok);
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        const pending = navigator.clipboard.writeText(prompt);
        if (pending && typeof pending.then === 'function') {
          pending.then(() => finish(true), () => finish(false));
          return;
        }
        finish(true);
        return;
      } catch (_error) {
        finish(false);
        return;
      }
    }
    finish(false);
  }
  function readService(ctx, name) {
    if (!ctx) return null;
    try {
      if (typeof ctx.get === 'function') {
        const found = ctx.get(name);
        if (found) return found;
      }
    } catch (_error) {
      // Minimal hosts may not implement service reads.
    }
    try {
      const direct = ctx[name];
      if (direct) return direct;
    } catch (_error) {
      // Ignore guarded getters on a minimal context.
    }
    return null;
  }

  function createPlugin(loaderRequire) {
    let React = null;
    try {
      if (typeof loaderRequire === 'function') React = loaderRequire('react');
    } catch (_error) {
      React = null;
    }
    if (!React && typeof require === 'function') {
      try {
        React = require('react');
      } catch (_error) {
        React = null;
      }
    }
    let runtimeCtx = null;
    let captured = { uiWorkspace: null, pluginNavigation: null, layout: null };

    function h(tag, props, ...children) {
      if (React && typeof React.createElement === 'function') {
        const reactProps = {};
        const source = props || {};
        Object.keys(source).forEach((key) => {
          if (key !== 'children') reactProps[key] = source[key];
        });
        return React.createElement.apply(React, [tag, reactProps].concat(children));
      }
      return { tag, props: props || {}, children: children.filter((child) => child !== null && child !== undefined && child !== false) };
    }
    function el(tag, cls, props, ...kids) {
      const merged = Object.assign({}, props || {});
      if (cls) merged.className = cls;
      return h(tag, merged, ...kids);
    }
    function p(cls, ...kids) {
      return el('p', cls, null, ...kids);
    }
    function div(cls, ...kids) {
      return el('div', cls, null, ...kids);
    }
    function span(cls, ...kids) {
      return el('span', cls, null, ...kids);
    }
    function btn(cls, onClick, ...kids) {
      return el('button', cls, { type: 'button', onClick }, ...kids);
    }
    function submitBtn(cls, ...kids) {
      return el('button', cls, { type: 'submit' }, ...kids);
    }
    function item(key, ...kids) {
      return h('li', { key }, ...kids);
    }
    function useState(initial) {
      if (React && typeof React.useState === 'function') return React.useState(initial);
      return [typeof initial === 'function' ? initial() : initial, () => {}];
    }
    function resolveService(source, name) {
      const given = objectOf(source);
      if (given.services?.[name]) return given.services[name];
      if (given[name]) return given[name];
      const live = readService(runtimeCtx, name);
      if (live) return live;
      return captured[name] || null;
    }
    function icon(name, size, className) {
      return h(
        'svg',
        {
          className: 'rv-icon' + (className ? ' ' + className : ''),
          viewBox: '0 0 24 24',
          width: size || 16,
          height: size || 16,
          fill: 'none',
          stroke: 'currentColor',
          strokeWidth: '1.8',
          strokeLinecap: 'round',
          strokeLinejoin: 'round',
          'aria-hidden': 'true',
          focusable: 'false',
        },
        listOf(ICONS[name]).map((d, index) => h('path', { key: index, d }))
      );
    }
    function Pinwheel(props) {
      const source = objectOf(props);
      const size = typeof source.size === 'number' && source.size >= 12 && source.size <= 96 ? source.size : 24;
      const mono = source.mono === true;
      const blade = (fill, rotate) => h('path', { key: rotate, d: BLADE_PATH, fill, transform: rotate ? 'rotate(' + rotate + ' 50 50)' : undefined, opacity: mono ? (rotate % 180 === 0 ? '1' : '0.62') : undefined });
      return h(
        'svg',
        {
          className: 'rv-pinwheel' + (source.spinning ? ' rv-pinwheel--spin' : '') + (typeof source.className === 'string' && source.className ? ' ' + source.className : ''),
          viewBox: '0 0 100 100',
          width: size,
          height: size,
          'data-brand': 'rewardvane',
          'aria-hidden': 'true',
          focusable: 'false',
        },
        h(
          'g',
          { className: 'rv-pinwheel-rotor' },
          blade(mono ? 'currentColor' : '#FF6B2C', 0),
          blade(mono ? 'currentColor' : '#FFB100', 90),
          blade(mono ? 'currentColor' : '#FF6B2C', 180),
          blade(mono ? 'currentColor' : '#FFB100', 270),
          h('circle', { cx: '50', cy: '50', r: '9', fill: mono ? 'currentColor' : '#FFB100' })
        )
      );
    }
    function RewardVaneGlyph(props) {
      const source = objectOf(props || {});
      const size = typeof source.size === 'number' && source.size >= 16 && source.size <= 20 ? source.size : 18;
      return Pinwheel({ size, mono: true, className: 'rv-glyph' + (typeof source.className === 'string' && source.className ? ' ' + source.className : '') });
    }
    function SidebarPanelIcon(props) {
      const source = objectOf(props || {});
      const size = typeof source.size === 'number' && source.size >= 16 && source.size <= 20 ? source.size : 18;
      return Pinwheel({ size, mono: true, className: source.className });
    }
    function fieldInput(label, value, onChange, options) {
      const opts = objectOf(options);
      return h(
        'label',
        { className: 'rv-field' + (opts.className ? ' ' + opts.className : '') },
        span('rv-field-label', label),
        el('input', 'rv-input' + (opts.numeric ? ' rv-num' : ''), {
          type: 'text', inputMode: opts.inputMode || undefined, value, placeholder: opts.placeholder || '',
          autoComplete: 'off', spellCheck: false, onChange: (event) => onChange(event?.target?.value ?? ''),
        })
      );
    }
    function fieldSelect(label, value, onChange, options) {
      return h(
        'label',
        { className: 'rv-field' },
        span('rv-field-label', label),
        span(
          'rv-select-wrap',
          el('select', 'rv-input rv-select rv-num', { value, onChange: (event) => onChange(event?.target?.value ?? '') }, options.map((option) => h('option', { key: option, value: option }, option))),
          icon('chevron', 12, 'rv-select-chevron')
        )
      );
    }
    function chipButton(label, active, onClick) {
      return btn('rv-chip-btn' + (active ? ' is-on' : ''), onClick, label);
    }
    function buildBestQuery(state) {
      const amount = state.amount.trim();
      const merchant = state.merchant.trim();
      const channel = state.channel;
      const qualifier = channel === 'online' ? 'online' : channel === 'mobile' ? 'mobile wallet' : channel === 'store' ? 'in-store' : '';
      const middle = qualifier ? qualifier + ' ' : '';
      let subject;
      if (amount && merchant) subject = state.currency + ' ' + amount + ' ' + middle + 'purchase at ' + merchant;
      else if (amount) subject = state.currency + ' ' + amount + ' ' + middle + 'purchase';
      else if (merchant) subject = middle + 'purchase at ' + merchant;
      else subject = middle + 'purchase';
      const article = !amount && (channel === 'online' || channel === 'store') ? 'an' : 'a';
      return 'Which card earns the most on ' + article + ' ' + subject + '?';
    }
    function buildRateQuery(value) {
      const query = value.trim();
      return query ? 'Check the current rate or value for ' + query + ' in RewardVane.' : 'Check current FX, point and cashback rates in RewardVane.';
    }
    function buildLoungeQuery(value) {
      const query = value.trim();
      return query ? 'Check airport lounges and travel SIM options for ' + query + '.' : 'Check airport lounges and travel SIM options in RewardVane.';
    }
    function buildFeeQuery(value) {
      const query = value.trim();
      return query ? 'Check the annual fee and listed credits for ' + query + '.' : 'Check annual fees and listed credits for top cards.';
    }
    function buildCompareQuery(state) {
      const first = state.first.trim();
      const second = state.second.trim();
      if (first && second) return 'Compare ' + first + ' and ' + second + ' side by side.';
      if (first) return 'Compare ' + first + ' with another card side by side.';
      if (second) return 'Compare ' + second + ' with another card side by side.';
      return 'Compare two cards side by side.';
    }
    function buildOfferQuery(state) {
      const query = state.query.trim();
      const facet = FACETS.find((entry) => entry.id === state.facet);
      const phrase = facet ? facet.phrase : 'offers';
      if (state.mode === 'lookup') {
        if (query) return 'Look up ' + query + ' in the RewardVane library: ' + phrase + '.';
        return 'Look up ' + phrase + ' for cards in the RewardVane library.';
      }
      if (query) return 'Find ' + phrase + ' for ' + query + ' in RewardVane.';
      return 'Show current ' + phrase + ' across RewardVane.';
    }
    function openBundle(source) {
      const navigation = resolveService(source, 'pluginNavigation');
      if (navigation && typeof navigation.openBundle === 'function') {
        try {
          navigation.openBundle(PACKAGE_ID);
          return true;
        } catch (_error) {
          return false;
        }
      }
      return false;
    }
    function startPrompt(source, prompt) {
      const uiWorkspace = resolveService(source, 'uiWorkspace');
      if (uiWorkspace && typeof uiWorkspace.startSession === 'function') {
        try {
          uiWorkspace.startSession(undefined, { prompt, whenDraftExists: 'replace' });
          return 'started';
        } catch (_error) {
          // Fall through to clipboard when a minimal host refuses navigation.
        }
      }
      return 'copy';
    }
    function StatusPill(props) {
      const source = objectOf(props);
      const connected = source.connected === true;
      return btn(
        'rv-status-pill' + (connected ? ' is-on' : ''),
        (event) => {
          if (event && typeof event.preventDefault === 'function') event.preventDefault();
          openBundle(source);
        },
        span('rv-status-dot', null),
        connected ? 'Connected' : 'Connect'
      );
    }

    function Workbench(props) {
      const source = objectOf(props);
      const compact = source.compact === true || source.variant === 'sidebar';
      const connected = source.connected === true;
      const [mode, setMode] = useState(source.initialMode || 'tools');
      const [toolMode, setToolMode] = useState(source.initialToolMode || 'spend');
      const [currency, setCurrency] = useState('USD');
      const [amount, setAmount] = useState('');
      const [merchant, setMerchant] = useState('');
      const [channel, setChannel] = useState('auto');
      const [rateInput, setRateInput] = useState('');
      const [loungeInput, setLoungeInput] = useState('');
      const [feeInput, setFeeInput] = useState('');
      const [firstCard, setFirstCard] = useState('');
      const [secondCard, setSecondCard] = useState('');
      const [offerQuery, setOfferQuery] = useState('');
      const [facet, setFacet] = useState('offers');
      const [offerMode, setOfferMode] = useState(source.initialOfferMode || 'offers');
      const [notice, setNotice] = useState('');

      function flashNotice(value) {
        setNotice(value);
        if (typeof setTimeout === 'function') setTimeout(() => setNotice(''), 1600);
      }
      function submitPrompt(prompt) {
        if (startPrompt(source, prompt) === 'copy') copyPrompt(prompt, (ok) => flashNotice(ok ? 'Copied' : 'Copy failed'));
      }
      function handleTabKey(event, index) {
        if (!event?.key) return;
        let next = index;
        if (event.key === 'ArrowRight') next = (index + 1) % MODES.length;
        else if (event.key === 'ArrowLeft') next = (index - 1 + MODES.length) % MODES.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = MODES.length - 1;
        else return;
        if (typeof event.preventDefault === 'function') event.preventDefault();
        setMode(MODES[next].id);
        const parent = event.currentTarget?.parentElement;
        const target = parent?.children?.[next];
        if (target && typeof target.focus === 'function') target.focus();
      }

      const header = div(
        'rv-head',
        span('rv-brand-tile', Pinwheel({ size: 22 })),
        span('rv-title', 'RewardVane'),
        span('rv-spacer', null),
        StatusPill({ connected, services: source.services, pluginNavigation: source.pluginNavigation })
      );
      const tabs = el(
        'div', 'rv-tabs', { role: 'tablist', 'aria-label': 'RewardVane modes' },
        MODES.map((tab, index) =>
          el('button', 'rv-tab' + (mode === tab.id ? ' is-on' : ''), {
            key: tab.id, type: 'button', role: 'tab', 'aria-selected': mode === tab.id ? 'true' : 'false',
            tabIndex: mode === tab.id ? 0 : -1, onClick: () => setMode(tab.id), onKeyDown: (event) => handleTabKey(event, index),
          }, icon(tab.icon, 15), span(null, tab.label))
        )
      );

      function tilePanel(tiles, connectClass) {
        return div('rv-accounts-panel',
          div('rv-accounts-grid', tiles.map((tile) =>
            btn('rv-tile-btn', () => submitPrompt(tile.prompt), span('rv-tile-icon', icon(tile.icon, 18)), span('rv-tile-title', tile.title), icon('arrow', 14))
          )),
          connected ? null : btn(connectClass, () => openBundle(source), icon('plug', 14), 'Connect')
        );
      }
      const offerSwitch = el('div', 'rv-subtoggle', { role: 'group', 'aria-label': 'Offer views' },
        OFFER_VIEWS.map((view) =>
          el('button', 'rv-subpill' + (offerMode === view.id ? ' is-on' : ''), {
            key: view.id, type: 'button', 'aria-pressed': offerMode === view.id ? 'true' : 'false', onClick: () => setOfferMode(view.id),
          }, icon(view.icon, 12), span(null, view.label))
        )
      );

      let panel;
      if (mode === 'today') {
        panel = tilePanel(TODAY_TILES, 'rv-connect-inline rv-connect-pill');
      } else if (mode === 'offers') {
        if (offerMode === 'compare') {
          panel = el('form', 'rv-composer', {
            onSubmit: (event) => {
              if (event && typeof event.preventDefault === 'function') event.preventDefault();
              submitPrompt(buildCompareQuery({ first: firstCard, second: secondCard }));
            },
          },
            offerSwitch,
            div('rv-compare-grid',
              fieldInput('First card', firstCard, setFirstCard, { placeholder: 'Sapphire Reserve' }),
              span('rv-vs', 'vs'),
              fieldInput('Second card', secondCard, setSecondCard, { placeholder: 'Venture X' })
            ),
            div('rv-composer-foot', span('rv-spacer', null), submitBtn('rv-primary', icon('compare', 14), 'Compare'))
          );
        } else {
          panel = el('form', 'rv-composer', {
            onSubmit: (event) => {
              if (event && typeof event.preventDefault === 'function') event.preventDefault();
              submitPrompt(buildOfferQuery({ query: offerQuery, facet: facet, mode: offerMode }));
            },
          },
            offerSwitch,
            h('label', { className: 'rv-field rv-search-field' },
              span('rv-field-label', 'Search offers, perks or cards'),
              span('rv-input-row', icon('search', 15), el('input', 'rv-input', {
                type: 'search', value: offerQuery, placeholder: 'Sapphire, dining, annual fee\u2026', autoComplete: 'off', spellCheck: false,
                onChange: (event) => setOfferQuery(event?.target?.value ?? ''),
              }))
            ),
            div('rv-chip-row', FACETS.map((entry) => chipButton(entry.label, facet === entry.id, () => setFacet(entry.id)))),
            div('rv-composer-foot', span('rv-spacer', null), submitBtn('rv-primary', icon('search', 14), offerMode === 'offers' ? 'Search' : 'Look up'))
          );
        }
      } else if (mode === 'accounts') {
        panel = tilePanel(ACCOUNT_TILES, 'rv-connect-inline');
      } else {
        const toolSwitch = el('div', 'rv-subtoggle', { role: 'group', 'aria-label': 'Tools' },
          TOOL_VIEWS.map((view) =>
            el('button', 'rv-subpill' + (toolMode === view.id ? ' is-on' : ''), {
              key: view.id, type: 'button', 'aria-pressed': toolMode === view.id ? 'true' : 'false', onClick: () => setToolMode(view.id),
            }, span(null, view.label))
          )
        );
        const toolsChildren = [toolSwitch];
        if (toolMode === 'rates') {
          toolsChildren.push(
            fieldInput('Currency pair, programme or shop', rateInput, setRateInput, { placeholder: 'USD/JPY, Amex MR, Sephora\u2026' }),
            div('rv-composer-foot', span('rv-spacer', null), submitBtn('rv-primary', icon('spark', 14), 'Ask'))
          );
        } else if (toolMode === 'lounges') {
          toolsChildren.push(
            fieldInput('Airport, city or card', loungeInput, setLoungeInput, { placeholder: 'NRT, Tokyo, Amex Platinum\u2026' }),
            div('rv-composer-foot', span('rv-spacer', null), submitBtn('rv-primary', icon('spark', 14), 'Ask'))
          );
        } else if (toolMode === 'fee') {
          toolsChildren.push(
            fieldInput('Card name', feeInput, setFeeInput, { placeholder: 'Amex Gold, Sapphire Reserve\u2026' }),
            div('rv-composer-foot', span('rv-spacer', null), submitBtn('rv-primary', icon('spark', 14), 'Ask'))
          );
        } else {
          toolsChildren.push(
            div('rv-best-grid',
              fieldSelect('Currency', currency, setCurrency, CURRENCIES),
              fieldInput('Amount', amount, setAmount, { numeric: true, inputMode: 'decimal', placeholder: '120' }),
              fieldInput('Merchant or category', merchant, setMerchant, { className: 'rv-field-wide', placeholder: 'Dinner, airline\u2026' })
            ),
            div('rv-chip-row', CATEGORIES.map((category) => chipButton(category, merchant.toLowerCase() === category.toLowerCase(), () => setMerchant(category)))),
            div('rv-composer-foot',
              div('rv-channel-row', CHANNELS.map((entry) => chipButton(entry.label, channel === entry.id, () => setChannel(entry.id)))),
              submitBtn('rv-primary', icon('spark', 14), 'Ask')
            )
          );
        }
        panel = el('form', 'rv-composer', {
          onSubmit: (event) => {
            if (event && typeof event.preventDefault === 'function') event.preventDefault();
            const prompt = toolMode === 'rates' ? buildRateQuery(rateInput) : toolMode === 'lounges' ? buildLoungeQuery(loungeInput) : toolMode === 'fee' ? buildFeeQuery(feeInput) : buildBestQuery({ currency, amount, merchant, channel });
            submitPrompt(prompt);
          },
        }, ...toolsChildren);
      }

      return div('rv-workbench' + (compact ? ' rv-compact' : ''),
        header,
        tabs,
        panel,
        div('rv-quick-grid', QUICK_ASKS.map((ask) =>
          btn('rv-quick-card', () => submitPrompt(ask.prompt), span('rv-quick-icon', icon(ask.icon, 16)), span('rv-quick-title', ask.title), icon('arrow', 13))
        )),
        notice ? div('rv-toast', icon('check', 13), notice) : null
      );
    }
    function MainPanel(props) {
      return h('div', { className: 'rv-client rv-main', 'data-panel': SLUG },
        div('rv-main-inner', Workbench(Object.assign({}, objectOf(props), { compact: false })))
      );
    }
    function SidebarPane(props) {
      return h('div', { className: 'rv-client rv-pane', 'data-plugin': SLUG },
        Workbench(Object.assign({}, objectOf(props), { compact: true }))
      );
    }
    function SidebarTabTitle() {
      return 'RewardVane';
    }

    function chip(label, tone) {
      return span('rv-chip' + (tone ? ' is-' + tone : ''), label);
    }
    function emptyLine(label) {
      return p('rv-empty', label);
    }
    function alertLine(label) {
      return h('p', { className: 'rv-alert', role: 'status' }, label);
    }
    function section(title, ...children) {
      return div('rv-section', h('h4', null, title), ...children);
    }
    function factRow(label, value) {
      if (value === null || value === undefined || value === '') return null;
      return h('div', { key: String(label) }, h('dt', null, textOf(label)), h('dd', null, textOf(value)));
    }
    function factsFrom(entries) {
      return el('dl', 'rv-facts', null, entries);
    }
    function listItems(className, entries) {
      return entries.length ? el('ul', className, null, entries) : null;
    }
    function simpleList(prefix, entries, renderLine) {
      return listItems('rv-list', entries.map((entry, index) => item(prefix + '-' + index, ...renderLine(entry, index))));
    }
    function listSection(title, prefix, entries, renderLine, empty) {
      return section(title, entries.length ? simpleList(prefix, entries, renderLine) : emptyLine(empty));
    }

    function extractData(value, depth) {
      if (depth > 4 || value === null || value === undefined) return null;
      if (typeof value === 'string') {
        const trimmed = value.trim();
        if (!trimmed || (trimmed.charAt(0) !== '{' && trimmed.charAt(0) !== '[')) return null;
        try {
          return extractData(JSON.parse(trimmed), depth + 1);
        } catch (_error) {
          return null;
        }
      }
      if (typeof value !== 'object') return null;
      if (Array.isArray(value)) return value.length ? { items: value } : null;
      const record = value;
      if (record.structuredContent !== null && typeof record.structuredContent === 'object' && !Array.isArray(record.structuredContent)) return record.structuredContent;
      if (record.output !== undefined) {
        const fromOutput = extractData(record.output, depth + 1);
        if (fromOutput) return fromOutput;
      }
      if (record.result !== undefined) {
        const fromResult = extractData(record.result, depth + 1);
        if (fromResult) return fromResult;
      }
      if (Array.isArray(record.content)) {
        for (let i = 0; i < record.content.length; i++) {
          const block = objectOf(record.content[i]);
          if (block.type === 'text' && typeof block.text === 'string') {
            const parsed = extractData(block.text, depth + 1);
            if (parsed) return parsed;
          }
        }
      }
      return Object.keys(record).length ? record : null;
    }
    function resultData(props) {
      const source = objectOf(props);
      const block = objectOf(source.block);
      const candidates = [source.result, source.output, source.structuredContent, block.result, block.output, block.data, block.structuredContent, block];
      for (let i = 0; i < candidates.length; i++) {
        const found = extractData(candidates[i], 0);
        if (found) return found;
      }
      return null;
    }
    function textBlocksOf(value) {
      return listOf(objectOf(value).content).map(objectOf).filter((block) => block.type === 'text' && typeof block.text === 'string').map((block) => block.text);
    }
    function rawToolNameOf(props) {
      const source = objectOf(props);
      const block = objectOf(source.block);
      return textOf(source.toolName || source.name || source.tool || block.name || block.toolName || '');
    }
    function toolNameOf(props) {
      return textOf(rawToolNameOf(props)).replace(WIRE_PREFIX, '');
    }
    function titleOfTool(toolName) {
      const titles = {
        best_card_for_purchase: 'Which card pays most', top_cards_for_purchase: 'Top cards for this purchase',
        compare_purchase: 'Your card comparison', get_card: 'Card details', compare_cards: 'Cards side by side',
        get_workspace: 'Your workspace', get_overview: 'Your cards at a glance', prepare_purchase: 'Purchase preparation',
        prepare_task: 'Task preparation', find_cards: 'Card library results', find_benefits: 'Card benefits',
        find_offers: 'Current offers', point_values: 'Point values', annual_fee_value: 'Annual fee value',
        get_next_actions: 'Next actions', get_status: 'Connection status',
      };
      return titles[toolName] || 'RewardVane result';
    }
    function statusOfTool(toolName) {
      if (['get_workspace', 'get_overview', 'compare_purchase', 'get_next_actions', 'prepare_task', 'get_status'].includes(toolName)) return 'Reading workspace\u2026';
      return 'Checking cards\u2026';
    }
    function decisionText(rule) {
      const value = objectOf(rule);
      return partsOf([textOf(value.applies_to), rateOf(value.rate), value.place && value.place !== 'any' ? textOf(value.place) : '', value.channel && value.channel !== 'any' ? textOf(value.channel) : '']);
    }
    function dateText(value) {
      return typeof value === 'string' && value ? 'as of ' + dayOf(value) : '';
    }
    function metaLine(list) {
      const line = partsOf(list);
      return line ? p('rv-meta', line) : null;
    }

    function rankingDetailLines(ranking, currency) {
      const lines = [];
      const points = objectOf(ranking.ranking_points);
      const fee = objectOf(ranking.ranking_foreign_fee);
      const converted = objectOf(ranking.ranking_converted);
      if (decisionText(ranking.ranking_rule)) lines.push(p('rv-line', span('rv-muted', 'Rule: '), decisionText(ranking.ranking_rule)));
      if (points.earned !== undefined || points.unit) lines.push(chip(partsOf([textOf(points.earned) + ' ' + textOf(points.unit), moneyOf(points.worth, currency)]), 'ok'));
      if (fee.basis_points !== undefined) lines.push(chip('FX fee ' + rateOf({ type: 'percent', basis_points: fee.basis_points }) + (moneyOf(fee, currency) ? ' ' + moneyOf(fee, currency) : ''), 'warn'));
      if (converted.rate) lines.push(chip(partsOf(['Converted ' + textOf(converted.rate), converted.rate_as_of ? dayOf(converted.rate_as_of) : ''])));
      listOf(ranking.conditional_lines).forEach((line) => {
        lines.push(p('rv-line', decisionText(line), line.would_add ? ' +' + moneyOf(line.would_add, currency) : ''));
      });
      listOf(ranking.ranking_extras).forEach((line) => {
        if (line.adds) lines.push(p('rv-line', '+' + moneyOf(line.adds, currency)));
      });
      listOf(ranking.would_pay_more_if).forEach((line) => {
        lines.push(p('rv-line', decisionText(line), line.would_add ? ' +' + moneyOf(line.would_add, currency) : ''));
      });
      if (textOf(ranking.assumed_path?.channel)) lines.push(alertLine('Assumes a payment path not confirmed in this answer.'));
      return lines;
    }

    function renderRankingBody(data) {
      const ranked = listOf(data.ranked);
      const purchase = objectOf(data.purchase);
      const currency = textOf(purchase.currency || data.currency);
      const partial = data.stale === true || data.conditions_unconfirmed === true || Number(data.evidence_excluded) > 0;
      const children = [];
      const sub = metaLine([moneyOf(purchase, currency), textOf(purchase.merchant), purchase.on ? dayOf(purchase.on) : '', purchase.kind && purchase.kind !== 'any' ? textOf(purchase.kind) : '', purchase.place && purchase.place !== 'any' ? textOf(purchase.place) : '', dateText(data.as_of)]);
      if (sub) children.push(sub);
      if (partial) children.push(alertLine('Some conditions are unconfirmed.'));
      if (!ranked.length) {
        children.push(emptyLine(textOf(objectOf(data.comparison).outcome) || 'No ranked cards are in this answer.'));
        return children;
      }
      const best = data.unique_leader === true && !partial;
      if (!best) children.push(alertLine('No single leader. Compare the conditions.'));
      const top = objectOf(ranked[0]);
      const topCard = objectOf(top.card);
      const topRule = objectOf(top.ranking_rule);
      const topRate = rateOf(topRule.rate);
      const topContext = partsOf([textOf(topRule.applies_to), topRule.place && topRule.place !== 'any' ? textOf(topRule.place) : '', topRule.channel && topRule.channel !== 'any' ? textOf(topRule.channel) : '']);
      const topDetails = rankingDetailLines(top, currency);
      const hero = [p('rv-eyebrow', best ? 'Best match' : 'Top card'), el('h3', 'rv-hero-name', null, textOf(topCard.name) || textOf(top.card_name) || 'Card')];
      const bank = partsOf([textOf(topCard.bank), textOf(data.ranking_mode || 'attainable')]);
      if (bank) hero.push(p('rv-hero-bank', bank));
      hero.push(p('rv-hero-figure', moneyOf(objectOf(top.ranking_value), currency) || 'Unknown'));
      const pills = [];
      if (topRate) pills.push(span('rv-rate-pill', topRate));
      if (topContext) pills.push(chip(topContext));
      if (pills.length) hero.push(div('rv-hero-pills', pills));
      if (topDetails.length) hero.push(h('details', { className: 'rv-details' }, h('summary', null, 'Details'), div('rv-details-body', topDetails)));
      children.push(div('rv-ask-hero', hero));
      const rest = ranked.slice(1);
      if (rest.length) {
        children.push(el('ol', 'rv-rows', null, rest.map((entry, index) => {
          const card = objectOf(entry.card);
          const rule = decisionText(entry.ranking_rule);
          return h('li', { key: 'rank-' + index, className: 'rv-rank-row' },
            span('rv-rank', String(index + 2)),
            div('rv-rank-main', el('strong', null, null, textOf(card.name) || textOf(entry.card_name)), rule ? span('rv-rank-rule', rule) : null),
            span('rv-rank-value', moneyOf(objectOf(entry.ranking_value), currency) || 'Unknown')
          );
        })));
      }
      const skipped = listOf(data.not_counted);
      if (skipped.length) {
        children.push(h('details', { className: 'rv-details' }, h('summary', null, 'Not counted (' + String(skipped.length) + ')'),
          div('rv-details-body', simpleList('skip', skipped, (entry) => [h('strong', null, textOf(objectOf(entry.card).name)), span('rv-muted', textOf(entry.reason))]))
        ));
      }
      return children;
    }

    function renderCardSheet(card) {
      const data = objectOf(card);
      const currency = textOf(data.currency);
      const fee = objectOf(data.annual_fee);
      const feeText = fee.amount ? moneyOf(fee, currency) : fee.amount_minor !== undefined && fee.amount_minor !== null ? textOf(fee.amount_minor) + ' (minor)' : 'Not recorded';
      const foreign = data.foreign_fee_basis_points === null || data.foreign_fee_basis_points === undefined ? 'Not recorded' : rateOf({ type: 'percent', basis_points: data.foreign_fee_basis_points });
      const facts = factsFrom([factRow('Annual fee', feeText), factRow('Foreign fee', foreign), factRow('Network', data.network), factRow('Checked on', dayOf(data.checked_on))]);
      const earn = listOf(data.earn);
      const perks = listOf(data.perks).length ? listOf(data.perks) : listOf(data.benefits);
      const offers = listOf(data.offers);
      return el('section', 'rv-card', null,
        el('h3', null, null, textOf(data.name) || 'Card'),
        p('rv-meta', partsOf([textOf(data.bank), textOf(data.reward)])),
        facts,
        earn.length ? section('Earning', simpleList('earn', earn.slice(0, 8), (line) => [span(null, partsOf([line.scope, line.place, line.channel])), h('strong', null, rateOf(line.rate) || textOf(line.rate?.basis_points))])) : null,
        perks.length ? section('Perks', simpleList('perk', perks.slice(0, 8), (perk) => [h('strong', null, textOf(perk.kind) || textOf(perk.title)), textOf(perk.detail), perk.valid_until ? span('rv-muted', 'until ' + dayOf(perk.valid_until)) : null])) : null,
        offers.length ? section('Offers', simpleList('offer', offers.slice(0, 6), (offer) => [span(null, textOf(offer.title) || textOf(offer.summary)), offer.end ? span('rv-muted', 'ends ' + dayOf(offer.end)) : null])) : null
      );
    }
    function renderCardsBody(data) {
      if (Array.isArray(data.cards)) {
        if (!data.cards.length) return [emptyLine('No cards in this comparison.')];
        return [div('rv-grid', data.cards.map((card, index) => h('div', { key: 'card-' + index }, renderCardSheet(card))))];
      }
      return [renderCardSheet(objectOf(data.card).name ? data.card : data)];
    }

    function renderWorkspaceBody(data) {
      const output = [];
      const focus = textOf(data.focus);
      const permissions = objectOf(data.permissions);
      const quota = objectOf(data.quota);
      if (typeof data.as_of === 'string') {
        output.push(p('rv-meta', partsOf(['Updated ' + dayOf(data.as_of), data.stale === true ? 'stale' : '', typeof quota.available_after_answer === 'number' ? 'readings left: ' + String(quota.available_after_answer) : ''])));
      }
      if (data.stale === true) output.push(alertLine('This view is stale. Open RewardVane on your phone to refresh.'));
      if (focus && focus !== 'all') output.push(chip('Focus: ' + focus));
      const today = objectOf(data.today);
      if (focus !== 'wallet' && focus !== 'travel') {
        output.push(listSection('Today', 'today', listOf(today.actions).slice(0, 10), (action) => [h('strong', null, textOf(action.subject)), textOf(action.action), action.due ? span('rv-muted', dayOf(action.due)) : null], 'Nothing falls due in the shared parts.'));
      }
      const wallet = objectOf(data.wallet);
      if (focus !== 'travel' && Object.keys(wallet).length) {
        const accounts = listOf(wallet.accounts);
        const cards = listOf(wallet.cards);
        output.push(section('Accounts',
          accounts.length ? simpleList('acct', accounts.slice(0, 10), (account) => [h('strong', null, textOf(account.name)), partsOf([textOf(account.issuer), textOf(account.market), textOf(account.currency), textOf(account.status)])]) : emptyLine(Array.isArray(wallet.accounts) ? 'No accounts are in the shared view.' : 'Accounts are not shared with this connection.'),
          cards.length ? simpleList('wcard', cards.slice(0, 10), (card) => [h('strong', null, textOf(card.name)), partsOf([card.network, card.kind, card.market, card.currency])]) : null
        ));
      }
      if (focus !== 'wallet' && focus !== 'travel' && Array.isArray(data.benefits)) {
        const benefits = listOf(data.benefits);
        output.push(listSection('Benefits', 'benefit', benefits.slice(0, 10), (benefit) => [h('strong', null, textOf(benefit.name)), textOf(benefit.card_name), benefit.left !== null && benefit.left !== undefined ? String(benefit.left) : '', benefit.period_end ? span('rv-muted', 'ends ' + dayOf(benefit.period_end)) : null], 'No benefits are in the shared view.'));
      }
      if (focus !== 'wallet' && focus !== 'travel' && Array.isArray(data.offers)) {
        const offers = listOf(data.offers);
        output.push(listSection('Offers', 'offer', offers.slice(0, 10), (offer) => [h('strong', null, textOf(offer.merchant)), textOf(offer.summary), offer.expires ? span('rv-muted', 'ends ' + dayOf(offer.expires)) : null, textOf(offer.state)], 'No offers are in the shared view.'));
      }
      const calendar = objectOf(data.calendar);
      if (focus !== 'wallet' && Object.keys(calendar).length) {
        const groups = [['deadlines', 'Deadlines', 'subject'], ['subscriptions', 'Subscriptions', 'service'], ['communications', 'Communications', 'label'], ['memberships', 'Memberships', 'program'], ['trips', 'Trips', 'destination']];
        groups.forEach((group) => {
          const key = group[0];
          const list = listOf(calendar[key]);
          if (focus === 'travel' && key !== 'trips' && key !== 'deadlines') return;
          if (!Array.isArray(calendar[key]) && !list.length) return;
          output.push(listSection(group[1], key, list.slice(0, 8), (entry) => [h('strong', null, textOf(entry[group[2]])), partsOf([entry.date ? dayOf(entry.date) : '', entry.next_charge_on ? dayOf(entry.next_charge_on) : '', entry.renewal_on ? dayOf(entry.renewal_on) : '', entry.ends_on ? dayOf(entry.ends_on) : '', entry.valid_until ? dayOf(entry.valid_until) : '', entry.state ? textOf(entry.state) : ''])], 'None in the shared view.'));
        });
      }
      const comparison = objectOf(data.comparison);
      if (Array.isArray(comparison.ranked) && comparison.ranked.length) {
        output.push(section('Purchase comparison', simpleList('cmp', comparison.ranked.slice(0, 6), (entry) => [h('strong', null, textOf(objectOf(entry.card).name) || textOf(entry.card_name)), moneyOf(entry.ranking_value, '')])));
      }
      const hidden = listOf(permissions.not_seen_by_this_key);
      const truncated = listOf(permissions.truncated);
      if (hidden.length || truncated.length) {
        output.push(div('rv-chip-row', hidden.slice(0, 8).map((key) => chip('Not shared: ' + textOf(key), 'warn')), truncated.slice(0, 8).map((key) => chip('Shortened: ' + textOf(key)))));
      }
      return output;
    }

    function renderOverviewBody(data) {
      const output = [];
      const cards = objectOf(data.cards);
      const benefits = objectOf(data.benefits);
      const offers = objectOf(data.offers);
      const deadlines = objectOf(data.deadlines);
      const tiles = [];
      if (cards.count !== undefined) tiles.push(div('rv-tile', p('rv-tile-label', 'Cards'), p('rv-tile-value', textOf(cards.count))));
      if (benefits.left_to_use) {
        const left = objectOf(benefits.left_to_use);
        const amounts = listOf(left.amounts).map((amount) => moneyOf(amount, textOf(amount.currency))).join(' + ');
        tiles.push(div('rv-tile', p('rv-tile-label', 'Left to use'), p('rv-tile-value', amounts || '0'), p('rv-meta', partsOf([Number(left.uses) > 0 ? String(left.uses) + ' uses' : '', Number(left.nights) > 0 ? String(left.nights) + ' nights' : '']))));
      }
      if (benefits.ending_within_30_days !== undefined) tiles.push(div('rv-tile', p('rv-tile-label', 'Benefits ending in 30 days'), p('rv-tile-value', textOf(benefits.ending_within_30_days))));
      if (offers.ending_within_14_days !== undefined) tiles.push(div('rv-tile', p('rv-tile-label', 'Offers ending in 14 days'), p('rv-tile-value', textOf(offers.ending_within_14_days))));
      if (tiles.length) output.push(div('rv-grid', tiles));
      const next = listOf(deadlines.next);
      if (next.length) output.push(listSection('Coming up', 'next', next.slice(0, 8), (entry) => [h('strong', null, textOf(entry.subject)), partsOf([entry.card_name ? textOf(entry.card_name) : '', dayOf(entry.date)])], ''));
      const unseen = listOf(data.not_seen_by_this_key);
      if (unseen.length) output.push(div('rv-chip-row', unseen.map((part) => chip(textOf(part), 'warn'))));
      if (!tiles.length && !next.length && !unseen.length) output.push(emptyLine('No overview data is in this answer.'));
      return output;
    }

    function renderPrepareBody(data) {
      const output = [];
      const question = data.question ? objectOf(data.question) : null;
      const next = objectOf(data.next);
      const facts = objectOf(data.confirmed_facts);
      const missing = listOf(data.missing);
      const calls = listOf(next.calls);
      output.push(p('rv-meta', partsOf([textOf(data.task || 'task'), textOf(data.status || 'needs_input')])));
      if (question) {
        const opts = listOf(question.options);
        output.push(div('rv-card',
          el('h3', null, null, textOf(question.prompt) || textOf(question.id) || 'Next question'),
          question.why ? p(null, textOf(question.why)) : null,
          opts.length ? div('rv-chip-row', opts.map((option) => chip(textOf(option.label) || textOf(option.id), 'brand'))) : null
        ));
      }
      const factEntries = Object.keys(facts).filter((key) => facts[key] !== null && facts[key] !== undefined);
      if (factEntries.length) {
        output.push(section('Confirmed', factsFrom(factEntries.slice(0, 12).map((key) => {
          const value = facts[key];
          return factRow(key, typeof value === 'object' ? JSON.stringify(value) : value);
        }))));
      }
      if (missing.length) output.push(section('Still needed', div('rv-chip-row', missing.map((gap, index) => chip(textOf(gap.key) || String(index), 'warn')))));
      if (calls.length) output.push(section('Next step', simpleList('call', calls, (call) => [h('strong', null, textOf(call.tool)), call.metering ? chip(textOf(call.metering)) : null])));
      listOf(next.notices).forEach((notice, index) => {
        output.push(alertLine(textOf(notice) || 'Notice ' + String(index + 1)));
      });
      return output;
    }

    function renderGenericBody(data) {
      const entries = Object.keys(data).filter((key) => {
        const value = data[key];
        if (value === null || value === undefined || value === '') return false;
        if (Array.isArray(value)) return value.length > 0;
        if (typeof value === 'object') return Object.keys(value).length > 0;
        return true;
      });
      if (!entries.length) return [emptyLine('No details are in this answer.')];
      return [factsFrom(entries.slice(0, 20).map((key) => {
        const value = data[key];
        return factRow(key.replace(/_/g, ' '), value !== null && typeof value === 'object' ? JSON.stringify(value).slice(0, 180) : textOf(value));
      }))];
    }

    function ToolView(props) {
      const source = objectOf(props);
      const block = objectOf(source.block);
      const result = objectOf(source.result || block.result);
      const output = objectOf(source.output || block.output);
      const rawToolName = rawToolNameOf(source);
      const toolName = toolNameOf(source);
      const phase = textOf(source.phase || block.phase || 'result');
      const data = resultData(source);
      const failed = block.isError === true || source.isError === true || result.isError === true || output.isError === true;
      const rawText = partsOf([source.text, block.text, ...textBlocksOf(source), ...textBlocksOf(block), ...textBlocksOf(result), ...textBlocksOf(output)]);
      let errorText = partsOf([errorOf(block.error), errorOf(source.error), errorOf(result.error), errorOf(output.error)]);
      if (!errorText && failed) errorText = rawText ? 'The tool returned an error: ' + rawText.slice(0, 240) : 'The tool returned an error.';
      let body = [];
      if (phase === 'preparing' || phase === 'start') {
        body.push(div('rv-thinking', Pinwheel({ size: 22, spinning: true }), span(null, statusOfTool(toolName))));
      } else if (errorText) {
        body.push(alertLine(errorText));
      } else if (!data) {
        body.push(emptyLine('The result is not structured data.'));
        if (rawText) body.push(el('pre', 'rv-json', null, String(rawText).slice(0, 1200)));
      } else if (['best_card_for_purchase', 'top_cards_for_purchase', 'compare_purchase'].includes(toolName)) {
        body = renderRankingBody(data);
      } else if (['get_card', 'compare_cards'].includes(toolName)) {
        body = renderCardsBody(data);
      } else if (toolName === 'get_workspace') {
        body = renderWorkspaceBody(data);
      } else if (toolName === 'get_overview') {
        body = renderOverviewBody(data);
      } else if (['prepare_purchase', 'prepare_task'].includes(toolName)) {
        body = renderPrepareBody(data);
      } else if (typeof data.ranked !== 'undefined') {
        body = renderRankingBody(data);
      } else {
        body = renderGenericBody(data);
      }
      return h('div', { className: 'rv-client rv-tool', 'data-tool': rawToolName || toolName || SLUG },
        div('rv-tool-head', span('rv-tool-mark', Pinwheel({ size: 14 })), el('h3', null, null, titleOfTool(toolName))),
        body
      );
    }

    const tabDefinition = {
      id: PACKAGE_ID,
      kind: SLUG,
      title: () => 'RewardVane',
      guide: [{ id: SLUG, order: 45, title: () => 'RewardVane', description: () => 'Card library, purchase ranking and workspace tools', icon: RewardVaneGlyph }],
    };

    function apply(ctx) {
      runtimeCtx = ctx || null;
      captured = { uiWorkspace: readService(ctx, 'uiWorkspace'), pluginNavigation: readService(ctx, 'pluginNavigation'), layout: readService(ctx, 'layout') };
      const disposers = [];
      function once(run) {
        let released = false;
        return () => {
          if (released) return;
          released = true;
          run();
        };
      }
      function registerTab(registry) {
        if (!registry || typeof registry.register !== 'function') return undefined;
        try {
          const release = registry.register(tabDefinition);
          if (typeof release !== 'function') return undefined;
          const safe = once(() => release());
          disposers.push(safe);
          return safe;
        } catch (_error) {
          return undefined;
        }
      }
      function put(descriptor, component) {
        try {
          let dispose;
          if (typeof ctx.slots.inject === 'function') {
            dispose = ctx.slots.inject(descriptor.name, () => ctx.slots.register(descriptor, component));
          } else {
            dispose = ctx.slots.register(descriptor, component);
          }
          if (typeof dispose === 'function') disposers.push(once(() => dispose()));
        } catch (_error) {
          // A host without this slot keeps its own renderer.
        }
      }
      const hasSlots = typeof ctx?.slots?.register === 'function';
      if (hasSlots) {
        injectStyles();
        put({ name: 'main', key: SLUG }, MainPanel);
        put({ name: 'sidebar.panellist', id: SLUG, order: 50, label: () => 'RewardVane' }, SidebarPanelIcon);
        put({ name: 'sidebar.right.pane.tab', key: PACKAGE_ID }, SidebarPane);
        put({ name: 'sidebar.right.pane.tab.title', key: PACKAGE_ID }, SidebarTabTitle);
        WIRE_TOOL_NAMES.forEach((toolName) => {
          put({ name: 'tool.call.toolview', key: toolName }, ToolView);
        });
      }
      if (ctx && typeof ctx.inject === 'function') {
        try {
          ctx.inject(['sidebarRightTabs'], (scope) => {
            if (!scope) return;
            if (typeof scope.effect === 'function') {
              try {
                scope.effect(() => registerTab(scope.sidebarRightTabs), 'rewardvane: sidebar right tab');
              } catch (_error) {
                registerTab(scope.sidebarRightTabs);
              }
            } else {
              registerTab(scope.sidebarRightTabs);
            }
          });
        } catch (_error) {
          // Minimal slot-only hosts still mount the pane above.
        }
      } else if (ctx?.sidebarRightTabs) {
        registerTab(ctx.sidebarRightTabs);
      }
      function dispose() {
        while (disposers.length) {
          const release = disposers.pop();
          if (typeof release === 'function') {
            try {
              release();
            } catch (_error) {
              // Already disposed with its slot owner.
            }
          }
        }
      }
      if (ctx && typeof ctx.effect === 'function') {
        try {
          ctx.effect(() => dispose, 'rewardvane: client slots');
        } catch (_error) {
          // The return value below is still a valid disposer.
        }
      }
      return dispose;
    }

    return {
      name: PACKAGE_ID, inject: ['slots'], apply, MainPanel, SidebarPanelIcon,
      SidebarPane, SidebarTabTitle, ToolView, RewardVaneGlyph, Pinwheel,
      TOOL_NAMES, WIRE_TOOL_NAMES, tabDefinition,
    };
  }

  const direct = createPlugin(typeof require === 'function' ? require : undefined);
  if (typeof window !== 'undefined' && window.__ModuleLoader__ && typeof window.__ModuleLoader__.load === 'function') {
    window.__ModuleLoader__.load({
      id: PACKAGE_ID,
      factory: (loaderRequire) => {
        const module = { exports: {} };
        const plugin = createPlugin(loaderRequire);
        module.exports.name = plugin.name;
        module.exports.inject = plugin.inject;
        module.exports.apply = plugin.apply;
        return module.exports;
      },
    });
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = direct;
})();
