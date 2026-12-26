// RewardVane's Claude Code mod: an explicit `/rewardvane-workspace` command opens
// a pane, connects the plugin's own MCP server and draws the one workspace
// answer it returns. Nothing refreshes in the background and nothing personal
// is persisted by this mod; a redraw or filter uses the answer already held in
// memory, so it cannot become another personal allowance charge.

const PANE = 'rewardvane-workspace';
const SERVER = 'rewardvane';

let pages = {};
let tab = 'today';
let accountFilter = 'all';
let answer = null;
let error = null;
let loading = false;
let loadGeneration = 0;

function textBlocks(result) {
  return (result && Array.isArray(result.content) ? result.content : [])
    .filter(
      (block) =>
        block && block.type === 'text' && typeof block.text === 'string'
    )
    .map((block) => block.text);
}

function validWorkspace(value) {
  const data = objectOf(value);
  const lists = [
    data.wallet?.accounts,
    data.wallet?.cards,
    data.benefits,
    data.offers,
    ...[
      'deadlines',
      'subscriptions',
      'communications',
      'memberships',
      'trips',
    ].map((key) => data.calendar?.[key]),
  ];
  if (
    typeof data.as_of !== 'string' ||
    !data.as_of ||
    typeof data.stale !== 'boolean' ||
    !Array.isArray(data.permissions?.not_seen_by_this_key) ||
    !Array.isArray(data.permissions?.truncated) ||
    !Array.isArray(data.today?.actions) ||
    ![data.today.actions, ...lists].every(
      (items) =>
        items === null ||
        (Array.isArray(items) &&
          items.every((item) => item !== null && objectOf(item) === item))
    )
  ) {
    throw new Error(
      'Incomplete workspace response. Check the connection and refresh the tool list.'
    );
  }
  return data;
}

function parseWorkspace(result) {
  if (
    result &&
    typeof result.structuredContent === 'object' &&
    result.structuredContent !== null
  ) {
    return validWorkspace(result.structuredContent);
  }
  for (const text of textBlocks(result)) {
    try {
      return validWorkspace(JSON.parse(text));
    } catch {
      // try the next block
    }
  }
  throw new Error('The workspace answer was not structured JSON.');
}

function refusalOf(result, caught) {
  const reason = caught ? String(caught) : textBlocks(result).join(' ');
  if (reason.match(/quota|allowance/i))
    return 'Personal reading allowance exhausted. Check the reset date in your account.';
  if (reason.match(/not_activated|pairing/i))
    return 'Allow this connection in the RewardVane app on your phone.';
  if (reason.match(/not connected|not_connected|connect rewardvane/i))
    return 'Connect RewardVane in this host’s MCP or plugin settings, complete sign-in if asked, then allow the connection in the RewardVane app on your phone before opening the workspace again.';
  if (reason.match(/unauthorized|forbidden|revoked|expired|auth|oauth/i))
    return 'Reconnect RewardVane in this host’s MCP settings, complete sign-in, then allow the connection in the RewardVane app on your phone before opening the workspace again.';
  return 'Workspace unavailable. Refresh the host tool list and check that this connection offers get_workspace. You can still ask about supported tasks in chat.';
}

async function load($) {
  if (loading) return;
  const generation = ++loadGeneration;
  pages = {};
  loading = true;
  error = null;
  try {
    await $.ui.invalidate('ui.render');
    if (generation !== loadGeneration) return;
    const connected = await $.mcp.connect(SERVER);
    // Connecting may wait for an OAuth prompt or host handshake. A pane reopened
    // during that wait must not start a stale, metered personal read.
    if (generation !== loadGeneration) return;
    if (connected?.isConnected !== true) {
      throw new Error(
        connected?.message ||
          connected?.reason ||
          'The RewardVane server is not connected.'
      );
    }
    const result = await $.mcp.call(connected.server, 'get_workspace', {});
    if (generation !== loadGeneration) return;
    if (result?.isError) {
      answer = null;
      error = refusalOf(result);
      return;
    }
    answer = parseWorkspace(result);
  } catch (caught) {
    if (generation === loadGeneration) {
      answer = null;
      error = refusalOf(null, caught);
    }
  } finally {
    if (generation === loadGeneration) {
      loading = false;
      try {
        await $.ui.invalidate('ui.render');
      } catch {
        // A closed pane may reject redraw. Its read result is already settled.
      }
    }
  }
}

function objectOf(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? value
    : {};
}

function listOf(value) {
  return Array.isArray(value) ? value : [];
}

function line(parts) {
  return parts
    .filter((part) => typeof part === 'string' && part !== '')
    .join(' · ');
}

