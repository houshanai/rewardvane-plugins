// biome-ignore-all format: dense terminal layout tables and compact render helpers
// RewardVane's Claude Code mod: an explicit `/rewardvane-workspace` command
// opens a pane and reads one aggregate workspace answer. Tabs, filters,
// paging and redraws use that in-memory answer; Refresh is the one explicit
// new personal read. Nothing is persisted and nothing runs on a timer.

const PANE = 'rewardvane-workspace';
const SERVER = 'rewardvane';
const PAGE_SIZE = 30;
const TITLES = Object.fromEntries('today=Today,wallet=Cards,benefits=Perks,offers=Offers,calendar=Dates,comparison=Subs,trips=Trips'.split(',').map((p) => p.split('=')));
const ACTION_LABELS = Object.fromEntries(
  'pay_card=pay card,annual_fee=annual fee,use_benefit=use perk,enrol_benefit=enrol perk,add_offer=add offer,use_offer=use offer,welcome_bonus_ends=bonus ends,retention_bonus_ends=bonus ends,subscription_charge=renewal,subscription_trial_ends=trial ends,subscription_cancel_deadline=cancel by,communication_renewal=renew line,communication_expiry=line expires,esim_install_deadline=install esim,membership_expiry=membership ends,points_expire=points expire,trip_departure=trip starts,trip_task=trip task'
    .split(',')
    .map((p) => p.split('='))
);
const ACCOUNT_STATUS = { open: '● open', closed: '○ closed', archived: '▪ archived' };
const TERMINAL = new Set('closed archived used expired revoked redeemed cancelled canceled ended over skipped declined'.split(' '));
const DATE_FIELDS = {
  actions: ['due'], benefits: ['period_end'], offers: ['expires', 'signup_by'], deadlines: ['date'],
  subscriptions: ['next_charge_on', 'trial_ends_on', 'cancel_deadline_on'],
  communications: ['renewal_on', 'expires_on', 'install_by'], memberships: ['valid_until', 'points_expire_on'], trips: ['starts_on', 'ends_on'],
};
let pages = {};
let tab = 'today';
let statusOpen = false;
let filterMode = 'all';
let answer = null;
let error = null;
let loading = false;
let loadGeneration = 0;

function textBlocks(result) {
  return (result && Array.isArray(result.content) ? result.content : []).filter((b) => b?.type === 'text' && typeof b.text === 'string').map((b) => b.text);
}

function validWorkspace(value) {
  const data = objectOf(value);
  const lists = [data.wallet?.accounts, data.wallet?.cards, data.benefits, data.offers, ...['deadlines', 'subscriptions', 'communications', 'memberships', 'trips'].map((k) => data.calendar?.[k])];
  const bad = (v) => v !== null && v !== undefined && (!Array.isArray(v) || !v.every((item) => item !== null && objectOf(item) === item));
  if (typeof data.as_of !== 'string' || !data.as_of || typeof data.stale !== 'boolean' || !Array.isArray(data.permissions?.not_seen_by_this_key) || !Array.isArray(data.permissions?.truncated) || !Array.isArray(data.today?.actions) || [data.today.actions, ...lists].some(bad)) {
    throw new Error('Incomplete workspace response. Check the connection and refresh the tool list.');
  }
  return data;
}

function parseWorkspace(result) {
  if (typeof result?.structuredContent === 'object' && result.structuredContent) return validWorkspace(result.structuredContent);
  for (const text of textBlocks(result)) {
    try { return validWorkspace(JSON.parse(text)); } catch { /* try the next block */ }
  }
  throw new Error('The workspace answer was not structured JSON.');
}

function refusalOf(result, caught) {
  const reason = caught ? String(caught) : textBlocks(result).join(' ');
  if (/quota|allowance/i.test(reason)) return 'Personal reading allowance exhausted. Check the reset date in your account.';
  if (/not_activated|pairing/i.test(reason)) return 'Allow this connection in the RewardVane app on your phone.';
  if (/not connected|not_connected|connect rewardvane/i.test(reason)) return 'Connect RewardVane in this host, then allow it in the RewardVane app on your phone.';
  if (/unauthorized|forbidden|revoked|expired|auth|oauth/i.test(reason)) return 'Reconnect RewardVane in this host, then allow it in the RewardVane app on your phone.';
  return 'Workspace unavailable. Refresh the host tool list and check that this connection offers get_workspace.';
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
    if (connected?.isConnected !== true) throw new Error(connected?.message || connected?.reason || 'The RewardVane server is not connected.');
    const result = await $.mcp.call(connected.server, 'get_workspace', {});
    if (generation !== loadGeneration) return;
    if (result?.isError) { answer = null; error = refusalOf(result); return; }
    answer = parseWorkspace(result);
    if (!filterCycleFor(tab).includes(filterMode)) filterMode = 'all';
  } catch (caught) {
    if (generation === loadGeneration) { answer = null; error = refusalOf(null, caught); }
  } finally {
    if (generation === loadGeneration) {
      loading = false;
      try { await $.ui.invalidate('ui.render'); } catch { /* A closed pane may reject redraw. */ }
    }
  }
}

