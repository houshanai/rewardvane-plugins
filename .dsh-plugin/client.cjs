/* RewardVane client extension for DeepSeek Harness (0.0.8).
 *
 * Zero dependencies, holds no sign-in data and makes zero network calls. This
 * module registers three browser-only contributions:
 *
 *   - main + sidebar.panellist: a visible RewardVane panel in the left sidebar.
 *   - sidebar.right.pane.tab: a right-sidebar starter tab that works before
 *     and after sign-in, with quick prompts and explicit connect guidance.
 *   - tool.call.toolview: compact views for the structured results the host
 *     has already returned.
 *
 * It never calls an MCP tool, never reads or stores personal data by itself
 * and never bypasses the host MCP manager's explicit OAuth flow. Personal
 * answers are only ever the response a tool already produced for the host.
 */
(() => {
  'use strict';

  const VERSION = '0.0.8';
  const PACKAGE_ID = 'rewardvane-plugins';
  const SLUG = 'rewardvane';
  const PUBLIC_WIRE_PREFIX = 'mcp__rewardvane-library__';
  const PERSONAL_WIRE_PREFIX = 'mcp__rewardvane__';
  const PUBLIC_TOOL_NAMES = [
    'best_card_for_purchase',
    'top_cards_for_purchase',
    'get_card',
    'compare_cards',
    'prepare_purchase',
    'find_cards',
    'find_benefits',
    'find_offers',
    'point_values',
    'annual_fee_value',
  ];
  const PERSONAL_TOOL_NAMES = [
    'compare_purchase',
    'get_workspace',
    'get_overview',
    'get_next_actions',
    'prepare_task',
    'get_status',
  ];
  const TOOL_NAMES = PUBLIC_TOOL_NAMES.concat(PERSONAL_TOOL_NAMES);
  const WIRE_TOOL_NAMES = PUBLIC_TOOL_NAMES.map(
    (name) => PUBLIC_WIRE_PREFIX + name
  ).concat(PERSONAL_TOOL_NAMES.map((name) => PERSONAL_WIRE_PREFIX + name));
  const WIRE_PREFIX = /^mcp__(?:rewardvane-library|rewardvane)__/;
  const QUICK_PROMPTS = [
    'Which card pays the most for dining?',
    'Compare two cards side by side',
    'Check my perks and current offers',
  ];
  const STARTERS = [
    {
      title: 'Card library',
      detail: 'Look up fees, earning rules, perks and offers with sources.',
      prompt: 'Look up a card in the RewardVane library',
    },
    {
      title: 'Which card pays most?',
      detail: 'Rank public cards for a purchase with fixed rules.',
      prompt: 'Which card pays the most for a $120 dinner?',
    },
    {
      title: 'Your workspace',
      detail: 'Connect first, then ask about your shared cards and dates.',
      prompt: 'Show my RewardVane workspace',
    },
  ];
  const CONNECT_STEPS = [
    'Open Plugins and find RewardVane under the MCP manager.',
    'Choose rewardvane and complete its explicit OAuth sign-in.',
    'Allow the exact connection in the RewardVane app on your phone.',
  ];

  const STYLE = [
    '.rv-client{--rv-fg:#171817;--rv-muted:#555951;--rv-line:#17181722;--rv-surface:#f1eee7;--rv-soft:#fff7f1;--rv-tone:#a93800;--rv-brand:#ff6b2c;--rv-ok:#0f6533;--rv-warn:#7a4800;--rv-warn-soft:#fbf1dd;--rv-on:#fff;font:13.5px/1.5 ui-sans-serif,system-ui,-apple-system,"Segoe UI","PingFang SC","Hiragino Sans",sans-serif;color:var(--rv-fg);box-sizing:border-box}',
    '.rv-client *{box-sizing:border-box}',
    '@media(prefers-color-scheme:dark){:root:not([data-theme=light]) .rv-client{--rv-fg:#f6f3ed;--rv-muted:#cdcec8;--rv-line:#f6f3ed2e;--rv-surface:#f6f3ed14;--rv-soft:#41342c;--rv-tone:#ffb588;--rv-ok:#86e2a5;--rv-warn:#ffd078;--rv-warn-soft:#3a3022;--rv-on:#171817}}',
    ':root[data-theme=dark] .rv-client{--rv-fg:#f6f3ed;--rv-muted:#cdcec8;--rv-line:#f6f3ed2e;--rv-surface:#f6f3ed14;--rv-soft:#41342c;--rv-tone:#ffb588;--rv-ok:#86e2a5;--rv-warn:#ffd078;--rv-warn-soft:#3a3022;--rv-on:#171817}',
    '.rv-pane{display:flex;flex-direction:column;gap:12px;padding:16px;min-width:0}',
    '.rv-main{width:100%;height:100%;overflow:auto;display:flex;justify-content:center;padding:24px 20px}',
    '.rv-main-inner{width:100%;max-width:720px}',
    '.rv-head{display:flex;align-items:center;gap:10px;padding-bottom:2px}',
    '.rv-mark{width:34px;height:34px;border-radius:10px;display:grid;place-items:center;flex:none;background:#fff;color:var(--rv-brand);border:1px solid var(--rv-line)}',
    '.rv-glyph{display:block;flex:none}',
    '.rv-title{font-size:16px;font-weight:700;letter-spacing:-.01em;margin:0}',
    '.rv-sub{margin:2px 0 0;color:var(--rv-muted);font-size:12px}',
    '.rv-head-copy{min-width:0;flex:1}',
    '.rv-card{border:1px solid var(--rv-line);border-radius:14px;padding:12px;background:transparent}',
    '.rv-card.tint{background:var(--rv-soft);border-color:transparent}',
    '.rv-card h3{font-size:13px;font-weight:700;margin:0 0 6px;display:flex;align-items:center;gap:6px;flex-wrap:wrap}',
    '.rv-card p{margin:0;color:var(--rv-muted);font-size:12.5px}',
    '.rv-chips{display:flex;flex-wrap:wrap;gap:6px;margin-top:8px}',
    '.rv-chip{display:inline-flex;align-items:center;gap:4px;border:1px solid var(--rv-line);border-radius:999px;padding:2px 8px;font-size:11.5px;line-height:1.45;background:transparent;color:inherit}',
    '.rv-chip.ok{color:var(--rv-ok)}',
    '.rv-chip.warn{background:var(--rv-warn-soft);border-color:transparent;color:var(--rv-warn)}',
    '.rv-chip.brand{border-color:var(--rv-brand);color:var(--rv-tone);font-weight:650}',
    '.rv-btn{font:inherit;font-size:12.5px;color:inherit;cursor:pointer;display:inline-flex;align-items:center;gap:6px;text-align:left;border:1px solid var(--rv-line);border-radius:10px;padding:7px 10px;background:transparent;min-height:36px}',
    '.rv-btn:hover{background:var(--rv-surface)}',
    '.rv-btn:focus-visible,details.rv-details summary:focus-visible{outline:2px solid var(--rv-brand);outline-offset:2px}',
    '.rv-btn.primary{background:var(--rv-fg);color:var(--rv-on);border-color:var(--rv-fg)}',
    '.rv-prompt{width:100%;justify-content:space-between}',
    '.rv-status{font-size:12px;color:var(--rv-muted);min-height:16px;margin:4px 0 0}',
    '.rv-prompt-grid{display:grid;gap:6px}',
    '.rv-starter{border:1px solid var(--rv-line);border-radius:12px;padding:10px;display:grid;gap:4px}',
    '.rv-starter h4{margin:0;font-size:12.5px;font-weight:700}',
    '.rv-starter p{margin:0;color:var(--rv-muted);font-size:12px}',
    '.rv-starter-actions{display:flex;margin-top:2px}',
    '.rv-steps{list-style:none;margin:8px 0 0;padding:0;display:grid;gap:6px}',
    '.rv-steps li{display:flex;gap:8px;align-items:flex-start;font-size:12.5px;color:var(--rv-muted)}',
    '.rv-step-num{width:18px;height:18px;border-radius:999px;display:grid;place-items:center;flex:none;background:var(--rv-surface);color:var(--rv-fg);font-size:11px;font-weight:700;margin-top:1px}',
    '.rv-tool{display:flex;flex-direction:column;gap:10px;padding:12px;min-width:0}',
    '.rv-tool-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px;flex-wrap:wrap}',
    '.rv-tool-head h3{margin:0;font-size:15px;font-weight:700;letter-spacing:-.01em}',
    '.rv-meta{margin:2px 0 0;color:var(--rv-muted);font-size:12px}',
    '.rv-rows{display:grid;gap:8px;list-style:none;margin:0;padding:0}',
    '.rv-row{border:1px solid var(--rv-line);border-radius:12px;padding:10px 12px;display:grid;gap:6px}',
    '.rv-row.best{border-color:var(--rv-brand);background:var(--rv-soft)}',
    '.rv-row-top{display:flex;align-items:center;gap:10px}',
    '.rv-rank{width:24px;height:24px;border-radius:999px;display:grid;place-items:center;font-size:12px;font-weight:700;background:var(--rv-surface);flex:none}',
    '.rv-row.best .rv-rank{background:var(--rv-brand);color:#171817}',
    '.rv-row-main{display:flex;flex-direction:column;min-width:0;flex:1}',
    '.rv-row-main strong{overflow-wrap:anywhere}',
    '.rv-row-value{text-align:right;display:flex;flex-direction:column;flex:none}',
    '.rv-amount{font-size:16px;font-weight:750;font-variant-numeric:tabular-nums;letter-spacing:-.01em}',
    '.rv-detail{display:flex;flex-wrap:wrap;gap:5px;margin:0}',
    '.rv-line{font-size:12.5px;margin:0}',
    '.rv-muted{color:var(--rv-muted)}',
    '.rv-alert{display:flex;align-items:center;gap:7px;margin:0;padding:8px 10px;border-radius:10px;background:var(--rv-warn-soft);color:var(--rv-warn);font-size:12.5px}',
    '.rv-empty{margin:0;padding:10px;border-radius:10px;background:var(--rv-surface);color:var(--rv-muted);font-size:12.5px}',
    '.rv-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px}',
    '.rv-tile{border:1px solid var(--rv-line);border-radius:12px;padding:10px}',
    '.rv-tile-label{font-size:11.5px;color:var(--rv-muted);margin:0}',
    '.rv-tile-value{font-size:19px;font-weight:750;margin:3px 0 0;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}',
    '.rv-facts{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px;margin:0}',
    '.rv-facts div{background:var(--rv-surface);border-radius:10px;padding:7px 9px}',
    '.rv-facts dt{font-size:11.5px;color:var(--rv-muted)}',
    '.rv-facts dd{margin:2px 0 0;font-weight:650;overflow-wrap:anywhere}',
    '.rv-section{border-top:1px solid var(--rv-line);padding-top:10px;display:grid;gap:6px}',
    '.rv-section:first-child{border-top:0;padding-top:0}',
    '.rv-section h4{margin:0;font-size:12.5px;font-weight:700}',
    '.rv-list{list-style:none;margin:0;padding:0;display:grid;gap:5px}',
    '.rv-list li{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:baseline;font-size:12.5px}',
    '.rv-list li strong{font-weight:650}',
    'details.rv-details{margin:0}',
    'details.rv-details summary{cursor:pointer;font-size:12px;color:var(--rv-muted);min-height:30px;display:flex;align-items:center;gap:5px}',
    '.rv-json{margin:6px 0 0;padding:8px;border-radius:10px;background:var(--rv-surface);font:11.5px/1.45 ui-monospace,SFMono-Regular,Menlo,monospace;overflow-wrap:anywhere;white-space:pre-wrap;max-height:240px;overflow:auto}',
    '@media(pointer:coarse){.rv-btn,details.rv-details summary{min-height:44px}}',
    '@media(prefers-reduced-motion:reduce){.rv-client *{transition:none!important;animation:none!important}}',
  ].join('');

  function objectOf(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value)
      ? value
      : {};
  }

  function listOf(value) {
    return Array.isArray(value) ? value : [];
  }

  function textOf(value) {
    if (value === null || value === undefined) return '';
    if (typeof value === 'string') return value;
    if (typeof value === 'number' || typeof value === 'boolean')
      return String(value);
    if (Array.isArray(value))
      return value.map(textOf).filter(Boolean).join(', ');
    return '';
  }

  function errorOf(value) {
    if (value === null || value === undefined) return '';
    if (typeof value === 'string') return value.trim();
    if (typeof value === 'number' || typeof value === 'boolean')
      return String(value);
    const record = objectOf(value);
    return partsOf([
      textOf(record.reason),
      textOf(record.message),
      textOf(record.code),
      textOf(record.name),
    ]);
  }

  function moneyOf(value, fallbackCurrency) {
    const money = objectOf(value);
    if (typeof money.amount === 'string') {
      const currency = money.currency || fallbackCurrency || '';
      return currency ? money.amount + ' ' + currency : money.amount;
    }
    return '';
  }

  function rateOf(rate) {
    const item = objectOf(rate);
    if (item.type === 'percent' && typeof item.basis_points === 'number')
      return String(item.basis_points / 100) + '%';
    if (item.type === 'multiplier' && typeof item.tenths === 'number')
      return String(item.tenths / 10) + 'x';
    if (item.type === 'per_spend' && typeof item.units === 'string')
      return item.units + ' per ' + textOf(item.spend_minor);
    return '';
  }

  function dayOf(value) {
    return typeof value === 'string' ? value.slice(0, 10) : '';
  }

  function partsOf(parts) {
    return parts
      .map(textOf)
      .filter((part) => part !== '')
      .join(' \u00b7 ');
  }

  function injectStyles() {
    if (typeof document === 'undefined' || !document.head) return;
    if (document.getElementById('rv-dsh-client-style')) return;
    const style = document.createElement('style');
    style.id = 'rv-dsh-client-style';
    style.textContent = STYLE;
    document.head.appendChild(style);
  }

  function copyPrompt(prompt, status) {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      try {
        const pending = navigator.clipboard.writeText(prompt);
        if (pending && typeof pending.then === 'function') {
          pending.then(
            () => {
              if (status) status.textContent = 'Copied: ' + prompt;
            },
            () => {
              if (status) status.textContent = prompt;
            }
          );
        } else if (status) {
          status.textContent = 'Copied: ' + prompt;
        }
        return;
      } catch (_error) {
        // Fall through to showing the prompt for manual copy.
      }
    }
    if (status) status.textContent = prompt;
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

    function h(tag, props, ...children) {
      if (React && typeof React.createElement === 'function') {
        const reactProps = {};
        const source = props || {};
        Object.keys(source).forEach((key) => {
          if (key !== 'children') reactProps[key] = source[key];
        });
        return React.createElement.apply(
          React,
          [tag, reactProps].concat(children)
        );
      }
      return {
        tag,
        props: props || {},
        children: children.filter(
          (child) => child !== null && child !== undefined && child !== false
        ),
      };
    }

    function RewardVaneGlyph(props) {
      const source = objectOf(props || {});
      const size =
        typeof source.size === 'number' &&
        source.size >= 16 &&
        source.size <= 20
          ? source.size
          : 18;
      const label =
        typeof source.label === 'string' && source.label !== ''
          ? source.label
          : '';
      const svgProps = {
        className:
          'rv-glyph' +
          (typeof source.className === 'string' && source.className !== ''
            ? ' ' + source.className
            : ''),
        viewBox: '0 0 24 24',
        width: size,
        height: size,
        focusable: 'false',
      };
      if (label) {
        svgProps.role = 'img';
        svgProps['aria-label'] = label;
      } else {
        svgProps['aria-hidden'] = 'true';
      }
      const blade = 'M12 12V3l7 4.5L12 12Z';
      return h(
        'svg',
        svgProps,
        h('path', {
          d: blade,
          fill: 'currentColor',
          transform: 'rotate(0 12 12)',
        }),
        h('path', {
          d: blade,
          fill: 'currentColor',
          opacity: '0.82',
          transform: 'rotate(90 12 12)',
        }),
        h('path', {
          d: blade,
          fill: 'currentColor',
          transform: 'rotate(180 12 12)',
        }),
        h('path', {
          d: blade,
          fill: 'currentColor',
          opacity: '0.82',
          transform: 'rotate(270 12 12)',
        }),
        h('circle', {
          cx: '12',
          cy: '12',
          r: '1.4',
          fill: 'currentColor',
        })
      );
    }

    function chip(label, tone) {
      return h(
        'span',
        { className: 'rv-chip' + (tone ? ' ' + tone : '') },
        label
      );
    }

    function emptyLine(label) {
      return h('p', { className: 'rv-empty' }, label);
    }

    function alertLine(label) {
      return h('p', { className: 'rv-alert', role: 'status' }, label);
    }

    function section(title, ...children) {
      return h(
        'div',
        { className: 'rv-section' },
        h('h4', null, title),
        ...children
      );
    }

    function SidebarPane(props) {
      const source = objectOf(props);
      const statusId = 'rv-status-' + SLUG;
      const connected = source.connected === true;
      const note = connected
        ? 'Your RewardVane connection is ready. Ask about your shared cards or the public library.'
        : 'The public card library is ready now with no sign-in. For your own cards, connect RewardVane in Plugins.';
      function choosePrompt(prompt, event) {
        const status =
          typeof document !== 'undefined'
            ? document.getElementById(statusId)
            : null;
        if (typeof source.onPrompt === 'function') source.onPrompt(prompt);
        else copyPrompt(prompt, status);
        if (event?.currentTarget) {
          event.currentTarget.setAttribute('aria-pressed', 'true');
        }
      }
      const promptButton = (prompt, key, tone) =>
        h(
          'button',
          {
            type: 'button',
            key,
            className: 'rv-btn rv-prompt',
            'data-prompt': prompt,
            onClick: (event) => choosePrompt(prompt, event),
          },
          h('span', null, prompt),
          chip(tone, tone === 'Ask' ? 'brand' : undefined)
        );
      return h(
        'div',
        { className: 'rv-client rv-pane', 'data-plugin': SLUG },
        h(
          'div',
          { className: 'rv-head' },
          h(
            'span',
            { className: 'rv-mark', 'aria-hidden': 'true' },
            RewardVaneGlyph({ size: 20 })
          ),
          h(
            'div',
            { className: 'rv-head-copy' },
            h('h3', { className: 'rv-title' }, 'RewardVane'),
            h(
              'p',
              { className: 'rv-sub' },
              'Credit card library and shared wallet'
            )
          ),
          chip('v' + VERSION)
        ),
        h(
          'div',
          { className: 'rv-card tint' },
          h(
            'h3',
            null,
            connected ? 'Connection ready' : 'Start in this chat',
            chip(
              connected ? 'Personal: connected' : 'Personal: needs OAuth',
              connected ? 'ok' : undefined
            )
          ),
          h('p', null, note),
          h(
            'div',
            { className: 'rv-chips' },
            chip('Public library: no sign-in', 'ok'),
            connected
              ? chip('Personal: connected', 'ok')
              : chip('Phone approval required')
          )
        ),
        h(
          'div',
          { className: 'rv-card' },
          h('h3', null, 'Quick prompts'),
          h(
            'div',
            { className: 'rv-prompt-grid' },
            QUICK_PROMPTS.map((prompt, index) =>
              promptButton(prompt, 'quick-' + index, 'Copy')
            )
          ),
          h('p', { id: statusId, className: 'rv-status', role: 'status' }, '')
        ),
        h(
          'div',
          { className: 'rv-card' },
          h('h3', null, 'Starter actions'),
          h(
            'div',
            { className: 'rv-prompt-grid' },
            STARTERS.map((item, index) =>
              h(
                'div',
                { key: 'starter-' + index, className: 'rv-starter' },
                h('h4', null, item.title),
                h('p', null, item.detail),
                h(
                  'div',
                  { className: 'rv-starter-actions' },
                  promptButton(item.prompt, 'starter-btn-' + index, 'Copy')
                )
              )
            )
          )
        ),
        h(
          'div',
          { className: 'rv-card' },
          h('h3', null, 'Connect your account'),
          h(
            'p',
            null,
            'Personal tools appear only after explicit OAuth in DeepSeek Harness and approval on your phone. This pane never asks you to paste a code, starts a sign-in flow or reads personal data on its own.'
          ),
          h(
            'ol',
            { className: 'rv-steps' },
            CONNECT_STEPS.map((step, index) =>
              h(
                'li',
                { key: 'step-' + index },
                h('span', { className: 'rv-step-num' }, String(index + 1)),
                h('span', null, step)
              )
            )
          ),
          h(
            'div',
            { className: 'rv-chips' },
            chip('Plugins \u2192 MCP manager', 'brand'),
            chip('Phone approval required')
          )
        ),
        h(
          'p',
          { className: 'rv-sub' },
          'RewardVane plugin ' + VERSION + ' \u00b7 read-only views'
        )
      );
    }

    function extractData(value, depth) {
      if (depth > 4 || value === null || value === undefined) return null;
      if (typeof value === 'string') {
        const trimmed = value.trim();
        if (
          !trimmed ||
          (trimmed.charAt(0) !== '{' && trimmed.charAt(0) !== '[')
        )
          return null;
        try {
          return extractData(JSON.parse(trimmed), depth + 1);
        } catch (_error) {
          return null;
        }
      }
      if (typeof value !== 'object') return null;
      if (Array.isArray(value)) {
        return value.length ? { items: value } : null;
      }
      const record = value;
      if (
        record.structuredContent !== null &&
        typeof record.structuredContent === 'object' &&
        !Array.isArray(record.structuredContent)
      ) {
        return record.structuredContent;
      }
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
      const candidates = [
        source.result,
        source.output,
        source.structuredContent,
        block.result,
        block.output,
        block.data,
        block.structuredContent,
        block,
      ];
      for (let i = 0; i < candidates.length; i++) {
        const found = extractData(candidates[i], 0);
        if (found) return found;
      }
      return null;
    }

    function textBlocksOf(value) {
      return listOf(objectOf(value).content)
        .map((block) => objectOf(block))
        .filter(
          (block) => block.type === 'text' && typeof block.text === 'string'
        )
        .map((block) => block.text);
    }

    function rawToolNameOf(props) {
      const source = objectOf(props);
      const block = objectOf(source.block);
      return textOf(
        source.toolName ||
          source.name ||
          source.tool ||
          block.name ||
          block.toolName ||
          ''
      );
    }

    function toolNameOf(props) {
      return textOf(rawToolNameOf(props)).replace(WIRE_PREFIX, '');
    }

    function titleOfTool(toolName) {
      const titles = {
        best_card_for_purchase: 'Which card pays most',
        top_cards_for_purchase: 'Top cards for this purchase',
        compare_purchase: 'Your card comparison',
        get_card: 'Card details',
        compare_cards: 'Cards side by side',
        get_workspace: 'Your workspace',
        get_overview: 'Your cards at a glance',
        prepare_purchase: 'Purchase preparation',
        prepare_task: 'Task preparation',
        find_cards: 'Card library results',
        find_benefits: 'Card benefits',
        find_offers: 'Current offers',
        point_values: 'Point values',
        annual_fee_value: 'Annual fee value',
        get_next_actions: 'Next actions',
        get_status: 'Connection status',
      };
      return titles[toolName] || 'RewardVane result';
    }

    function factRow(label, value) {
      if (value === null || value === undefined || value === '') return null;
      return h(
        'div',
        { key: String(label) },
        h('dt', null, textOf(label)),
        h('dd', null, textOf(value))
      );
    }

    function decisionText(rule) {
      const value = objectOf(rule);
      return partsOf([
        textOf(value.applies_to),
        rateOf(value.rate),
        value.place && value.place !== 'any' ? textOf(value.place) : '',
        value.channel && value.channel !== 'any' ? textOf(value.channel) : '',
      ]);
    }

    function renderRankingBody(data) {
      const ranked = listOf(data.ranked);
      const purchase = objectOf(data.purchase);
      const currency = textOf(purchase.currency || data.currency);
      const partial =
        data.stale === true ||
        data.conditions_unconfirmed === true ||
        Number(data.evidence_excluded) > 0;
      const children = [];
      const sub = partsOf([
        moneyOf(purchase, currency),
        textOf(purchase.merchant),
        purchase.on ? dayOf(purchase.on) : '',
        purchase.kind && purchase.kind !== 'any' ? textOf(purchase.kind) : '',
        purchase.place && purchase.place !== 'any'
          ? textOf(purchase.place)
          : '',
        dateText(data.as_of),
      ]);
      if (sub) children.push(h('p', { className: 'rv-meta' }, sub));
      if (partial) {
        children.push(
          alertLine('Some conditions are unconfirmed or the view is partial.')
        );
      }
      if (!ranked.length) {
        children.push(
          emptyLine(
            textOf(objectOf(data.comparison).outcome) ||
              'No ranked cards are in this answer.'
          )
        );
        return children;
      }
      if (data.unique_leader !== true) {
        children.push(
          alertLine(
            'No single leader is confirmed. Compare the conditions before picking one.'
          )
        );
      }
      let topValue = 0;
      ranked.forEach((item) => {
        const value = Number(objectOf(item.ranking_value).amount || 0);
        if (value > topValue) topValue = value;
      });
      const best = data.unique_leader === true && !partial;
      children.push(
        h(
          'ol',
          { className: 'rv-rows' },
          ranked.slice(0, 12).map((item, index) => {
            const card = objectOf(item.card);
            const net = objectOf(item.ranking_value);
            const points = objectOf(item.ranking_points);
            const fee = objectOf(item.ranking_foreign_fee);
            const converted = objectOf(item.ranking_converted);
            const conditions = listOf(item.conditional_lines);
            const extras = listOf(item.ranking_extras);
            const wouldMore = listOf(item.would_pay_more_if);
            const isBest = index === 0 && best;
            const share =
              topValue > 0
                ? Math.max(
                    4,
                    Math.round((Number(net.amount || 0) / topValue) * 100)
                  )
                : 0;
            const details = [];
            if (decisionText(item.ranking_rule)) {
              details.push(
                h(
                  'p',
                  { className: 'rv-line' },
                  h('span', { className: 'rv-muted' }, 'Rule: '),
                  decisionText(item.ranking_rule)
                )
              );
            }
            if (points.earned !== undefined || points.unit) {
              details.push(
                chip(
                  partsOf([
                    textOf(points.earned) + ' ' + textOf(points.unit),
                    moneyOf(points.worth, currency),
                  ])
                )
              );
            }
            if (fee.basis_points !== undefined) {
              details.push(
                chip(
                  'FX fee ' +
                    rateOf({
                      type: 'percent',
                      basis_points: fee.basis_points,
                    }) +
                    (moneyOf(fee, currency)
                      ? ' ' + moneyOf(fee, currency)
                      : ''),
                  'warn'
                )
              );
            }
            if (converted.rate) {
              details.push(
                chip(
                  partsOf([
                    'Converted ' + textOf(converted.rate),
                    converted.rate_as_of ? dayOf(converted.rate_as_of) : '',
                  ])
                )
              );
            }
            const more = [];
            conditions.forEach((line) => {
              more.push(
                h(
                  'li',
                  null,
                  h('span', null, decisionText(line)),
                  line.would_add
                    ? chip('+' + moneyOf(line.would_add, currency), 'ok')
                    : null
                )
              );
            });
            extras.forEach((line) => {
              if (line.adds) {
                more.push(
                  h('li', null, chip('+' + moneyOf(line.adds, currency), 'ok'))
                );
              }
            });
            wouldMore.forEach((line) => {
              more.push(
                h(
                  'li',
                  null,
                  h('span', null, decisionText(line)),
                  line.would_add
                    ? chip('+' + moneyOf(line.would_add, currency), 'ok')
                    : null
                )
              );
            });
            const alertText = textOf(item.assumed_path?.channel)
              ? 'Assumes a payment path not confirmed in this answer.'
              : '';
            return h(
              'li',
              {
                key: 'rank-' + index,
                className: isBest ? 'rv-row best' : 'rv-row',
              },
              isBest
                ? h('span', { className: 'rv-chip brand' }, 'Best match')
                : null,
              alertText ? alertLine(alertText) : null,
              h(
                'div',
                { className: 'rv-row-top' },
                h(
                  'span',
                  { className: 'rv-rank', 'aria-hidden': 'true' },
                  String(index + 1)
                ),
                h(
                  'div',
                  { className: 'rv-row-main' },
                  h(
                    'strong',
                    null,
                    textOf(card.name) || textOf(item.card_name)
                  ),
                  h(
                    'span',
                    { className: 'rv-meta' },
                    partsOf([
                      textOf(card.bank),
                      textOf(data.ranking_mode || 'attainable'),
                    ])
                  )
                ),
                h(
                  'div',
                  { className: 'rv-row-value' },
                  h('span', { className: 'rv-meta' }, 'Ranking value'),
                  h(
                    'strong',
                    { className: 'rv-amount' },
                    moneyOf(net, currency) || 'Unknown'
                  )
                )
              ),
              share
                ? h(
                    'div',
                    {
                      'aria-hidden': 'true',
                      style: {
                        height: '4px',
                        borderRadius: '4px',
                        background: 'var(--rv-surface)',
                        overflow: 'hidden',
                      },
                    },
                    h('span', {
                      style: {
                        display: 'block',
                        height: '100%',
                        width: String(share) + '%',
                        background: 'var(--rv-brand)',
                      },
                    })
                  )
                : null,
              details.length
                ? h('p', { className: 'rv-detail' }, details)
                : null,
              more.length
                ? h(
                    'details',
                    { className: 'rv-details' },
                    h(
                      'summary',
                      null,
                      'Conditions and evidence (' + String(more.length) + ')'
                    ),
                    h('ul', { className: 'rv-list' }, more)
                  )
                : null
            );
          })
        )
      );
      if (listOf(data.not_counted).length) {
        children.push(
          h(
            'details',
            { className: 'rv-details' },
            h(
              'summary',
              null,
              'Not counted (' + String(listOf(data.not_counted).length) + ')'
            ),
            h(
              'ul',
              { className: 'rv-list' },
              listOf(data.not_counted).map((entry, index) =>
                h(
                  'li',
                  { key: 'skip-' + index },
                  h('strong', null, textOf(objectOf(entry.card).name)),
                  h('span', { className: 'rv-muted' }, textOf(entry.reason))
                )
              )
            )
          )
        );
      }
      return children;
    }

    function renderCardSheet(card) {
      const item = objectOf(card);
      const currency = textOf(item.currency);
      const fee = objectOf(item.annual_fee);
      const feeText = fee.amount
        ? moneyOf(fee, currency)
        : fee.amount_minor !== undefined && fee.amount_minor !== null
          ? textOf(fee.amount_minor) + ' (minor)'
          : 'Not recorded';
      const facts = h(
        'dl',
        { className: 'rv-facts' },
        factRow('Annual fee', feeText),
        factRow(
          'Foreign fee',
          item.foreign_fee_basis_points === null ||
            item.foreign_fee_basis_points === undefined
            ? 'Not recorded'
            : rateOf({
                type: 'percent',
                basis_points: item.foreign_fee_basis_points,
              })
        ),
        factRow('Network', item.network),
        factRow('Checked on', dayOf(item.checked_on))
      );
      const earn = listOf(item.earn);
      const perks = listOf(item.perks).length
        ? listOf(item.perks)
        : listOf(item.benefits);
      const offers = listOf(item.offers);
      return h(
        'section',
        { className: 'rv-card' },
        h('h3', null, textOf(item.name) || 'Card'),
        h(
          'p',
          { className: 'rv-meta' },
          partsOf([textOf(item.bank), textOf(item.reward)])
        ),
        facts,
        earn.length
          ? section(
              'Earning',
              h(
                'ul',
                { className: 'rv-list' },
                earn
                  .slice(0, 8)
                  .map((line, index) =>
                    h(
                      'li',
                      { key: 'earn-' + index },
                      h(
                        'span',
                        null,
                        partsOf([line.scope, line.place, line.channel])
                      ),
                      h(
                        'strong',
                        null,
                        rateOf(line.rate) || textOf(line.rate?.basis_points)
                      )
                    )
                  )
              )
            )
          : null,
        perks.length
          ? section(
              'Perks',
              h(
                'ul',
                { className: 'rv-list' },
                perks
                  .slice(0, 8)
                  .map((perk, index) =>
                    h(
                      'li',
                      { key: 'perk-' + index },
                      h(
                        'strong',
                        null,
                        textOf(perk.kind) || textOf(perk.title)
                      ),
                      textOf(perk.detail),
                      perk.valid_until
                        ? h(
                            'span',
                            { className: 'rv-muted' },
                            'until ' + dayOf(perk.valid_until)
                          )
                        : null
                    )
                  )
              )
            )
          : null,
        offers.length
          ? section(
              'Offers',
              h(
                'ul',
                { className: 'rv-list' },
                offers
                  .slice(0, 6)
                  .map((offer, index) =>
                    h(
                      'li',
                      { key: 'offer-' + index },
                      h(
                        'span',
                        null,
                        textOf(offer.title) || textOf(offer.summary)
                      ),
                      offer.end
                        ? h(
                            'span',
                            { className: 'rv-muted' },
                            'ends ' + dayOf(offer.end)
                          )
                        : null
                    )
                  )
              )
            )
          : null
      );
    }

    function renderCardsBody(data) {
      if (Array.isArray(data.cards)) {
        const cards = data.cards;
        if (!cards.length) return [emptyLine('No cards in this comparison.')];
        return [
          h(
            'div',
            { className: 'rv-grid' },
            cards.map((card, index) =>
              h('div', { key: 'card-' + index }, renderCardSheet(card))
            )
          ),
        ];
      }
      if (objectOf(data.card).name) return [renderCardSheet(data.card)];
      return [renderCardSheet(data)];
    }

    function renderWorkspaceBody(data) {
      const output = [];
      const focus = textOf(data.focus);
      const permissions = objectOf(data.permissions);
      const quota = objectOf(data.quota);
      if (typeof data.as_of === 'string') {
        output.push(
          h(
            'p',
            { className: 'rv-meta' },
            partsOf([
              'Updated ' + dayOf(data.as_of),
              data.stale === true ? 'stale' : '',
              typeof quota.available_after_answer === 'number'
                ? 'readings left: ' + String(quota.available_after_answer)
                : '',
            ])
          )
        );
      }
      if (data.stale === true) {
        output.push(
          alertLine(
            'This view is stale. Open RewardVane on your phone to refresh it.'
          )
        );
      }
      if (focus && focus !== 'all') output.push(chip('Focus: ' + focus));
      const today = objectOf(data.today);
      if (focus !== 'wallet' && focus !== 'travel') {
        const actions = listOf(today.actions);
        output.push(
          section(
            'Today',
            actions.length
              ? h(
                  'ul',
                  { className: 'rv-list' },
                  actions
                    .slice(0, 10)
                    .map((action, index) =>
                      h(
                        'li',
                        { key: 'today-' + index },
                        h('strong', null, textOf(action.subject)),
                        textOf(action.action),
                        action.due
                          ? h(
                              'span',
                              { className: 'rv-muted' },
                              dayOf(action.due)
                            )
                          : null
                      )
                    )
                )
              : emptyLine('Nothing falls due in the shared parts.')
          )
        );
      }
      const wallet = objectOf(data.wallet);
      if (focus !== 'travel' && Object.keys(wallet).length) {
        const accounts = listOf(wallet.accounts);
        const cards = listOf(wallet.cards);
        output.push(
          section(
            'Wallet',
            accounts.length
              ? h(
                  'ul',
                  { className: 'rv-list' },
                  accounts
                    .slice(0, 10)
                    .map((account, index) =>
                      h(
                        'li',
                        { key: 'acct-' + index },
                        h('strong', null, textOf(account.name)),
                        partsOf([
                          textOf(account.issuer),
                          textOf(account.market),
                          textOf(account.currency),
                          textOf(account.status),
                        ])
                      )
                    )
                )
              : emptyLine(
                  Array.isArray(wallet.accounts)
                    ? 'No accounts are in the shared view.'
                    : 'Accounts are not shared with this connection.'
                ),
            cards.length
              ? h(
                  'ul',
                  { className: 'rv-list' },
                  cards
                    .slice(0, 10)
                    .map((card, index) =>
                      h(
                        'li',
                        { key: 'wcard-' + index },
                        h('strong', null, textOf(card.name)),
                        partsOf([
                          card.network,
                          card.kind,
                          card.market,
                          card.currency,
                        ])
                      )
                    )
                )
              : null
          )
        );
      }
      if (
        focus !== 'wallet' &&
        focus !== 'travel' &&
        Array.isArray(data.benefits)
      ) {
        const benefits = listOf(data.benefits);
        output.push(
          section(
            'Benefits',
            benefits.length
              ? h(
                  'ul',
                  { className: 'rv-list' },
                  benefits
                    .slice(0, 10)
                    .map((benefit, index) =>
                      h(
                        'li',
                        { key: 'benefit-' + index },
                        h('strong', null, textOf(benefit.name)),
                        textOf(benefit.card_name),
                        benefit.left !== null && benefit.left !== undefined
                          ? String(benefit.left)
                          : '',
                        benefit.period_end
                          ? h(
                              'span',
                              { className: 'rv-muted' },
                              'ends ' + dayOf(benefit.period_end)
                            )
                          : null
                      )
                    )
                )
              : emptyLine('No benefits are in the shared view.')
          )
        );
      }
      if (
        focus !== 'wallet' &&
        focus !== 'travel' &&
        Array.isArray(data.offers)
      ) {
        const offers = listOf(data.offers);
        output.push(
          section(
            'Offers',
            offers.length
              ? h(
                  'ul',
                  { className: 'rv-list' },
                  offers
                    .slice(0, 10)
                    .map((offer, index) =>
                      h(
                        'li',
                        { key: 'offer-' + index },
                        h('strong', null, textOf(offer.merchant)),
                        textOf(offer.summary),
                        offer.expires
                          ? h(
                              'span',
                              { className: 'rv-muted' },
                              'ends ' + dayOf(offer.expires)
                            )
                          : null,
                        textOf(offer.state)
                      )
                    )
                )
              : emptyLine('No offers are in the shared view.')
          )
        );
      }
      const calendar = objectOf(data.calendar);
      if (focus !== 'wallet' && Object.keys(calendar).length) {
        const groups = [
          ['deadlines', 'Deadlines', 'subject'],
          ['subscriptions', 'Subscriptions', 'service'],
          ['communications', 'Communications', 'label'],
          ['memberships', 'Memberships', 'program'],
          ['trips', 'Trips', 'destination'],
        ];
        groups.forEach((group) => {
          const key = group[0];
          const list = listOf(calendar[key]);
          if (focus === 'travel' && key !== 'trips' && key !== 'deadlines')
            return;
          if (!Array.isArray(calendar[key]) && !list.length) return;
          output.push(
            section(
              group[1],
              list.length
                ? h(
                    'ul',
                    { className: 'rv-list' },
                    list
                      .slice(0, 8)
                      .map((item, index) =>
                        h(
                          'li',
                          { key: key + '-' + index },
                          h('strong', null, textOf(item[group[2]])),
                          partsOf([
                            item.date ? dayOf(item.date) : '',
                            item.next_charge_on
                              ? dayOf(item.next_charge_on)
                              : '',
                            item.renewal_on ? dayOf(item.renewal_on) : '',
                            item.ends_on ? dayOf(item.ends_on) : '',
                            item.valid_until ? dayOf(item.valid_until) : '',
                            item.state ? textOf(item.state) : '',
                          ])
                        )
                      )
                  )
                : emptyLine('None in the shared view.')
            )
          );
        });
      }
      const comparison = objectOf(data.comparison);
      if (Array.isArray(comparison.ranked) && comparison.ranked.length) {
        output.push(
          section(
            'Purchase comparison',
            h(
              'ul',
              { className: 'rv-list' },
              comparison.ranked
                .slice(0, 6)
                .map((entry, index) =>
                  h(
                    'li',
                    { key: 'cmp-' + index },
                    h(
                      'strong',
                      null,
                      textOf(objectOf(entry.card).name) ||
                        textOf(entry.card_name)
                    ),
                    moneyOf(entry.ranking_value, '')
                  )
                )
            )
          )
        );
      }
      if (
        listOf(permissions.not_seen_by_this_key).length ||
        listOf(permissions.truncated).length
      ) {
        output.push(
          h(
            'p',
            { className: 'rv-chips' },
            listOf(permissions.not_seen_by_this_key)
              .slice(0, 8)
              .map((key, _index) => chip('Not shared: ' + textOf(key), 'warn')),
            listOf(permissions.truncated)
              .slice(0, 8)
              .map((key, _index) => chip('Shortened: ' + textOf(key)))
          )
        );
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
      if (cards.count !== undefined) {
        tiles.push(
          h(
            'div',
            { className: 'rv-tile' },
            h('p', { className: 'rv-tile-label' }, 'Cards'),
            h('p', { className: 'rv-tile-value' }, textOf(cards.count))
          )
        );
      }
      if (benefits.left_to_use) {
        const left = objectOf(benefits.left_to_use);
        const amounts = listOf(left.amounts)
          .map((amount) => moneyOf(amount, textOf(amount.currency)))
          .join(' + ');
        tiles.push(
          h(
            'div',
            { className: 'rv-tile' },
            h('p', { className: 'rv-tile-label' }, 'Left to use'),
            h('p', { className: 'rv-tile-value' }, amounts || '0'),
            h(
              'p',
              { className: 'rv-meta' },
              partsOf([
                Number(left.uses) > 0 ? String(left.uses) + ' uses' : '',
                Number(left.nights) > 0 ? String(left.nights) + ' nights' : '',
              ])
            )
          )
        );
      }
      if (benefits.ending_within_30_days !== undefined) {
        tiles.push(
          h(
            'div',
            { className: 'rv-tile' },
            h(
              'p',
              { className: 'rv-tile-label' },
              'Benefits ending in 30 days'
            ),
            h(
              'p',
              { className: 'rv-tile-value' },
              textOf(benefits.ending_within_30_days)
            )
          )
        );
      }
      if (offers.ending_within_14_days !== undefined) {
        tiles.push(
          h(
            'div',
            { className: 'rv-tile' },
            h('p', { className: 'rv-tile-label' }, 'Offers ending in 14 days'),
            h(
              'p',
              { className: 'rv-tile-value' },
              textOf(offers.ending_within_14_days)
            )
          )
        );
      }
      if (tiles.length) output.push(h('div', { className: 'rv-grid' }, tiles));
      const next = listOf(deadlines.next);
      if (next.length) {
        output.push(
          section(
            'Coming up',
            h(
              'ul',
              { className: 'rv-list' },
              next
                .slice(0, 8)
                .map((item, index) =>
                  h(
                    'li',
                    { key: 'next-' + index },
                    h('strong', null, textOf(item.subject)),
                    partsOf([
                      item.card_name ? textOf(item.card_name) : '',
                      dayOf(item.date),
                    ])
                  )
                )
            )
          )
        );
      }
      const unseen = listOf(data.not_seen_by_this_key);
      if (unseen.length) {
        output.push(
          h(
            'p',
            { className: 'rv-chips' },
            chip('Not shared with this connection'),
            unseen.map((part, _index) => chip(textOf(part), 'warn'))
          )
        );
      }
      if (!tiles.length && !next.length && !unseen.length) {
        output.push(emptyLine('No overview data is in this answer.'));
      }
      return output;
    }

    function renderPrepareBody(data) {
      const output = [];
      const question = data.question ? objectOf(data.question) : null;
      const next = objectOf(data.next);
      const facts = objectOf(data.confirmed_facts);
      const missing = listOf(data.missing);
      const calls = listOf(next.calls);
      const notices = listOf(next.notices);
      output.push(
        h(
          'p',
          { className: 'rv-meta' },
          partsOf([
            textOf(data.task || 'task'),
            textOf(data.status || 'needs_input'),
          ])
        )
      );
      if (question) {
        output.push(
          h(
            'div',
            { className: 'rv-card tint' },
            h(
              'h3',
              null,
              textOf(question.prompt) || textOf(question.id) || 'Next question'
            ),
            question.why ? h('p', null, textOf(question.why)) : null,
            listOf(question.options).length
              ? h(
                  'div',
                  { className: 'rv-chips' },
                  listOf(question.options).map((option, _index) =>
                    chip(textOf(option.label) || textOf(option.id), 'brand')
                  )
                )
              : null
          )
        );
      }
      const factEntries = Object.keys(facts).filter(
        (key) => facts[key] !== null && facts[key] !== undefined
      );
      if (factEntries.length) {
        output.push(
          section(
            'Confirmed',
            h(
              'dl',
              { className: 'rv-facts' },
              factEntries.slice(0, 12).map((key) => {
                const value = facts[key];
                return factRow(
                  key,
                  typeof value === 'object' ? JSON.stringify(value) : value
                );
              })
            )
          )
        );
      }
      if (missing.length) {
        output.push(
          section(
            'Still needed',
            h(
              'div',
              { className: 'rv-chips' },
              missing.map((gap, index) =>
                chip(textOf(gap.key) || String(index), 'warn')
              )
            )
          )
        );
      }
      if (calls.length) {
        output.push(
          section(
            'Next step',
            h(
              'ul',
              { className: 'rv-list' },
              calls.map((call, index) =>
                h(
                  'li',
                  { key: 'call-' + index },
                  h('strong', null, textOf(call.tool)),
                  call.metering ? chip(textOf(call.metering)) : null
                )
              )
            )
          )
        );
      }
      notices.forEach((notice, index) => {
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
      return [
        h(
          'dl',
          { className: 'rv-facts' },
          entries.slice(0, 20).map((key) => {
            const value = data[key];
            const shown =
              value !== null && typeof value === 'object'
                ? JSON.stringify(value).slice(0, 180)
                : textOf(value);
            return factRow(key.replace(/_/g, ' '), shown);
          })
        ),
      ];
    }

    function dateText(value) {
      if (typeof value !== 'string' || !value) return '';
      return 'as of ' + dayOf(value);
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
      const failed =
        block.isError === true ||
        source.isError === true ||
        result.isError === true ||
        output.isError === true;
      const rawText = partsOf([
        source.text,
        block.text,
        ...textBlocksOf(source),
        ...textBlocksOf(block),
        ...textBlocksOf(result),
        ...textBlocksOf(output),
      ]);
      let errorText = partsOf([
        errorOf(block.error),
        errorOf(source.error),
        errorOf(result.error),
        errorOf(output.error),
      ]);
      if (!errorText && failed) {
        errorText = rawText
          ? 'The tool returned an error: ' + rawText.slice(0, 240)
          : 'The tool returned an error.';
      }
      let body = [];
      if (phase === 'preparing' || phase === 'start') {
        body.push(
          h(
            'p',
            { className: 'rv-empty' },
            'Running ' + titleOfTool(toolName).toLowerCase() + '\u2026'
          )
        );
      } else if (errorText) {
        body.push(alertLine(errorText));
      } else if (!data) {
        body.push(emptyLine('The result is not structured data.'));
        if (rawText) {
          body.push(
            h('pre', { className: 'rv-json' }, String(rawText).slice(0, 1200))
          );
        }
      } else if (
        toolName === 'best_card_for_purchase' ||
        toolName === 'top_cards_for_purchase' ||
        toolName === 'compare_purchase'
      ) {
        body = renderRankingBody(data);
      } else if (toolName === 'get_card' || toolName === 'compare_cards') {
        body = renderCardsBody(data);
      } else if (toolName === 'get_workspace') {
        body = renderWorkspaceBody(data);
      } else if (toolName === 'get_overview') {
        body = renderOverviewBody(data);
      } else if (
        toolName === 'prepare_purchase' ||
        toolName === 'prepare_task'
      ) {
        body = renderPrepareBody(data);
      } else if (typeof data.ranked !== 'undefined') {
        body = renderRankingBody(data);
      } else {
        body = renderGenericBody(data);
      }
      return h(
        'div',
        {
          className: 'rv-client rv-tool',
          'data-tool': rawToolName || toolName || SLUG,
        },
        h(
          'div',
          { className: 'rv-tool-head' },
          h('h3', null, titleOfTool(toolName)),
          chip('RewardVane')
        ),
        body
      );
    }

    function SidebarPanelIcon(props) {
      const source = objectOf(props || {});
      return RewardVaneGlyph({
        size:
          typeof source.size === 'number' &&
          source.size >= 16 &&
          source.size <= 20
            ? source.size
            : 18,
        className: source.className,
      });
    }

    function SidebarTabTitle() {
      return 'RewardVane';
    }

    function MainPanel(props) {
      return h(
        'div',
        { className: 'rv-client rv-main', 'data-panel': SLUG },
        h('div', { className: 'rv-main-inner' }, SidebarPane(props))
      );
    }

    const tabDefinition = {
      id: PACKAGE_ID,
      kind: SLUG,
      title: () => 'RewardVane',
      guide: [
        {
          id: SLUG,
          order: 45,
          title: () => 'RewardVane',
          description: () =>
            'Card library, purchase ranking and workspace starters',
          icon: RewardVaneGlyph,
        },
      ],
    };

    function apply(ctx) {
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
        if (!registry || typeof registry.register !== 'function')
          return undefined;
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
            dispose = ctx.slots.inject(descriptor.name, () =>
              ctx.slots.register(descriptor, component)
            );
          } else {
            dispose = ctx.slots.register(descriptor, component);
          }
          if (typeof dispose === 'function')
            disposers.push(once(() => dispose()));
        } catch (_error) {
          // A host without this slot keeps its own renderer.
        }
      }
      const hasSlots = ctx?.slots && typeof ctx.slots.register === 'function';
      if (hasSlots) {
        injectStyles();
        put({ name: 'main', key: SLUG }, MainPanel);
        put(
          {
            name: 'sidebar.panellist',
            id: SLUG,
            order: 50,
            label: () => 'RewardVane',
          },
          SidebarPanelIcon
        );
        put({ name: 'sidebar.right.pane.tab', key: PACKAGE_ID }, SidebarPane);
        put(
          { name: 'sidebar.right.pane.tab.title', key: PACKAGE_ID },
          SidebarTabTitle
        );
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
                scope.effect(
                  () => registerTab(scope.sidebarRightTabs),
                  'rewardvane: sidebar right tab'
                );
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
      name: PACKAGE_ID,
      inject: ['slots'],
      apply,
      MainPanel,
      SidebarPanelIcon,
      SidebarPane,
      SidebarTabTitle,
      ToolView,
      RewardVaneGlyph,
      TOOL_NAMES,
      WIRE_TOOL_NAMES,
      tabDefinition,
    };
  }

  const direct = createPlugin(
    typeof require === 'function' ? require : undefined
  );

  if (
    typeof window !== 'undefined' &&
    window.__ModuleLoader__ &&
    typeof window.__ModuleLoader__.load === 'function'
  ) {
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

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = direct;
  }
})();
