// Inline scripts of faqs.html. At build time each block is put back into the page at its
// <script>/* @script N */</script> placeholder and runs inline, exactly as written here.
// The blocks are separate scripts: they are not run together as one file.

// @script 1

(function () {
  /* ---- Settings ---------------------------------------------------------- */
  var MAX_RESULTS   = 8;    // how many results to list
  var HEADER_OFFSET = 120;  // px kept clear above the question (sticky header)
  /* ----------------------------------------------------------------------- */

  function init() {
    var input = document.getElementById('d365-faq-search-input');
    var list  = document.getElementById('d365-faq-search-results');
    if (!input || !list) return;
    var root = input.closest('.d365-faq-search');

    var index = [];
    var results = [];
    var active = -1;

    function norm(s) { return (s || '').replace(/\s+/g, ' ').trim(); }
    function esc(s) {
      return s.replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    }
    function escRe(s) { return s.replace(/[.*+?^$(){}|[\]\\]/g, '\\$&'); }

    /* Tabs: in-page links like #pricing whose target exists */
    function getTabs() {
      var map = {};
      document.querySelectorAll('a[href^="#"]').forEach(function (a) {
        var id = (a.getAttribute('href') || '').slice(1);
        if (!id || map[id] || root.contains(a)) return;
        var target = document.getElementById(id);
        if (target && !target.contains(a)) map[id] = { link: a, panel: target, label: norm(a.textContent) };
      });
      return map;
    }

    // outermost linked section wins (tab "Pricing" over sidebar "Plans and pricing")
    function panelFor(el, tabs) {
      var hit = null;
      for (var p = el.parentElement; p; p = p.parentElement) {
        if (p.id && tabs[p.id] && tabs[p.id].panel === p) hit = tabs[p.id];
      }
      return hit;
    }

    function isChrome(el) {
      return !!el.closest('header, footer, nav, script, style, noscript, .elementor-location-header, .elementor-location-footer, .elementor-popup-modal');
    }

    /* Find every FAQ question on the page (text ending in "?") */
    function buildIndex() {
      var tabs = getTabs();
      var hasTabs = Object.keys(tabs).length > 0;
      var candidates = document.body.querySelectorAll('h1,h2,h3,h4,h5,h6,p,span,div,a,button,summary,dt,strong,b,li,label');
      var found = [];

      candidates.forEach(function (el) {
        if (root.contains(el) || isChrome(el)) return;
        var t = norm(el.textContent);
        if (t.length < 8 || t.length > 260 || t.slice(-1) !== '?') return;
        // keep the innermost element holding the question text
        for (var i = 0; i < el.children.length; i++) {
          if (norm(el.children[i].textContent) === t) return;
        }
        var tab = panelFor(el, tabs);
        if (hasTabs && !tab) return;
        found.push({ el: el, q: t, tab: tab });
      });

      // de-duplicate by question text inside the same tab
      var seen = {};
      found = found.filter(function (r) {
        var k = (r.tab ? r.tab.panel.id : '') + '|' + r.q.toLowerCase();
        if (seen[k]) return false;
        seen[k] = true;
        return true;
      });

      var els = found.map(function (r) { return r.el; });
      function countIn(node) {
        var n = 0;
        for (var i = 0; i < els.length; i++) if (node.contains(els[i])) n++;
        return n;
      }

      found.forEach(function (r) {
        // the item = largest ancestor that holds only this one question
        var item = r.el;
        var stop = r.tab ? r.tab.panel : document.body;
        for (var p = r.el.parentElement; p && p !== stop; p = p.parentElement) {
          if (countIn(p) === 1) item = p; else break;
        }
        r.item = item;
        r.a = norm(item.textContent).replace(r.q, '').trim();

        // nearest sub-heading before the question, e.g. "Plans and pricing"
        var sub = '';
        var scope = r.tab ? r.tab.panel : document.body;
        scope.querySelectorAll('h3, h4').forEach(function (h) {
          if (h.compareDocumentPosition(r.el) & Node.DOCUMENT_POSITION_FOLLOWING && !h.contains(r.el)) {
            var ht = norm(h.textContent);
            if (ht && ht.slice(-1) !== '?') sub = ht;
          }
        });
        var parts = [];
        if (r.tab && r.tab.label) parts.push(r.tab.label);
        if (sub && sub !== (r.tab && r.tab.label)) parts.push(sub);
        r.meta = parts.join(' › ');
        r.ql = r.q.toLowerCase();
        r.al = r.a.toLowerCase();
      });

      index = found;
    }

    function search(query) {
      var q = norm(query).toLowerCase();
      if (q.length < 2) return [];
      var terms = q.split(' ').filter(Boolean);
      var out = [];
      index.forEach(function (r) {
        var score = 0;
        for (var i = 0; i < terms.length; i++) {
          var inQ = r.ql.indexOf(terms[i]) !== -1;
          var inA = r.al.indexOf(terms[i]) !== -1;
          if (!inQ && !inA) return;
          score += inQ ? 10 : 1;
        }
        if (r.ql.indexOf(q) !== -1) score += 100;
        out.push({ r: r, score: score });
      });
      out.sort(function (x, y) { return y.score - x.score; });
      return out.slice(0, MAX_RESULTS).map(function (x) { return x.r; });
    }

    function highlight(text, query) {
      var terms = norm(query).split(' ').filter(function (t) { return t.length > 1; });
      var html = esc(text);
      if (!terms.length) return html;
      var re = new RegExp('(' + terms.map(function (t) { return escRe(esc(t)); }).join('|') + ')', 'gi');
      return html.replace(re, '<mark>$1</mark>');
    }

    function setOpen(open) {
      list.hidden = !open;
      input.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (!open) { active = -1; input.removeAttribute('aria-activedescendant'); }
    }

    function render() {
      var query = input.value;
      if (norm(query).length < 2) { list.innerHTML = ''; setOpen(false); return; }
      results = search(query);
      active = -1;
      if (!results.length) {
        list.innerHTML = '<li class="d365-faq-search__empty" role="option" aria-disabled="true">No matching questions. Try a different word.</li>';
      } else {
        list.innerHTML = results.map(function (r, i) {
          return '<li class="d365-faq-search__item" role="option" id="d365-faq-opt-' + i + '" data-i="' + i + '">' +
            highlight(r.q, query) +
            (r.meta ? '<span class="d365-faq-search__meta">' + esc(r.meta) + '</span>' : '') +
            '</li>';
        }).join('');
      }
      setOpen(true);
    }

    function setActive(i) {
      var items = list.querySelectorAll('.d365-faq-search__item');
      if (!items.length) return;
      active = (i + items.length) % items.length;
      items.forEach(function (li, n) { li.classList.toggle('is-active', n === active); });
      input.setAttribute('aria-activedescendant', items[active].id);
      items[active].scrollIntoView({ block: 'nearest' });
    }

    function isAnswerVisible(r) {
      var nodes = r.item.querySelectorAll('*');
      for (var i = 0; i < nodes.length; i++) {
        var e = nodes[i];
        if (e.contains(r.el) || r.el.contains(e) || !norm(e.textContent)) continue;
        if (e.offsetHeight > 0 && getComputedStyle(e).visibility !== 'hidden') return true;
      }
      return false;
    }

    function expand(r) {
      var details = r.el.closest('details');
      if (details && r.item.contains(details)) { details.open = true; return; }
      var toggle = r.el.closest('[aria-expanded], summary, button, [role="button"], a') || r.el;
      if (!r.item.contains(toggle) && toggle !== r.el) toggle = r.el;
      var state = toggle.getAttribute('aria-expanded');
      if (state === 'true') return;
      if (state === 'false' || !isAnswerVisible(r)) toggle.click();
    }

    // clear the sticky header + sticky tabs bar so the question isn't hidden
    function stickyOffset(r) {
      var off = HEADER_OFFSET;
      for (var bar = r.tab && r.tab.link; bar && bar !== document.body; bar = bar.parentElement) {
        var cs = getComputedStyle(bar);
        if (cs.position === 'sticky' || cs.position === 'fixed') {
          return Math.max(off, (parseFloat(cs.top) || 0) + bar.offsetHeight + 16);
        }
      }
      return off;
    }

    function go(r) {
      setOpen(false);
      input.blur();
      if (r.tab && r.tab.panel.offsetHeight === 0) {
        var y = window.scrollY;
        r.tab.link.click();
        window.scrollTo(0, y); // stop the hash link from jumping
      }
      setTimeout(function () {
        expand(r);
        setTimeout(function () {
          var top = r.item.getBoundingClientRect().top + window.scrollY - stickyOffset(r);
          window.scrollTo({ top: Math.max(top, 0), behavior: 'smooth' });
          r.item.classList.remove('d365-faq-hit');
          void r.item.offsetWidth;
          r.item.classList.add('d365-faq-hit');
          setTimeout(function () { r.item.classList.remove('d365-faq-hit'); }, 2500);
        }, 120);
      }, 150);
    }

    input.addEventListener('focus', function () {
      buildIndex();
      if (norm(input.value).length >= 2) render();
    });
    input.addEventListener('input', function () {
      if (!index.length) buildIndex();
      render();
    });
    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') { e.preventDefault(); if (list.hidden) render(); setActive(active + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(active - 1); }
      else if (e.key === 'Enter') {
        e.preventDefault();
        if (results.length && !list.hidden) go(results[active >= 0 ? active : 0]);
      }
      else if (e.key === 'Escape') { setOpen(false); }
    });
    list.addEventListener('mousedown', function (e) {
      var li = e.target.closest('.d365-faq-search__item');
      if (!li) return;
      e.preventDefault();
      go(results[+li.getAttribute('data-i')]);
    });
    document.addEventListener('click', function (e) {
      if (!root.contains(e.target)) setOpen(false);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();


// @script 2

(function () {
  var root = document.getElementById('desk365-faq');
  if (!root) return;

  var TOC_DATA = [{"id": "what-is-desk365", "label": "What is Desk365", "subs": [{"id": "about-desk365", "title": "About Desk365"}, {"id": "what-it-does", "title": "What it does"}]}, {"id": "who-desk365-is-for", "label": "Who Desk365 is for", "subs": [{"id": "teams-and-use-cases", "title": "Teams and use cases"}, {"id": "size-and-organization-type", "title": "Size and organization type"}, {"id": "fit-and-limitations", "title": "Fit and limitations"}]}, {"id": "features", "label": "Features", "subs": [{"id": "channels-and-teams", "title": "Channels and Teams"}, {"id": "ai-agent-and-ai-copilot", "title": "AI Agent and AI Copilot"}, {"id": "routing-slas-and-workflows", "title": "Routing, SLAs and workflows"}, {"id": "it-asset-management", "title": "IT asset management"}, {"id": "mobile-and-languages", "title": "Mobile and languages"}]}, {"id": "ai-agent-credits", "label": "AI Agent credits", "subs": [{"id": "pricing-and-usage", "title": "Pricing and usage"}, {"id": "reporting-and-governance", "title": "Reporting and governance"}]}, {"id": "pricing-and-plans", "label": "Pricing and plans", "subs": [{"id": "pricing-basics", "title": "Pricing basics"}, {"id": "agents-and-end-users", "title": "Agents and end users"}, {"id": "plan-comparison", "title": "Plan comparison"}, {"id": "billing-and-switching", "title": "Billing and switching"}]}, {"id": "integrations-and-api", "label": "Integrations and API", "subs": [{"id": "microsoft-integrations", "title": "Microsoft integrations"}, {"id": "third-party-tools-and-api", "title": "Third-party tools and API"}, {"id": "data-migration", "title": "Data migration"}]}, {"id": "security-compliance-and-hosting", "label": "Security, compliance and hosting", "subs": [{"id": "compliance", "title": "Compliance"}, {"id": "hosting-and-encryption", "title": "Hosting and encryption"}, {"id": "access-and-audit-logs", "title": "Access and audit logs"}]}, {"id": "competitors-and-switching", "label": "Competitors and switching", "subs": [{"id": "pricing-at-a-glance", "title": "Pricing at a glance"}, {"id": "customer-support-tools", "title": "Customer support tools"}, {"id": "itsm-and-service-desks", "title": "ITSM and service desks"}, {"id": "microsoft-native-helpdesks", "title": "Microsoft-native helpdesks"}]}, {"id": "reviews-setup-limits-and-support", "label": "Reviews, setup, limits and support", "subs": [{"id": "reviews", "title": "Reviews"}, {"id": "setup-and-migration", "title": "Setup and migration"}, {"id": "customer-support", "title": "Customer support"}]}, {"id": "how-to-questions", "label": "How-to questions", "subs": [{"id": "setup-and-configuration", "title": "Setup and configuration"}, {"id": "request-intake-and-email", "title": "Request intake and email"}, {"id": "microsoft-teams", "title": "Microsoft Teams"}, {"id": "ai-and-automation", "title": "AI and automation"}, {"id": "reporting", "title": "Reporting"}, {"id": "platform", "title": "Platform"}, {"id": "industries", "title": "Industries"}, {"id": "pricing-identity-and-assets", "title": "Pricing, identity and assets"}, {"id": "getting-help", "title": "Getting help"}]}, {"id": "questions-by-role", "label": "Questions by role", "subs": [{"id": "it-specialists", "title": "IT specialists"}, {"id": "customer-service-leads", "title": "Customer service leads"}, {"id": "operations-directors", "title": "Operations directors"}, {"id": "business-admins", "title": "Business admins"}]}];

  var navEl = root.querySelector('.k7v2q-nav');
  var navLinks = Array.prototype.slice.call(root.querySelectorAll('.k7v2q-nav-link'));
  var sections = Array.prototype.slice.call(root.querySelectorAll('.k7v2q-section'));
  var tocEl = root.querySelector('#desk365-faq-toc');
  var tocHead = root.querySelector('#desk365-faq-toc-head');
  var tocHeading = root.querySelector('#desk365-faq-toc-heading');
  var tocBody = root.querySelector('#desk365-faq-toc-body');

  /*
   * IMPORTANT:
   * We do NOT calculate the destination from a guessed header/nav height.
   * We first move to the target, then measure the FAQ nav's ACTUAL visible
   * bottom edge in the viewport, and finally correct the scroll until the
   * target is exactly 30px below that edge.
   */
  var SCROLL_GAP = 30;
  var POSITION_TOLERANCE = 0.75;
  var MAX_CORRECTIONS = 8;

  function renderedNavHeight() {
    if (!navEl) return 58;
    var rect = navEl.getBoundingClientRect();
    return rect.height || navEl.offsetHeight || 58;
  }

  function syncNavHeight() {
    root.style.setProperty('--k7v2q-nav-rendered-h', renderedNavHeight() + 'px');
  }

  function referenceLine() {
    if (!navEl) return SCROLL_GAP;
    return navEl.getBoundingClientRect().bottom + SCROLL_GAP;
  }

  function correctTargetPosition(targetEl, attempt, done) {
    if (!targetEl) return;
    attempt = attempt || 0;

    window.requestAnimationFrame(function () {
      syncNavHeight();

      var desiredTop = referenceLine();
      var actualTop = targetEl.getBoundingClientRect().top;
      var delta = actualTop - desiredTop;

      if (Math.abs(delta) > POSITION_TOLERANCE) {
        /*
         * Positive delta  => target is too low, scroll down.
         * Negative delta  => target is hidden too high, scroll up.
         */
        window.scrollBy(0, delta);
      }

      if (attempt < MAX_CORRECTIONS) {
        correctTargetPosition(targetEl, attempt + 1, done);
      } else if (typeof done === 'function') {
        done();
      }
    });
  }

  function scrollToTarget(targetEl) {
    if (!targetEl) return;

    /*
     * First move the target into view. We deliberately use an instant first
     * move so WordPress/Elementor/native anchor offsets cannot leave the
     * heading under the sticky navigation. The correction loop below then
     * enforces the exact 30px final gap using live DOM measurements.
     */
    targetEl.scrollIntoView({ block: 'start', inline: 'nearest', behavior: 'auto' });
    correctTargetPosition(targetEl, 0, onScroll);
  }

  function findSectionData(sectionId) {
    for (var i = 0; i < TOC_DATA.length; i++) {
      if (TOC_DATA[i].id === sectionId) return TOC_DATA[i];
    }
    return null;
  }

  function buildTOC(sectionId, currentSubId) {
    if (!tocBody) return;
    var data = findSectionData(sectionId);

    if (tocHeading && data) tocHeading.textContent = data.label;
    tocBody.innerHTML = '';

    if (!data || !data.subs || !data.subs.length) {
      var empty = document.createElement('div');
      empty.className = 'desk365-faq-toc-empty';
      empty.textContent = 'No subsections on this page.';
      tocBody.appendChild(empty);
      return;
    }

    var ul = document.createElement('ul');
    data.subs.forEach(function (sub) {
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = '#' + sub.id;
      a.className = 'desk365-faq-toc-link';
      a.setAttribute('data-target', sub.id);
      a.textContent = sub.title;
      if (sub.id === currentSubId) a.classList.add('is-current');
      li.appendChild(a);
      ul.appendChild(li);
    });
    tocBody.appendChild(ul);
  }

  function setActiveNav(sectionId) {
    navLinks.forEach(function (link) {
      link.classList.toggle('is-active', link.getAttribute('data-target') === sectionId);
    });
  }

  var lastSection = null;
  var lastSub = null;

  function onScroll() {
    if (!sections.length) return;

    syncNavHeight();
    var line = referenceLine();

    var currentSection = sections[sections.length - 1].id;
    for (var i = 0; i < sections.length; i++) {
      var rect = sections[i].getBoundingClientRect();
      if (rect.bottom > line + 1) {
        currentSection = sections[i].id;
        break;
      }
    }

    var currentSub = null;
    var sectionEl = document.getElementById(currentSection);
    if (sectionEl) {
      var subs = sectionEl.querySelectorAll('.k7v2q-subsection');
      for (var j = 0; j < subs.length; j++) {
        var r2 = subs[j].getBoundingClientRect();
        if (r2.top <= line + 1) currentSub = subs[j].id;
      }
      if (!currentSub && subs.length) currentSub = subs[0].id;
    }

    if (currentSection !== lastSection || currentSub !== lastSub) {
      lastSection = currentSection;
      lastSub = currentSub;
      setActiveNav(currentSection);
      buildTOC(currentSection, currentSub);
    }
  }

  var ticking = false;
  function requestTick() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(function () {
      onScroll();
      ticking = false;
    });
  }

  window.addEventListener('scroll', requestTick, { passive: true });
  window.addEventListener('resize', function () {
    syncNavHeight();
    requestTick();
  });

  /* Keep the TOC sticky offset correct if the category nav wraps/un-wraps. */
  if (window.ResizeObserver && navEl) {
    var navResizeObserver = new ResizeObserver(function () {
      syncNavHeight();
      requestTick();
    });
    navResizeObserver.observe(navEl);
  }

  /*
   * CAPTURE-PHASE anchor handler.
   * WordPress/Elementor themes commonly install document-level hash scrolling.
   * This handler runs for our FAQ links and stops those global handlers from
   * applying a second, conflicting scroll after our exact positioning.
   */
  root.addEventListener('click', function (e) {
    var link = e.target.closest
      ? e.target.closest('.k7v2q-nav-link, .desk365-faq-toc-link')
      : null;

    if (!link || !root.contains(link)) return;

    var targetId = link.getAttribute('data-target');
    var targetEl = targetId ? document.getElementById(targetId) : null;
    if (!targetEl) return;

    e.preventDefault();
    e.stopPropagation();
    if (e.stopImmediatePropagation) e.stopImmediatePropagation();

    scrollToTarget(targetEl);

    if (window.history && window.history.replaceState) {
      window.history.replaceState(null, '', '#' + targetId);
    }
  }, true);

  /* FAQ accordion + TOC collapse behavior. */
  root.addEventListener('click', function (e) {
    var qBtn = e.target.closest ? e.target.closest('.k7v2q-faq-q') : null;
    if (qBtn) {
      var item = qBtn.closest('.k7v2q-faq-item');
      var accordion = qBtn.closest('.k7v2q-accordion');
      if (!item) return;
      var wasOpen = item.classList.contains('is-open');

      if (accordion) {
        var openItems = accordion.querySelectorAll('.k7v2q-faq-item.is-open');
        openItems.forEach(function (openItem) {
          openItem.classList.remove('is-open');
          var b = openItem.querySelector('.k7v2q-faq-q');
          if (b) b.setAttribute('aria-expanded', 'false');
        });
      }

      if (!wasOpen) {
        item.classList.add('is-open');
        qBtn.setAttribute('aria-expanded', 'true');
      }
      return;
    }

    if (tocHead && (e.target === tocHead || tocHead.contains(e.target))) {
      tocEl.classList.toggle('is-collapsed');
      tocHead.setAttribute(
        'aria-expanded',
        tocEl.classList.contains('is-collapsed') ? 'false' : 'true'
      );
    }
  });

  root.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ' && e.key !== 'Spacebar') return;
    var el = e.target.closest ? e.target.closest('[role="button"]') : null;
    if (!el || !root.contains(el)) return;
    e.preventDefault();
    el.click();
  });

  function correctCurrentHash() {
    if (!window.location.hash) return;
    var targetId;
    try {
      targetId = decodeURIComponent(window.location.hash.slice(1));
    } catch (err) {
      targetId = window.location.hash.slice(1);
    }

    var targetEl = targetId ? document.getElementById(targetId) : null;
    if (targetEl && root.contains(targetEl)) scrollToTarget(targetEl);
  }

  window.addEventListener('hashchange', correctCurrentHash);

  syncNavHeight();
  onScroll();

  /* Correct direct #links after initial layout and again after full page load. */
  if (window.location.hash) {
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(correctCurrentHash);
    });
  }

  window.addEventListener('load', function () {
    syncNavHeight();
    if (window.location.hash) correctCurrentHash();
  });
})();