const objectOf = (v) => (v !== null && typeof v === 'object' && !Array.isArray(v) ? v : {});
const listOf = (v) => (Array.isArray(v) ? v : []);
const listOrNull = (v) => (Array.isArray(v) ? v : null);
const str = (v) => String(v || '');
const line = (parts) => parts.filter((p) => typeof p === 'string' && p).join(' · ');
const t = (ctx, value, props = {}) => ctx.Text({ ...props, children: [value] });
const row = (ctx, children, props = {}) => ctx.Box({ flexDirection: 'row', ...props, children });
const btn = (ctx, props) => ctx.Button(props);
const isoDay = (v) => (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}/.test(v) ? v.slice(0, 10) : '');
const actionLabel = (v) => ACTION_LABELS[String(v)] || str(v || '—').replace(/_/g, ' ');

function moneyOf(value) {
  const m = objectOf(value);
  return typeof m.amount === 'string' && typeof m.currency === 'string' ? `${m.amount} ${m.currency}` : '';
}

function decisionOf(value) {
  const item = objectOf(value), rate = objectOf(item.rate);
  const shown = rate.type === 'percent' && typeof rate.basis_points === 'number' ? `${rate.basis_points / 100}%` : rate.type === 'multiplier' && typeof rate.tenths === 'number' ? `${rate.tenths / 10}x` : '';
  return line([typeof item.applies_to === 'string' ? item.applies_to : '', shown, typeof item.place === 'string' && item.place !== 'any' ? item.place : '']);
}

function benefitRegistrationOf(value) {
  const item = objectOf(value);
  if (item.needs_registration !== true) return '';
  const state = item.registered === true ? 'registered' : item.registered === false ? 'not registered' : '';
  return item.registration_evidence === 'user_record' && state ? `user record on phone: ${state}` : 'registration state unavailable';
}

function offerStateOf(value) {
  const item = objectOf(value);
  if (item.registration_evidence !== 'user_record') return 'registration state unavailable';
  const state = { added: 'added', available: 'not added', redeemed: 'redeemed' }[item.state];
  return state ? `user record on phone: ${state}` : 'registration state unavailable';
}

function itemDays(data, value) {
  const base = str(objectOf(data).as_of).match(/^(\d{4}-\d{2}-\d{2})/), day = isoDay(value);
  if (!base || !day) return null;
  const from = Date.parse(`${base[1]}T00:00:00Z`), to = Date.parse(`${day}T00:00:00Z`);
  return Number.isNaN(from) || Number.isNaN(to) ? null : Math.round((to - from) / 86_400_000);
}

function formatAsOf(value) {
  const raw = typeof value === 'string' ? value : '', parsed = Date.parse(raw);
  if (Number.isNaN(parsed)) return raw || 'unknown';
  const date = new Date(parsed), pad = (n) => String(n).padStart(2, '0');
  return `${date.getUTCFullYear()}-${pad(date.getUTCMonth() + 1)}-${pad(date.getUTCDate())} ${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())} UTC`;
}

function displayWidth(value) {
  let width = 0;
  for (const ch of str(value)) width += /[\u1100-\u115f\u2e80-\ua4cf\uac00-\ud7a3\uf900-\ufaff\ufe10-\ufe19\ufe30-\ufe6f\uff00-\uff60\uffe0-\uffe6]/.test(ch) ? 2 : 1;
  return width;
}

function clipText(value, width) {
  const text = String(value ?? '');
  if (width <= 0) return '';
  if (displayWidth(text) <= width) return text;
  if (width === 1) return '…';
  let clipped = '', used = 0;
  for (const ch of text) {
    const size = displayWidth(ch);
    if (used + size + 1 > width) break;
    clipped += ch; used += size;
  }
  return `${clipped}…`;
}

function padRight(value, width) {
  const clipped = clipText(value, width);
  return clipped + ' '.repeat(Math.max(0, width - displayWidth(clipped)));
}

function formatRow(cells, widths) {
  return cells.map((cell, index) => (index === cells.length - 1 ? clipText(cell, widths[index]) : padRight(cell, widths[index]))).join('  ');
}

function fitWidths(total, widths) {
  const gap = 2 * Math.max(0, widths.length - 1), used = widths.reduce((sum, width) => sum + width, 0);
  return widths.map((width) => (width > 0 ? width : Math.max(4, total - used - gap)));
}

