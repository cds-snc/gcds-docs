/*!
 * gcds-analytics.js — click analytics for sites built with GC Design System (GCDS).
 *
 * Standalone: plain ES5, no dependencies, no build step. Load it once, anywhere on the page:
 *
 *   <script>window.gcdsAnalyticsConfig = { adapters: ['adobe', 'ga'] };</script>  (optional)
 *   <script src="/path/to/gcds-analytics.js"></script>
 *
 * WHY: GCDS components render their <a>/<button> inside shadow DOM. Listeners on document
 * only see the outermost component (event retargeting), so generic click tracking — Adobe's
 * click rules, GA enhanced measurement, `e.target.closest('a')` — misses or mislabels
 * links in gcds-footer, gcds-header, gcds-lang-toggle, gcds-card, gcds-breadcrumbs, ...
 *
 * HOW: a vendor-neutral core resolves each click to a plain record, then hands it to
 * vendor adapters.
 *
 *   record = {
 *     href       link URL, origin + path only (query/hash stripped; "" for non-http links,
 *                e.g. mailto:, and for controls without a link)
 *     text       label as the visitor sees it (slotted text, no icon/screen-reader labels;
 *                "Français" for the language toggle; the title for gcds-details)
 *     component  GCDS component that rendered the control: gcds-footer, gcds-card,
 *                gcds-lang-toggle, gcds-link, gcds-button, gcds-details ... ("" for plain HTML)
 *     linkType   "exit" | "download" | "internal" | ""
 *     state      gcds-details only: "expand" | "collapse"
 *   }
 *
 * CONFIG (window.gcdsAnalyticsConfig, set before this file loads; or data-* attributes on
 * this <script> tag, space-separated lists):
 *   adapters            ["adobe"]   built-in adapters to enable: "adobe", "ga"
 *                                   (data-adapters="adobe ga")
 *   internalHosts       []          extra hostnames treated as internal, besides the current
 *                                   host and Adobe's _satellite.gcCustom.internal_filters
 *                                   (data-internal-hosts="a.canada.ca b.canada.ca")
 *   downloadExtensions  RegExp      file extensions counted as downloads
 *   adobe.dataLayer       "adobeDataLayer"
 *   adobe.exemptAttribute "data-gc-analytics-exempt"   stops Canada.ca Adobe rules double-counting
 *   adobe.trackExits      true
 *   adobe.trackDownloads  true
 *   ga.eventName          "click"
 *   ga.category           "gcds_click"
 *
 * ADAPTERS
 *   adobe  exit/download links only: marks the link exempt and pushes
 *          { event: "exit" | "download", userEvent: { label, link } } to the Adobe data layer.
 *   ga     every resolved click: gtag("event", eventName,
 *          { event_category, event_label: text, event_url: path }).
 *   custom gcdsAnalytics.use("name", function (record, ctx) { ... })
 *          ctx = { event, control, gcdsElement } (DOM references, do not send them anywhere).
 *
 * API
 *   gcdsAnalytics.resolve(event)  -> record | null
 *   gcdsClickInfo(event)          -> record for a gcdsClick event; for Adobe Tags rules and data
 *                                    elements (accepts the Adobe Tags `event` or a DOM event)
 *   gcdsLastClick                 -> last record
 */