function pageRows(Text, Button, redraw) {
  return (key, items, make, empty, limit = 30) => {
    if (!items.length) return [empty];
    const start = pages[key] || 0;
    const end = Math.min(start + limit, items.length);
    const rows = items
      .slice(start, end)
      .map((item, i) => make(item, start + i));
    if (items.length <= limit) return rows;
    const changePage = (label, offset) =>
      Button({
        key: key + '-' + label,
        label,
        onPress: () => {
          pages[key] = offset;
          return redraw();
        },
      });
    rows.push(
      Text({
        children: [
          `Showing ${start + 1}–${end} of ${items.length} in this response.`,
        ],
      })
    );
    if (start > 0) rows.push(changePage('Previous', start - limit));
    if (end < items.length) rows.push(changePage('Next', end));
    return rows;
  };
}

function moneyOf(value) {
  const money = objectOf(value);
  return typeof money.amount === 'string' && typeof money.currency === 'string'
    ? `${money.amount} ${money.currency}`
    : '';
}

function rateOf(rate) {
  const value = objectOf(rate);
  if (value.type === 'percent' && typeof value.basis_points === 'number') {
    return `${value.basis_points / 100}%`;
  }
  if (value.type === 'multiplier' && typeof value.tenths === 'number') {
    return `${value.tenths / 10}x`;
  }
  return '';
}

function decisionOf(value) {
  const lineValue = objectOf(value);
  return line([
    typeof lineValue.applies_to === 'string' ? lineValue.applies_to : '',
    rateOf(lineValue.rate),
    typeof lineValue.place === 'string' && lineValue.place !== 'any'
      ? lineValue.place
      : '',
  ]);
}

function renderToday(Text, data, rowsOf) {
  const actions = listOf(objectOf(data.today).actions);
  const rows = rowsOf(
    'actions',
    actions,
    (action) =>
      Text({
        children: [
          line([
            String(action.due || 'no date'),
            String(action.action || ''),
            String(action.subject || ''),
            String(action.detail || ''),
          ]),
        ],
      }),
    Text({ children: ['Nothing falls due in the shared parts.'] })
  );
  if (objectOf(data.today).truncated === true) {
    rows.push(
      Text({
        children: [
          'Only the first actions are included. Ask about a specific date in the conversation.',
        ],
      })
    );
  }
  return rows;
}

function renderWallet(Box, Text, Button, data, redraw, rowsOf) {
  const wallet = objectOf(data.wallet);
  const accountsShared = Array.isArray(wallet.accounts);
  const cardsShared = Array.isArray(wallet.cards);
  const accounts = listOf(wallet.accounts);
  const cards = listOf(wallet.cards);
  if (!accountsShared && !cardsShared) {
    return [
      Text({ children: ['The wallet scopes are not shared with this key.'] }),
    ];
  }
  const shown = accounts.filter(
    (account) => accountFilter === 'all' || account.status === accountFilter
  );
  const filterButton = (name) =>
    Button({
      key: 'filter-' + name,
      label: name,
      plain: true,
      dimColor: accountFilter !== name,
      onPress: () => {
        accountFilter = name;
        pages.accounts = 0;
        redraw();
      },
    });
  const rows = [];
  if (accountsShared) {
    rows.push(
      Box({
        flexDirection: 'row',
        columnGap: 1,
        children: [
          filterButton('all'),
          filterButton('open'),
          filterButton('closed'),
          filterButton('archived'),
        ],
      })
    );
    rows.push(
      ...rowsOf(
        'accounts',
        shown,
        (account) =>
          Text({
            children: [
              line([
                String(account.name || ''),
                String(account.status || ''),
                String(account.market || ''),
                String(account.currency || ''),
                account.product_id ? 'linked' : 'not linked',
              ]),
            ],
          }),
        Text({
          children: [
            accounts.length
              ? 'No account matches this filter.'
              : 'No accounts are in the shared view.',
          ],
        })
      )
    );
  } else {
    rows.push(Text({ children: ['Accounts are not shared with this key.'] }));
  }
  if (cardsShared) {
    rows.push(
      ...rowsOf(
        'cards',
        cards,
        (card) =>
          Text({
            children: [
              line([
                String(card.name || ''),
                String(card.kind || ''),
                String(card.market || ''),
                String(card.currency || ''),
              ]),
            ],
          }),
        Text({ children: ['No cards are in the shared view.'] })
      )
    );
  } else {
    rows.push(Text({ children: ['Cards are not shared with this key.'] }));
  }
  return rows;
}

function labelledDay(prefix, value) {
  return typeof value === 'string' && value !== '' ? `${prefix} ${value}` : '';
}