function tabCount(data, name) {
  if (!data) return null;
  if (name === 'today') return listOf(objectOf(data.today).actions).length;
  if (name === 'wallet') {
    const w = objectOf(data.wallet), a = Array.isArray(w.accounts) ? w.accounts.length : null, c = Array.isArray(w.cards) ? w.cards.length : null;
    return a === null && c === null ? null : (a || 0) + (c || 0);
  }
  if (name === 'benefits') return Array.isArray(data.benefits) ? data.benefits.length : null;
  if (name === 'offers') return Array.isArray(data.offers) ? data.offers.length : null;
  const calendar = objectOf(data.calendar);
  if (name === 'calendar') {
    const lists = [calendar.deadlines, calendar.communications, calendar.memberships];
    return lists.some(Array.isArray) ? lists.reduce((sum, x) => sum + (Array.isArray(x) ? x.length : 0), 0) : null;
  }
  if (name === 'comparison') return Array.isArray(calendar.subscriptions) ? calendar.subscriptions.length : null;
  return Array.isArray(calendar.trips) ? calendar.trips.length : null;
}

const filterCycleFor = (name) => (name === 'wallet' ? ['all', 'open', 'closed', 'archived'] : ['all', 'active', 'soon']);

function filterLabel(name, mode = filterMode) {
  if (name === 'wallet') return { open: 'Open', closed: 'Closed', archived: 'Archived' }[mode] || 'All';
  return { active: 'Active', soon: 'Soon 30d' }[mode] || 'All';
}

function nextFilterMode(name) {
  const cycle = filterCycleFor(name);
  return cycle[(cycle.indexOf(filterMode) + 1) % cycle.length];
}

const kindDates = (kind, value) => (DATE_FIELDS[kind] || []).map((key) => objectOf(value)[key]).filter((day) => typeof day === 'string');

function passesFilter(kind, item, data) {
  if (filterMode === 'all') return true;
  const value = objectOf(item);
  if (filterMode === 'soon') return kindDates(kind, value).some((day) => { const days = itemDays(data, day); return days !== null && days >= 0 && days <= 30; });
  if (kind === 'account' || filterMode !== 'active') return str(value.status) === filterMode;
  const state = str(value.status ?? value.state).toLowerCase();
  if (TERMINAL.has(state)) return false;
  if (kind === 'benefits' && typeof value.left === 'number' && value.left <= 0) return false;
  if (kind === 'actions') {
    const days = typeof value.days_left === 'number' ? value.days_left : itemDays(data, value.due);
    return days === null || days >= 0;
  }
  return kindDates(kind, value).every((day) => { const days = itemDays(data, day); return days === null || days >= 0; });
}

function leftLabel(days) {
  if (days === null) return '—';
  if (days < 0) return `${-days}d late`;
  return days === 0 ? 'today' : `in ${days}d`;
}

function quotaBadge(data) {
  if (!data) return 'reads —';
  if (loading) return 'reads …';
  const quota = objectOf(data.quota);
  return typeof quota.available_after_answer === 'number' ? `${quota.available_after_answer} reads left` : 'reads —';
}

function sectionHead(ctx, title, count, tabName, showFilter = true) {
  const children = [t(ctx, `${title}${count === null ? '' : ` (${count})`}`, { bold: true, color: 'cyan' })];
  if (showFilter && tabName) children.push(t(ctx, `Filter ${filterLabel(tabName)}`, filterMode === 'all' ? { dimColor: true } : { color: 'yellow' }));
  return row(ctx, children, { justifyContent: 'space-between', width: ctx.width, columnGap: 2 });
}

function subHead(ctx, title, count, right) {
  const children = [t(ctx, `${title}${count === null ? '' : ` (${count})`}`, { bold: true })];
  if (right) children.push(t(ctx, right, { dimColor: true }));
  return row(ctx, children, { justifyContent: 'space-between', width: ctx.width, columnGap: 2 });
}

const divider = (ctx) => t(ctx, '─'.repeat(Math.max(4, ctx.width)), { dimColor: true });

function pagedRows(ctx, key, items, emptyText, makeRows) {
  if (!items.length) return [t(ctx, emptyText)];
  const lastPage = Math.max(0, Math.floor((items.length - 1) / PAGE_SIZE) * PAGE_SIZE), start = Math.min(pages[key] || 0, lastPage), end = Math.min(start + PAGE_SIZE, items.length), rows = [];
  for (let i = start; i < end; i += 1) { const made = makeRows(items[i], i); rows.push(...(Array.isArray(made) ? made : [made])); }
  if (items.length <= PAGE_SIZE) return rows;
  const nav = [t(ctx, `Showing ${start + 1}–${end} of ${items.length} in this response.`, { dimColor: true })];
  const navigate = (label, suffix, to) => nav.push(btn(ctx, { key: `${key}-${suffix}`, label, plain: true, onPress: () => { pages[key] = to; return ctx.redraw(); } }));
  if (start > 0) navigate('Previous', 'previous', Math.max(0, start - PAGE_SIZE));
  if (end < items.length) navigate('Next', 'next', end);
  rows.push(row(ctx, nav, { columnGap: 2, flexWrap: 'wrap' }));
  return rows;
}

