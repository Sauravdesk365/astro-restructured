// Multi-step scenes: channel showcase (desktop 12550:15727, mobile 12582:32069), Microsoft
// touchpoints (12517:9301) and the plug (12518:9623).
import { $, $$, animate, INOUT, OUT, reduced, whileVisible, type Track } from './animation-engine';

function player(root: HTMLElement, count: number, build: (i: number) => Animation[], select: (i: number) => void) {
  let anims: Animation[] = [], visible = false, i = 0;
  const sync = () => { for (const a of anims) if (a.playState !== 'finished') visible ? a.play() : a.pause(); };
  const go = (n: number) => {
    i = (n + count) % count;
    anims.forEach((a) => { a.onfinish = null; a.cancel(); });
    select(i);
    anims = build(i);
    if (reduced.matches) { anims.forEach((a) => a.finish()); return; }
    anims[anims.length - 1].onfinish = () => go(i + 1); // the last animation is the scene clock
    sync();
  };
  go(0);
  whileVisible(root, (v) => { visible = v; sync(); }, 0.2);
  return go;
}

function channels() {
  const root = $('[data-channels]');
  if (!root) return;
  const items = $$('[data-channel]', root), scenes = $$('[data-channel-scene]', root), buttons = $$('[data-channel-btn]', root);
  const TOTAL = 7000;
  const go = player(root, items.length, (i) => [
    ...animate(scenes[i], TOTAL, [
      ['.channel-showcase__window', [[0, { opacity: 0, transform: 'translateY(28px)', easing: OUT }], [550, { opacity: 1, transform: 'none' }]]],
      ['.channel-showcase__card', [[950, { opacity: 0, transform: 'translateY(30px)', easing: OUT }], [1400, { opacity: 1, transform: 'none' }]]],
    ]),
    ...animate(items[i], TOTAL, [['.channel-showcase__progress i', [[1400, { transform: 'scaleY(0)', easing: 'linear' }], [6600, { transform: 'scaleY(1)' }]]]]),
  ], (i) => {
    items.forEach((it, k) => it.classList.toggle('is-active', k === i));
    scenes.forEach((s, k) => s.classList.toggle('is-active', k === i));
    buttons.forEach((b, k) => b.setAttribute('aria-expanded', String(k === i)));
  });
  buttons.forEach((b, k) => b.addEventListener('click', () => go(k)));
}

// Mobile inbox: tickets by channel, newest first. The row of the active channel arrives on top.
function mchannels() {
  const root = $('[data-mobile-channels]');
  if (!root) return;
  const names = ['Microsoft Teams', 'Email', 'Support Portal', 'Web Widget', 'Web Form'];
  const msgs = $$('[data-mobile-channel-message]', root), tabs = $$('[data-mobile-channel-tab]', root), descs = $$('[data-mobile-channel-description]', root);
  const rows = names.map((n) => $(`[data-layer="Row / ${n}"]`, root)!);
  rows.forEach((r) => (r.style.top = '0'));
  const TOTAL = 6450, SEND = 1800, LAND = 2500;
  const go = player(root, names.length, (i) => {
    const y = (slot: number) => `translateY(${54 * slot}px)`;
    const list: Animation[] = [];
    // before landing: previous channel first; the active channel's row waits above the list
    names.forEach((_, k) => {
      const age = (i - k + names.length) % names.length; // 0 = active, 1 = previous channel …
      const track: Track[] = age === 0
        ? [['*', [[LAND, { transform: y(-1), opacity: 0, backgroundColor: '#eef1ff', easing: OUT }], [LAND + 500, { transform: y(0), opacity: 1, backgroundColor: '#eef1ff' }]]]]
        : [['*', [[LAND, { transform: y(age - 1), opacity: 1, backgroundColor: '#fff', easing: OUT }], [LAND + 500, { transform: y(age), opacity: age > 3 ? 0 : 1, backgroundColor: '#fff' }]]]];
      list.push(...animate({ querySelectorAll: () => [rows[k]] } as unknown as ParentNode, TOTAL, track));
    });
    list.push(...animate(root, TOTAL, [['[data-layer="Badge"]', [[LAND, { opacity: 0, transform: 'scale(0.3)', easing: OUT }], [LAND + 400, { opacity: 1, transform: 'none' }]]]]));
    list.push(...animate(msgs[i], TOTAL, [
      ['[data-layer^="Customer /"]', [[0, { opacity: 0, transform: 'translateY(14px)', easing: OUT }], [500, { opacity: 1, transform: 'none' }]]],
      ['.mobile-channels__send', [[0, { opacity: 0 }], [500, { opacity: 1 }], [SEND, { opacity: 1, transform: 'none' }], [SEND + 120, { opacity: 1, transform: 'scale(0.95)' }], [SEND + 260, { opacity: 0, transform: 'none' }]]],
      ['[data-layer="Bot reply"]', [[SEND, { opacity: 0, transform: 'translateY(10px)', easing: OUT }], [SEND + 450, { opacity: 1, transform: 'none' }]]],
    ]));
    list.push(...animate(tabs[i], TOTAL, [['.mobile-channels__track i', [[0, { transform: 'scaleX(0)', easing: 'linear' }], [5900, { transform: 'scaleX(1)' }]]]]));
    return list;
  }, (i) => {
    tabs.forEach((t, k) => { t.classList.toggle('is-active', k === i); t.setAttribute('aria-pressed', String(k === i)); });
    msgs.forEach((m, k) => m.classList.toggle('is-on', k === i));
    descs.forEach((d, k) => d.classList.toggle('is-on', k === i));
    const place = () => { const step = tabs[1].offsetLeft - tabs[0].offsetLeft; $$('.mobile-channels__pointer', root).forEach((p) => p.style.setProperty('--p', `${step * i}px`)); };
    place();
  });
  tabs.forEach((t, k) => t.addEventListener('click', () => go(k)));
}