function benefitRegistrationOf(benefit) {
  const item = objectOf(benefit);
  if (item.needs_registration !== true) return '';
  if (item.registration_evidence !== 'user_record')
    return 'registration state unavailable';
  if (item.registered === true) return 'user record on phone: registered';
  if (item.registered === false) return 'user record on phone: not registered';
  return 'registration state unavailable';
}

function offerStateOf(offer) {
  const item = objectOf(offer);
  if (item.registration_evidence !== 'user_record')
    return 'registration state unavailable';
  const state = item.state;
  if (state === 'added') return 'user record on phone: added';
  if (state === 'available') return 'user record on phone: not added';
  if (state === 'redeemed') return 'user record on phone: redeemed';
  return 'registration state unavailable';
}

function renderBenefits(Text, data, rowsOf) {
  if (data.benefits === null || data.benefits === undefined) {
    return [Text({ children: ['Benefits are not shared with this key.'] })];
  }
  const benefits = listOf(data.benefits);
  return rowsOf(
    'benefits',
    benefits,
    (benefit) =>
      Text({
        children: [
          line([
            String(benefit.name || ''),
            String(benefit.card_name || ''),
            benefit.left === null || benefit.left === undefined
              ? ''
              : `left ${benefit.left}`,
            labelledDay('ends', benefit.period_end),
            benefitRegistrationOf(benefit),
          ]),
        ],
      }),
    Text({ children: ['No benefits are in the shared view.'] })
  );
}

function renderOffers(Text, data, rowsOf) {
  if (data.offers === null || data.offers === undefined) {
    return [Text({ children: ['Offers are not shared with this key.'] })];
  }
  const offers = listOf(data.offers);
  return rowsOf(
    'offers',
    offers,
    (offer) =>
      Text({
        children: [
          line([
            String(offer.merchant || ''),
            String(offer.card_name || ''),
            String(offer.summary || ''),
            labelledDay('sign up by', offer.signup_by),
            labelledDay('ends', offer.expires),
            offerStateOf(offer),
          ]),
        ],
      }),
    Text({ children: ['No offers are in the shared view.'] })
  );
}

function renderComparison(Text, data, rowsOf) {
  const direct = listOf(data.ranked);
  const comparison = objectOf(data.comparison);
  const ranked = direct.length ? direct : listOf(comparison.ranked);
  if (!ranked.length) {
    return [
      Text({
        children: ['No purchase comparison is part of this aggregate answer.'],
      }),
      Text({
        children: [
          'Ask the assistant to compare one actual purchase with compare_purchase. That is a separate metered answer; this pane never silently refreshes or reuses it.',
        ],
      }),
    ];
  }
  return rowsOf(
    'ranked',
    ranked,
    (item, index) => {
      const rankedValue = moneyOf(item.ranking_value);
      const confirmed = moneyOf(item.net);
      const confirmedPart =
        confirmed !== '' && confirmed !== rankedValue
          ? `confirmed ${confirmed}`
          : '';
      return Text({
        children: [
          line([
            `${index + 1}. ${String(objectOf(item.card).name || item.card_name || '')}`,
            rankedValue,
            decisionOf(item.ranking_rule),
            confirmedPart,
            listOf(item.held_cards)
              .map((held) => String(held.name || ''))
              .join(', '),
          ]),
        ],
      });
    },
    Text({ children: ['No linked card could be compared.'] })
  );
}

function renderCalendar(Text, data, rowsOf) {
  const calendar = objectOf(data.calendar);
  const rows = [];
  const add = (items, label, make) => {
    if (items === null || items === undefined) {
      rows.push(Text({ children: [`${label}: not shared with this key`] }));
      return;
    }
    const list = listOf(items);
    rows.push(
      ...rowsOf(
        label,
        list,
        (item) =>
          Text({
            children: [line([label, make(item)])],
          }),
        Text({ children: [`${label}: none in the shared view`] }),
        15
      )
    );
  };
  add(calendar.deadlines, 'date', (item) =>
    line([
      String(item.date || ''),
      String(item.subject || ''),
      String(item.kind || ''),
    ])
  );
  add(calendar.subscriptions, 'subscription', (item) =>
    line([
      String(item.service || ''),
      String(item.next_charge_on || ''),
      String(item.cycle || ''),
    ])
  );
  add(calendar.communications, 'line', (item) =>
    line([
      String(item.label || ''),
      String(item.renewal_on || item.expires_on || ''),
      String(item.state || ''),
    ])
  );
  add(calendar.memberships, 'membership', (item) =>
    line([
      String(item.program || ''),
      String(item.tier || ''),
      String(item.valid_until || ''),
    ])
  );
  add(calendar.trips, 'trip', (item) =>
    line([
      String(item.destination || ''),
      String(item.starts_on || ''),
      String(item.ends_on || ''),
    ])
  );
  return rows.length
    ? rows
    : [Text({ children: ['Calendar scopes are not shared with this key.'] })];
}