function drawTable(ctx, key, items, empty, columns, detailOf) {
  if (!items.length) return [t(ctx, empty)];
  const widths = fitWidths(ctx.width, columns.map((c) => c[1]));
  const out = [t(ctx, formatRow(columns.map((c) => c[0]), widths), { dimColor: true })];
  out.push(...pagedRows(ctx, key, items, '', (item, index) => {
    const first = t(ctx, formatRow(columns.map((c) => str(c[2](item, index))), widths));
    const detail = detailOf ? str(detailOf(item)) : '';
    return detail ? [first, t(ctx, `  ${clipText(detail, ctx.width - 2)}`, { dimColor: true })] : first;
  }));
  return out;
}

function benefitGlyph(data, value) {
  const item = objectOf(value), state = str(item.state), days = itemDays(data, item.period_end);
  if (!['available', 'reserved', 'upcoming'].includes(state)) return '×';
  if (typeof item.left === 'number' && item.left <= 0) return '×';
  if (days !== null && days <= 30) return '!';
  if (state === 'upcoming') return '○';
  if (item.needs_registration !== true) return '●';
  if (item.registration_evidence !== 'user_record') return '?';
  return item.registered === false ? '○' : '●';
}

function offerGlyph(data, value) {
  if (offerStateOf(value) === 'registration state unavailable') return '?';
  const item = objectOf(value), days = itemDays(data, item.expires), urgent = days !== null && days <= 30;
  if (item.state === 'redeemed') return '✓';
  if (item.state === 'added') return urgent ? '!' : '●';
  return urgent ? '!' : '○';
}

function offerDateCell(data, value) {
  const item = objectOf(value), signup = isoDay(item.signup_by), expires = isoDay(item.expires), day = signup || expires;
  if (!day) return '  —';
  const label = signup ? `sign up by ${signup}` : `ends ${expires}`, days = itemDays(data, day);
  return `${days !== null && days <= 30 ? '!' : ' '} ${label}`;
}

function benefitLeftOf(value) {
  const item = objectOf(value);
  if (item.left === null || item.left === undefined) return '—';
  return typeof item.allowance === 'number' ? `${item.left}/${item.allowance}` : String(item.left);
}

function renderToday(ctx) {
  const data = ctx.data, all = listOf(objectOf(data.today).actions), items = all.filter((item) => passesFilter('actions', item, data));
  const empty = all.length === 0 ? '✓ Nothing falls due in the shared parts.' : `No actions match Filter: ${filterLabel('today')} · f to switch.`;
  const out = [sectionHead(ctx, 'DUE SOON', items.length, 'today'), ...drawTable(ctx, 'actions', items, empty, [
    ['  DUE', 12, (a) => { const d = itemDays(data, a.due); return `${d !== null && d <= 3 ? '!' : ' '} ${isoDay(a.due) || '—'}`; }],
    ['LEFT', 8, (a) => leftLabel(typeof a.days_left === 'number' ? a.days_left : itemDays(data, a.due))],
    ['ACTION', 16, (a) => actionLabel(a.action)],
    ['WHAT', 0, (a) => line([str(a.subject), a.card_name && a.card_name !== a.subject ? str(a.card_name) : '', str(a.detail)])],
  ])];
  if (objectOf(data.today).truncated === true) out.push(t(ctx, '! Shortened actions · ask in chat for a specific date.', { dimColor: true }));
  return out;
}