function looping(root: HTMLElement | null, total: number, tracks: Track[], rest: number) {
  if (!root) return;
  const anims = animate(root, total, tracks, Infinity);
  const still = () => anims.forEach((a) => { a.pause(); a.currentTime = rest; });
  still();
  whileVisible(root, (v) => { if (reduced.matches) still(); else for (const a of anims) v ? a.play() : a.pause(); });
  if (!reduced.matches) for (const a of anims) a.currentTime = 0;
}

function touchpoints() {
  const apps: [string, number][] = [['Copilot', 262.2], ['Teams', 124.9], ['Entra ID', 1.9], ['Power Automate', -127.5], ['Intune', -270.1]];
  looping($('[data-touchpoints]'), 9200, apps.map(([n, dx], i): Track => {
    const t = 1200 + 1600 * i;
    return [`[data-layer="Pulse / ${n}"]`, [[t, { opacity: 0, transform: 'none', easing: INOUT }], [t + 200, { opacity: 1, transform: 'translateY(-14px)', easing: INOUT }], [t + 600, { opacity: 1, transform: 'translateY(-52.6px)', easing: 'linear' }], [t + 650, { opacity: 1, transform: 'translateY(-52.6px)', easing: INOUT }], [t + 1050, { opacity: 1, transform: `translate(${dx * 0.8}px, -52.6px)`, easing: 'linear' }], [t + 1250, { opacity: 0, transform: `translate(${dx}px, -52.6px)` }]]];
  }), 0);
}

function plug() {
  for (const root of $$('[data-plug]')) {
    const k = root.dataset.plug === 'm' ? 0.45 : 1, px = (n: number) => `${(n * k).toFixed(2)}px`;
    const cable = (n: string, x: number, y: number): Track => [`[data-layer="${n}"]`, [[1000, { transform: `translate(${px(x)}, ${px(y)})`, easing: 'cubic-bezier(0.5, 0, 0.2, 1.25)' }], [1700, { transform: 'none' }], [8100, { transform: 'none', easing: INOUT }], [8900, { transform: `translate(${px(x)}, ${px(y)})` }]]];
    const app = (names: string[], t: number): Track[] => names.map((n, j): Track => {
      const f = (j % 2 ? 1 : -1) * 5;
      return [`[data-layer="App / ${n}"]`, [[t, { opacity: 0.28, transform: `translateY(${px(14)})`, easing: OUT }], [t + 550, { opacity: 1, transform: 'none' }], [3900, { opacity: 1, transform: 'none', easing: 'ease-in-out' }], [5500, { opacity: 1, transform: `translateY(${px(f)})`, easing: 'ease-in-out' }], [7300, { opacity: 1, transform: `translateY(${px(-f)})`, easing: 'ease-in-out' }], [8100, { opacity: 1, transform: 'none', easing: INOUT }], [8900, { opacity: 0.28, transform: `translateY(${px(14)})` }]]];
    });
    looping(root, 8900, [
      cable('Black plug and cable', 30, -10), cable('Desk365 plug and cable', -14, 5),
      ['[data-layer="Spark"]', [[1500, { opacity: 0, transform: 'scale(0.5)', easing: OUT }], [1750, { opacity: 1, transform: 'none' }], [2300, { opacity: 0.55, transform: 'none' }], [8000, { opacity: 0.55, transform: 'none' }], [8400, { opacity: 0, transform: 'scale(0.6)' }]]],
      ...app(['Teams', 'Jira', 'Copilot'], 1850), ...app(['Power BI', 'Entra ID', 'Power Automate'], 2450), ...app(['Intune', 'Asana'], 3050),
    ], 3900);
  }
}

export function initScenes() { channels(); mchannels(); touchpoints(); plug(); }