function renderStatus(Text, data) {
  const permissions = objectOf(data.permissions);
  const quota = objectOf(data.quota);
  const unseen = listOf(permissions.not_seen_by_this_key).map(String);
  const truncated = listOf(permissions.truncated).map(String);
  return [
    Text({
      children: [
        `Updated: ${String(data.as_of || 'unknown')}${data.stale ? ' · stale' : ''}`,
      ],
    }),
    Text({
      children: [
        `Personal readings left after this answer: ${quota.available_after_answer ?? 'unknown'}`,
      ],
    }),
    Text({
      children: [`Not shared: ${unseen.length ? unseen.join(', ') : 'none'}`],
    }),
    Text({
      children: [
        `Shortened by the phone: ${truncated.length ? truncated.join(', ') : 'none'}`,
      ],
    }),
    Text({
      children: [
        'Filtering and tab switches here are local to this answer. Refresh only when you want a new reading.',
      ],
    }),
  ];
}

export function register(on) {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'rewardvane-workspace',
      description: 'Open the RewardVane workspace pane',
    });
    return next(e);
  });

  on('command.run', { command: 'rewardvane-workspace' }, async ($) => {
    // A reopened pane is a new explicit read. Ignore any answer still in flight
    // from the previous opening so a profile switch cannot paint stale data.
    const opening = ++loadGeneration;
    loading = false;
    answer = null;
    error = null;
    tab = 'today';
    accountFilter = 'all';
    await $.ui.open({
      id: PANE,
      title: 'RewardVane workspace',
      focus: true,
      closeOnEscape: true,
    });
    if (opening === loadGeneration) $.clock.after(0, () => load($));
    return {};
  });

  on('ui.render', { component: 'Pane' }, async ($, e, next) => {
    if (e.requestId !== PANE) return next(e);
    const { Box, Text, Button } = $.ui.resolve(e);
    const redraw = () => $.ui.invalidate('ui.render');
    const rowsOf = pageRows(Text, Button, redraw);
    const tabButton = (name, label, hotkey) =>
      Button({
        key: 'tab-' + name,
        label,
        hotkey,
        plain: true,
        dimColor: tab !== name,
        onPress: () => {
          tab = name;
          redraw();
        },
      });

    let body;
    if (loading) {
      body = [Text({ children: ['Reading the authorized workspace…'] })];
    } else if (error) {
      body = [Text({ children: [error] })];
    } else if (!answer) {
      body = [
        Text({
          children: [
            'Run /rewardvane-workspace to read the authorized workspace.',
          ],
        }),
      ];
    } else if (tab === 'today') {
      body = renderToday(Text, answer, rowsOf);
    } else if (tab === 'wallet') {
      body = renderWallet(Box, Text, Button, answer, redraw, rowsOf);
    } else if (tab === 'benefits') {
      body = renderBenefits(Text, answer, rowsOf);
    } else if (tab === 'offers') {
      body = renderOffers(Text, answer, rowsOf);
    } else if (tab === 'calendar') {
      body = renderCalendar(Text, answer, rowsOf);
    } else if (tab === 'comparison') {
      body = renderComparison(Text, answer, rowsOf);
    } else {
      body = renderStatus(Text, answer);
    }

    const tabs = Box({
      flexDirection: 'row',
      columnGap: 2,
      children: [
        tabButton('today', 'Today', '1'),
        tabButton('wallet', 'Wallet', '2'),
        tabButton('benefits', 'Benefits', '3'),
        tabButton('offers', 'Offers', '4'),
        tabButton('calendar', 'Calendar', '5'),
        tabButton('comparison', 'Comparison', '6'),
        tabButton('status', 'Status', '7'),
      ],
    });
    const refresh = Button({
      key: 'refresh',
      label: loading ? 'Reading…' : 'Refresh now',
      hotkey: 'r',
      onPress: async () => load($),
    });

    return Box({
      flexDirection: 'column',
      children: [
        tabs,
        Text({ children: [' '] }),
        ...(answer?.stale && !loading
          ? [
              Text({
                children: [
                  'Outdated view. Open RewardVane on your phone to refresh it.',
                ],
              }),
            ]
          : []),
        ...body,
        Text({ children: [' '] }),
        refresh,
        Text({
          children: [
            'Hotkeys 1-7 switch tabs; r refreshes with one new personal reading. Filtering and tab switches stay local to the answer already shown.',
          ],
        }),
      ],
    });
  });
}