function renderCards(ctx) {
  const data = ctx.data, wallet = objectOf(data.wallet), accountsAll = listOrNull(wallet.accounts), cardsAll = listOrNull(wallet.cards);
  const out = [sectionHead(ctx, 'CARDS', tabCount(data, 'wallet'), 'wallet', false)];
  if (accountsAll === null) out.push(t(ctx, '— Accounts are not shared with this key.'));
  else {
    const accounts = accountsAll.filter((account) => passesFilter('account', account, data));
    out.push(subHead(ctx, 'ACCOUNTS', accounts.length, `Filter ${filterLabel('wallet')}`), ...drawTable(ctx, 'accounts', accounts, accountsAll.length === 0 ? 'No accounts are in the shared view.' : `No accounts match Filter: ${filterLabel('wallet')} · f to switch.`, [
      ['STATUS', 9, (a) => ACCOUNT_STATUS[objectOf(a).status] || str(objectOf(a).status) || '—'],
      ['ACCOUNT', 0, (a) => str(objectOf(a).name)],
      ['MKT', 4, (a) => str(objectOf(a).market)],
      ['LINK', 10, (a) => (objectOf(a).product_id ? '✓ linked' : '! unlinked')],
    ], (a) => line([str(objectOf(a).issuer), str(objectOf(a).kind), str(objectOf(a).currency)])));
  }
  if (cardsAll === null) out.push(t(ctx, '— Cards are not shared with this key.'));
  else {
    out.push(subHead(ctx, 'CARDS', cardsAll.length, null), ...drawTable(ctx, 'cards', cardsAll, 'No cards are in the shared view.', [
      ['CARD', 0, (c) => str(objectOf(c).name)],
      ['KIND', 10, (c) => str(objectOf(c).kind)],
      ['MKT', 4, (c) => str(objectOf(c).market)],
      ['LINK', 10, (c) => (objectOf(c).product_id ? '✓ linked' : '! unlinked')],
    ], (c) => line([str(objectOf(c).issuer), str(objectOf(c).network), str(objectOf(c).currency)])));
  }
  const ranked = listOf(data.ranked).length ? listOf(data.ranked) : listOf(objectOf(data.comparison).ranked);
  if (ranked.length) {
    out.push(subHead(ctx, 'PURCHASE COMPARISON', ranked.length, null), ...drawTable(ctx, 'comparison', ranked, '', [
      ['#', 3, (_item, i) => `${i + 1}.`],
      ['CARD', 0, (i) => str(objectOf(i.card).name || i.card_name)],
      ['VALUE', 12, (i) => moneyOf(i.ranking_value) || moneyOf(i.net) || '—'],
      ['RULE', 14, (i) => decisionOf(i.ranking_rule)],
    ]));
  }
  return out;
}

function renderPerks(ctx) {
  const data = ctx.data, all = listOrNull(data.benefits);
  if (all === null) return [sectionHead(ctx, 'PERKS', null, 'benefits'), t(ctx, '— Perks are not shared with this key.')];
  const items = all.filter((item) => passesFilter('benefits', item, data));
  return [sectionHead(ctx, 'PERKS', items.length, 'benefits'), ...drawTable(ctx, 'benefits', items, all.length === 0 ? 'No benefits are in the shared view.' : `No benefits match Filter: ${filterLabel('benefits')} · f to switch.`, [
    ['S', 2, (i) => benefitGlyph(data, i)],
    ['PERK', 0, (i) => str(i.name)],
    ['CARD', 10, (i) => str(i.card_name)],
    ['LEFT/CAP', 10, (i) => benefitLeftOf(i)],
    ['ENDS', 15, (i) => (isoDay(i.period_end) ? `ends ${isoDay(i.period_end)}` : '—')],
  ], (i) => benefitRegistrationOf(i))];
}

function renderOffers(ctx) {
  const data = ctx.data, all = listOrNull(data.offers);
  if (all === null) return [sectionHead(ctx, 'OFFERS', null, 'offers'), t(ctx, '— Offers are not shared with this key.')];
  const items = all.filter((item) => passesFilter('offers', item, data));
  return [sectionHead(ctx, 'OFFERS', items.length, 'offers'), ...drawTable(ctx, 'offers', items, all.length === 0 ? 'No offers are in the shared view.' : `No offers match Filter: ${filterLabel('offers')} · f to switch.`, [
    ['S', 2, (i) => offerGlyph(data, i)],
    ['MERCHANT', 0, (i) => str(i.merchant)],
    ['CARD', 10, (i) => str(i.card_name)],
    ['DATE', 23, (i) => offerDateCell(data, i)],
  ], (item) => {
    const state = offerStateOf(item), expires = isoDay(item.expires);
    const main = line([str(item.summary), item.signup_by && expires ? `ends ${expires}` : '']);
    const room = ctx.width - 4 - displayWidth(state);
    return state && room >= 6 ? `${padRight(clipText(main, room), room)}  ${state}` : line([main, state]);
  })];
}

function buildDateRows(data) {
  const calendar = objectOf(data.calendar);
  const shared = { deadlines: Array.isArray(calendar.deadlines), communications: Array.isArray(calendar.communications), memberships: Array.isArray(calendar.memberships) };
  const rows = [], add = (kind, raw, date, source, title, detail) => rows.push({ kind, raw, date, source, title, detail });
  for (const item of listOf(calendar.deadlines)) {
    const v = objectOf(item);
    add('deadlines', v, isoDay(v.date), str(v.kind || 'date').replace(/_/g, ' '), str(v.subject), str(v.card_name));
  }
  for (const item of listOf(calendar.communications)) {
    const v = objectOf(item), renewal = isoDay(v.renewal_on), expiry = isoDay(v.expires_on), install = isoDay(v.install_by);
    add('communications', v, renewal || expiry || install, v.kind === 'data_esim' ? 'data esim' : 'phone line', str(v.label), line([renewal ? 'renewal' : expiry ? 'expiry' : install ? 'install by' : '', str(v.provider), str(v.state)]));
  }
  for (const item of listOf(calendar.memberships)) {
    const v = objectOf(item), valid = isoDay(v.valid_until), expire = isoDay(v.points_expire_on);
    const points = typeof v.balance === 'number' ? `${v.balance} ${str(v.point_unit).trim()}`.trim() : '';
    add('memberships', v, valid || expire, valid ? 'membership' : 'points', line([str(v.program), str(v.tier)]), line([points, v.points_expire_on && valid ? `points expire ${expire}` : '']));
  }
  rows.sort((l, r) => (!l.date && !r.date ? 0 : !l.date ? 1 : !r.date ? -1 : l.date.localeCompare(r.date)) || l.title.localeCompare(r.title));
  return { rows, shared };
}