(function (w, d) {
  'use strict';
  if (w.gcdsAnalytics) return;

  var VERSION = '1.0.0';
  var BLOCKED_PROTOCOLS = /^(javascript|mailto|tel|blob|data):/i;
  var CONTROL =
    'a[href], area[href], button, summary, [role="button"], [role="link"], ' +
    'input[type="button"], input[type="submit"], input[type="reset"], input[type="image"]';

  // ---------------------------------------------------------------- config

  var script = d.currentScript;
  var user = w.gcdsAnalyticsConfig || {};

  function list(attr) {
    var v = script && script.getAttribute(attr);
    return v ? v.split(/[\s,]+/).filter(Boolean) : null;
  }

  function sub(name, defaults) {
    var out = {};
    var given = user[name] || {};
    for (var k in defaults) out[k] = given[k] !== undefined ? given[k] : defaults[k];
    return out;
  }

  var config = {
    adapters: list('data-adapters') || user.adapters || ['adobe'],
    internalHosts: (user.internalHosts || []).concat(list('data-internal-hosts') || []),
    downloadExtensions:
      user.downloadExtensions || /\.(csv|docx?|epub|json|pdf|pptx?|rtf|txt|xlsx?|xml|zip)$/i,
    adobe: sub('adobe', {
      dataLayer: 'adobeDataLayer',
      exemptAttribute: 'data-gc-analytics-exempt',
      trackExits: true,
      trackDownloads: true,
    }),
    ga: sub('ga', { eventName: 'click', category: 'gcds_click' }),
  };

  // ---------------------------------------------------------------- utils

  function clean(s) {
    return (s || '').replace(/\s+/g, ' ').trim();
  }

  function isGcds(el) {
    return !!(el && el.localName && el.localName.indexOf('gcds-') === 0);
  }

  function isControl(el) {
    return !!(el && el.nodeType === 1 && el.matches && el.matches(CONTROL));
  }

  // The component whose shadow DOM `el` lives in (null for light DOM).
  function hostOf(el) {
    var root = el && el.getRootNode && el.getRootNode();
    return root && root.host ? root.host : null;
  }

  // Text as the visitor sees it through <slot>s. Does not enter nested shadow roots,
  // which skips icon and screen-reader labels inside gcds-icon and friends.
  function slotText(node) {
    if (!node) return '';
    if (node.nodeType === 3) return node.nodeValue;
    if (node.nodeType !== 1) return '';
    var kids = node.childNodes;
    if (node.localName === 'slot' && node.assignedNodes) {
      var assigned = node.assignedNodes({ flatten: true });
      if (assigned.length) kids = assigned;
    }
    var out = '';
    for (var i = 0; i < kids.length; i++) out += slotText(kids[i]);
    return out;
  }

  function hrefOf(el) {
    return (el && el.getAttribute && el.getAttribute('href')) ||
      (el && typeof el.href === 'string' ? el.href : '');
  }

  // Deep search of a component's shadow DOM for the control that links to `href`.
  function findByHref(host, href) {
    var root = host && host.shadowRoot;
    if (!root || !href) return null;
    var els = root.querySelectorAll('*');
    for (var i = 0; i < els.length; i++) {
      var deeper = els[i].shadowRoot && findByHref(els[i], href);
      if (deeper) return deeper;
      if (isControl(els[i]) && sameUrl(hrefOf(els[i]), href)) return els[i];
    }
    return null;
  }

  // First control a component renders (gcds-details' button, gcds-button's button ...).
  function firstControl(host) {
    var root = host && host.shadowRoot;
    if (!root) return null;
    var els = root.querySelectorAll('*');
    for (var i = 0; i < els.length; i++) {
      if (isControl(els[i])) return els[i];
      var deeper = els[i].shadowRoot && firstControl(els[i]);
      if (deeper) return deeper;
    }
    return null;
  }

  function toUrl(href) {
    if (!href || BLOCKED_PROTOCOLS.test(href)) return null;
    try {
      var url = new URL(href, w.location.href);
      return url.protocol === 'http:' || url.protocol === 'https:' ? url : null;
    } catch (e) {
      return null;
    }
  }

  function sameUrl(a, b) {
    var x = toUrl(a);
    var y = toUrl(b);
    return x && y ? x.href === y.href : a === b;
  }

  // Origin + path: query strings and hashes can carry personal information.
  function safeUrl(href) {
    var url = toUrl(href);
    return url ? url.origin + url.pathname : '';
  }

  function isInternal(hostname) {
    var sat = w._satellite;
    var filters = (sat && sat.gcCustom && sat.gcCustom.internal_filters) || [];
    var hosts = [w.location.hostname].concat(config.internalHosts, filters);
    for (var i = 0; i < hosts.length; i++) if (hosts[i] === hostname) return true;
    return false;
  }

  function linkTypeOf(control, href) {
    var url = toUrl(href);
    if (!url) return '';
    var download = (control && control.hasAttribute && control.hasAttribute('download')) ||
      config.downloadExtensions.test(url.pathname);
    if (download) return 'download';
    return isInternal(url.hostname) ? 'internal' : 'exit';
  }

  function labelOf(control, gcdsEl, owner) {
    if (gcdsEl && gcdsEl.localName === 'gcds-details') {
      return gcdsEl.detailsTitle || gcdsEl.getAttribute('details-title') || '';
    }
    if (owner && owner.localName === 'gcds-lang-toggle' && gcdsEl) {
      // <span>Français</span><abbr title="Français">fr</abbr>, one hidden per screen size
      var abbr = gcdsEl.querySelector('abbr[title]');
      var span = gcdsEl.querySelector('span');
      return (abbr && abbr.title) || (span && span.textContent) || '';
    }
    return clean(slotText(control)) ||
      (control && control.getAttribute && control.getAttribute('aria-label')) ||
      (control && control.value) || '';
  }

  // ---------------------------------------------------------------- core

  // control: the clicked <a>/<button>; hrefHint: href from a gcdsClick detail;
  // detailsOpenBefore: open state of a gcds-details before this click toggled it.
  function describe(control, hrefHint, detailsOpenBefore) {
    var gcdsEl = hostOf(control);
    if (!isGcds(gcdsEl)) gcdsEl = null;
    var owner = (gcdsEl && hostOf(gcdsEl)) || gcdsEl;
    if (owner && !isGcds(owner)) owner = gcdsEl;

    var rawHref = hrefOf(control) || hrefHint || '';
    var record = {
      href: safeUrl(rawHref),
      text: clean(labelOf(control, gcdsEl, owner)),
      component: owner ? owner.localName : '',
      linkType: linkTypeOf(control, rawHref),
    };
    if (gcdsEl && gcdsEl.localName === 'gcds-details') {
      record.state = detailsOpenBefore ? 'collapse' : 'expand';
    }
    return { record: record, control: control, gcdsElement: gcdsEl };
  }

  function pathOf(ev) {
    var path = ev.composedPath ? ev.composedPath() : [];
    return path.length ? path : ev.target ? [ev.target] : [];
  }

  // Native click -> record (null if the click was not on a link or button).
  function resolveClick(ev) {
    var path = pathOf(ev);
    for (var i = 0; i < path.length; i++) {
      if (isControl(path[i])) {
        var gcdsEl = hostOf(path[i]);
        var open = gcdsEl && gcdsEl.localName === 'gcds-details' ? !!gcdsEl.open : false;
        return describe(path[i], '', open);
      }
    }
    return null;
  }

  // gcdsClick -> record. It is emitted on the component host, so look inside it for the
  // control. Works during dispatch (composedPath) and after it (Adobe Tags runs rule
  // actions asynchronously), from the element Adobe Tags recorded as the target.
  function resolveGcdsClick(ev, recordedTarget) {
    var detail = ev.detail;
    var href = typeof detail === 'string' ? detail : (detail && detail.href) || '';
    var path = ev.composedPath ? ev.composedPath() : [];
    var dispatching = path.length > 0;
    var host = dispatching ? path[0] : recordedTarget || ev.target;
    if (!host) return null;

    var control = isControl(host) ? host : findByHref(host, href) || firstControl(host);
    if (!control) return null;

    var details = hostOf(control);
    var open = false;
    if (details && details.localName === 'gcds-details') {
      // During dispatch the panel has not toggled yet; afterwards it has, unless the
      // gcdsClick was cancelled.
      open = dispatching || ev.defaultPrevented ? !!details.open : !details.open;
    }
    return describe(control, href, open);
  }

  // ---------------------------------------------------------------- adapters

  var registry = {};
  var active = [];

  function copy(record) {
    var out = {};
    for (var k in record) out[k] = record[k];
    return out;
  }

  function enable(name) {
    for (var i = 0; i < active.length; i++) if (active[i] === name) return;
    active.push(name);
  }

  registry.adobe = function (record, ctx) {
    var cfg = config.adobe;
    var wanted = (record.linkType === 'exit' && cfg.trackExits) ||
      (record.linkType === 'download' && cfg.trackDownloads);
    if (!wanted) return;
    // Mark first: this runs in the capture phase, before Adobe's own click rules.
    if (cfg.exemptAttribute && ctx.control.setAttribute) {
      ctx.control.setAttribute(cfg.exemptAttribute, '');
    }
    var layer = (w[cfg.dataLayer] = w[cfg.dataLayer] || []);
    layer.push({
      event: record.linkType,
      userEvent: { label: record.text, link: record.href },
    });
  };

  registry.ga = function (record) {
    if (typeof w.gtag !== 'function') return;
    var url = toUrl(record.href);
    w.gtag('event', config.ga.eventName, {
      event_category: config.ga.category,
      event_label: record.text,
      event_url: url ? url.pathname : w.location.pathname,
    });
  };

  function dispatch(resolved, ev) {
    var ctx = { event: ev, control: resolved.control, gcdsElement: resolved.gcdsElement };
    for (var i = 0; i < active.length; i++) {
      try {
        // Each adapter gets its own copy, so one cannot change what the next one sees.
        registry[active[i]](copy(resolved.record), ctx);
      } catch (e) {}
    }
  }

  for (var a = 0; a < config.adapters.length; a++) {
    if (registry[config.adapters[a]]) enable(config.adapters[a]);
  }

  // ---------------------------------------------------------------- listeners

  // Capture phase on window: runs before the page's and Adobe's own click handlers.
  w.addEventListener('click', function (ev) {
    if (ev.button !== 0) return;
    var resolved;
    try {
      resolved = resolveClick(ev);
    } catch (e) {}
    if (!resolved) return;
    w.gcdsLastClick = copy(resolved.record);
    dispatch(resolved, ev);
  }, true);

  function gcdsClickInfo(evt) {
    var ev = (evt && evt.nativeEvent) || evt; // Adobe Tags event or DOM event
    // No gcdsClick passed (e.g. _satellite.getVar outside the rule): the last click.
    if (!ev || ev.type !== 'gcdsClick') return copy(w.gcdsLastClick || {});
    if (ev.__gcdsClick) return copy(ev.__gcdsClick);
    var info = {};
    try {
      var resolved = resolveGcdsClick(ev, evt && evt.target);
      if (resolved) info = resolved.record;
      ev.__gcdsClick = info;
      w.gcdsLastClick = info;
    } catch (e) {}
    return copy(info);
  }

  // Record every gcdsClick while it is still dispatching, so gcdsClickInfo knows the exact
  // element even when Adobe Tags runs the rule's actions later.
  w.addEventListener('gcdsClick', gcdsClickInfo, true);

  // ---------------------------------------------------------------- API

  w.gcdsClickInfo = gcdsClickInfo;
  w.gcdsAnalytics = {
    version: VERSION,
    config: config,
    resolve: function (ev) {
      var r = ev && ev.type === 'gcdsClick' ? resolveGcdsClick(ev) : resolveClick(ev);
      return r ? copy(r.record) : null;
    },
    use: function (name, fn) {
      if (typeof fn !== 'function') return;
      registry[name] = fn;
      enable(name);
    },
  };
})(window, document);