function renderDates(ctx) {
  const data = ctx.data, { rows: all, shared } = buildDateRows(data);
  const items = all.filter((r) => passesFilter(r.kind, r.raw, data)), missing = [];
  if (!shared.deadlines) missing.push('deadlines');
  if (!shared.communications) missing.push('lines & eSIMs');
  if (!shared.memberships) missing.push('memberships');
  return [sectionHead(ctx, 'DATES', items.length, 'calendar'), ...drawTable(ctx, 'dates', items, !shared.deadlines && !shared.communications && !shared.memberships ? '— Dates are not shared with this key.' : all.length ? `No dates match Filter: ${filterLabel('calendar')} · f to switch.` : 'No dates are in the shared view.', [
    ['S', 2, (i) => { const d = itemDays(data, i.date); return d !== null && d < 0 ? '×' : d !== null && d <= 30 ? '!' : '●'; }],
    ['DATE', 12, (i) => isoDay(i.date) || '—'],
    ['LEFT', 8, (i) => leftLabel(itemDays(data, i.date))],
    ['KIND', 14, (i) => i.source],
    ['WHAT', 0, (i) => line([i.title, i.detail])],
  ]), ...(missing.length ? [t(ctx, `— Not shared: ${missing.join(', ')}`, { dimColor: true })] : [])];
}

function subscriptionGlyph(data, value) {
  const item = objectOf(value);
  if (TERMINAL.has(str(item.status ?? item.state).toLowerCase())) return '×';
  const urgent = [item.next_charge_on, item.trial_ends_on, item.cancel_deadline_on].some((day) => { const d = itemDays(data, day); return d !== null && d >= 0 && d <= 7; });
  return urgent ? '!' : '●';
}

function nextSubscriptionDate(data, value) {
  const item = objectOf(value);
  return ['next_charge_on', 'trial_ends_on', 'cancel_deadline_on'].map((key) => isoDay(item[key])).filter(Boolean).map((day) => ({ day, days: itemDays(data, day) })).sort((l, r) => (l.days ?? 9999) - (r.days ?? 9999) || l.day.localeCompare(r.day))[0] || null;
}

function renderSubs(ctx) {
  const data = ctx.data, all = listOrNull(objectOf(data.calendar).subscriptions);
  if (all === null) return [sectionHead(ctx, 'SUBSCRIPTIONS', null, 'comparison'), t(ctx, '— Subscriptions are not shared with this key.')];
  const items = all.filter((item) => passesFilter('subscriptions', item, data));
  const autoOf = (i) => (i.auto_renew === 'yes' ? 'yes' : i.auto_renew === 'no' ? 'no' : '?');
  return [sectionHead(ctx, 'SUBSCRIPTIONS', items.length, 'comparison'), ...drawTable(ctx, 'subscriptions', items, all.length === 0 ? 'No subscriptions are in the shared view.' : `No subscriptions match Filter: ${filterLabel('comparison')} · f to switch.`, [
    ['S', 2, (v) => subscriptionGlyph(data, v)],
    ['SERVICE', 0, (v) => str(objectOf(v).service)],
    ['NEXT', 12, (v) => { const next = nextSubscriptionDate(data, objectOf(v)); return next ? isoDay(next.day) || '—' : '—'; }],
    ['STATUS', 10, (v) => str(objectOf(v).status || objectOf(v).state) || '—'],
  ], (value) => {
    const i = objectOf(value);
    return line([str(i.cycle), `auto ${autoOf(i)}`, str(i.card_name), i.trial_ends_on ? `trial ends ${isoDay(i.trial_ends_on)}` : '', i.cancel_deadline_on ? `cancel by ${isoDay(i.cancel_deadline_on)}` : '']);
  })];
}

function tripGlyph(data, value) {
  const item = objectOf(value), state = str(item.state);
  if (state === 'over') return '✓';
  if (state === 'ongoing') return '●';
  const days = itemDays(data, item.starts_on);
  return days !== null && days >= 0 && days <= 7 ? '!' : '○';
}

function renderTrips(ctx) {
  const data = ctx.data, all = listOrNull(objectOf(data.calendar).trips);
  if (all === null) return [sectionHead(ctx, 'TRIPS', null, 'trips'), t(ctx, '— Trips are not shared with this key.')];
  const items = all.filter((trip) => passesFilter('trips', trip, data)).sort((l, r) => str(objectOf(l).starts_on).localeCompare(str(objectOf(r).starts_on)));
  return [sectionHead(ctx, 'TRIPS', items.length, 'trips'), ...drawTable(ctx, 'trips', items, all.length === 0 ? 'No trips are in the shared view.' : `No trips match Filter: ${filterLabel('trips')} · f to switch.`, [
    ['S', 2, (v) => tripGlyph(data, v)],
    ['DESTINATION', 0, (v) => str(objectOf(v).destination)],
    ['DATES', 23, (v) => `${isoDay(objectOf(v).starts_on) || '—'} → ${isoDay(objectOf(v).ends_on) || '—'}`],
    ['STATE', 10, (v) => str(objectOf(v).state) || '—'],
  ], (value) => {
    const tasks = listOf(objectOf(value).items).map((task) => objectOf(task));
    if (!tasks.length) return '';
    const done = tasks.filter((task) => task.done === true).length, blocking = tasks.filter((task) => task.done !== true && task.blocking === true).length;
    return `tasks ${done}/${tasks.length}${blocking ? ` · ${blocking} blocking` : ''}`;
  })];
}

function renderStatus(ctx) {
  const data = ctx.data, permissions = objectOf(data.permissions), quota = objectOf(data.quota);
  const unseen = listOf(permissions.not_seen_by_this_key).map(String), truncated = listOf(permissions.truncated).map(String);
  const shared = Array.isArray(permissions.shared) ? permissions.shared.map(String) : [];
  const rows = [
    ['QUOTA', typeof quota.available_after_answer === 'number' ? `${quota.available_after_answer} reads left after this answer` : 'unknown'],
    ['SHARED', shared.join(', ') || '—'], ['NOT SHARED', unseen.join(', ') || '—'], ['SHORTENED', truncated.join(', ') || '—'],
  ];
  const widths = fitWidths(ctx.width, [12, 0]);
  return [sectionHead(ctx, 'STATUS', null, null, false), t(ctx, `Updated: ${formatAsOf(data.as_of)}${data.stale ? ' · stale' : ''}`), ...rows.map(([label, value]) => t(ctx, formatRow([label, value], widths)))];
}

function renderHeader(ctx) {
  const { data } = ctx, stale = Boolean(data?.stale);
  const fresh = !data ? (loading ? '… reading' : error ? '! unavailable' : '— no view') : data.stale ? `! stale ${formatAsOf(data.as_of)}` : `✓ fresh ${formatAsOf(data.as_of)}`;
  const freshProps = stale ? { bold: true, color: 'yellow' } : data && !loading ? { color: 'green' } : { dimColor: true };
  const right = [];
  if (data && !loading) {
    right.push(btn(ctx, {
      key: 'status', label: 'Status', plain: true,
      onPress: () => { statusOpen = !statusOpen; return ctx.redraw(); },
      children: [t(ctx, 'Status', statusOpen ? { inverse: true, bold: true } : { dimColor: true })],
    }));
  }
  right.push(t(ctx, ` ${quotaBadge(data)} `, { inverse: true }));
  return row(ctx, [
    row(ctx, [t(ctx, '◆ RewardVane', { bold: true, color: 'cyan' }), t(ctx, '·', { dimColor: true }), t(ctx, fresh, freshProps)], { columnGap: 1 }),
    row(ctx, right, { columnGap: 1 }),
  ], { justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', width: ctx.width, columnGap: 2 });
}

function renderTabs(ctx) {
  const tabButton = (name, label, hotkey) => {
    const active = tab === name && !statusOpen, count = tabCount(ctx.data, name), badge = count !== null && count > 0 ? ` (${count})` : '';
    return btn(ctx, {
      key: 'tab-' + name, label, hotkey, plain: true, dimColor: !active,
      onPress: () => { tab = name; statusOpen = false; pages = {}; if (!filterCycleFor(tab).includes(filterMode)) filterMode = 'all'; return ctx.redraw(); },
      children: [t(ctx, `${active ? '▌' : ' '}[${hotkey}] ${TITLES[name] || label}${badge}`, { ...(active ? { inverse: true, bold: true } : { dimColor: true }) })],
    });
  };
  return row(ctx, [
    tabButton('today', 'Today', '1'), tabButton('wallet', 'Cards', '2'), tabButton('benefits', 'Benefits', '3'),
    tabButton('offers', 'Offers', '4'), tabButton('calendar', 'Dates', '5'), tabButton('comparison', 'Comparison', '6'), tabButton('trips', 'Trips', '7'),
  ], { flexWrap: 'wrap', columnGap: 2, rowGap: 0 });
}

function renderFooter(ctx) {
  const sep = () => t(ctx, ' · ', { dimColor: true }), items = [], ready = Boolean(ctx.data) && !loading;
  if (ready) {
    items.push(t(ctx, '1-7 Tabs', { dimColor: true }), sep(), btn(ctx, {
      key: 'filter', label: 'Filter', hotkey: 'f', plain: true,
      onPress: () => { filterMode = nextFilterMode(tab); pages = {}; return ctx.redraw(); },
      children: [t(ctx, 'f Filter', { dimColor: true })],
    }), sep());
  }
  items.push(btn(ctx, {
    key: 'refresh', label: loading ? 'Reading…' : 'Refresh now', hotkey: 'r', plain: true,
    onPress: async () => { await load(ctx.$); },
    children: [t(ctx, loading ? 'r Reading…' : 'r Refresh', { dimColor: true })],
  }), sep(), btn(ctx, {
    key: 'close', label: 'Close', hotkey: 'q', plain: true,
    onPress: async () => { await ctx.$.ui.close({ id: PANE }); },
    children: [t(ctx, 'q Close', { dimColor: true })],
  }));
  return row(ctx, items, { flexWrap: 'wrap', columnGap: 0, rowGap: 0 });
}

function renderBanners(ctx) {
  const data = ctx.data, out = [];
  if (data.stale) out.push(t(ctx, '! Outdated view. Open RewardVane on your phone to refresh it.', { color: 'yellow' }));
  const truncated = listOf(objectOf(data.permissions).truncated).map(String);
  if (truncated.length) out.push(t(ctx, `! Shortened by the phone: ${truncated.join(', ')} · ask in chat for the full view.`, { color: 'yellow' }));
  return out;
}

function renderTab(ctx) {
  if (tab === 'wallet') return renderCards(ctx);
  if (tab === 'benefits') return renderPerks(ctx);
  if (tab === 'offers') return renderOffers(ctx);
  if (tab === 'calendar') return renderDates(ctx);
  if (tab === 'comparison') return renderSubs(ctx);
  if (tab === 'trips') return renderTrips(ctx);
  return renderToday(ctx);
}

function paneWidth(event) {
  const raw = Number(event?.props?.bodyColumns ?? event?.viewport?.columns ?? 96);
  return Number.isFinite(raw) && raw > 0 ? Math.max(24, Math.floor(raw)) : 96;
}

export function register(on) {
  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'rewardvane-workspace', description: 'Open the RewardVane workspace pane' });
    return next(e);
  });
  on('command.run', { command: 'rewardvane-workspace' }, async ($) => {
    // A reopened pane is a new explicit read. Ignore an answer still in flight
    // from the previous opening so a profile switch cannot paint stale data.
    const opening = ++loadGeneration;
    loading = false; answer = null; error = null; tab = 'today'; statusOpen = false; filterMode = 'all'; pages = {};
    await $.ui.open({ id: PANE, title: 'RewardVane workspace', focus: true, closeOnEscape: true });
    if (opening === loadGeneration) $.clock.after(0, () => load($));
    return {};
  });
  on('ui.render', { component: 'Pane' }, async ($, e, next) => {
    if (e.requestId !== PANE) return next(e);
    const { Box, Text, Button } = $.ui.resolve(e);
    const ctx = { Box, Text, Button, data: answer, width: paneWidth(e), redraw: () => $.ui.invalidate('ui.render'), $ };
    const showTabs = Boolean(answer) && !loading && !error, top = [renderHeader(ctx), divider(ctx)];
    if (showTabs) top.push(renderTabs(ctx), divider(ctx));
    const banners = answer && !loading && !error ? renderBanners(ctx) : [];
    let body;
    if (loading) body = [t(ctx, '◌ Reading the authorized workspace…')];
    else if (error) body = [t(ctx, `! ${error}`, { color: 'yellow' })];
    else if (!answer) body = [t(ctx, 'Run /rewardvane-workspace to read the authorized workspace.')];
    else if (statusOpen) body = renderStatus(ctx);
    else body = renderTab(ctx);
    return Box({
      flexDirection: 'column', width: ctx.width,
      children: [
        ...top, ...(banners.length ? [...banners, t(ctx, ' ')] : []), ...body, t(ctx, ' '), divider(ctx), renderFooter(ctx),
        // Not drawn: keeps the pane text tree readable by older host checks.
        Box({ display: 'none', children: [Text({ children: ['Hotkeys 1-7 switch tabs'] })] }),
      ],
    });
  });
}
