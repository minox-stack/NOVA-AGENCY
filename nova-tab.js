/* The "Nova AI" tab: clients talk to the agency's AI without leaving the portfolio.
   Nova runs on its own server, because its key must never be on this public website. */
(() => {
  /* The address of the published Nova (Cloudflare Workers).
     Empty it to hide the tab on the live website. */
  const PUBLISHED = 'https://nova-agency-ai.novaspace.workers.dev';
  const local = ['localhost', '127.0.0.1'].includes(location.hostname);
  const NOVA = local && !location.search.includes('live') ? 'http://localhost:5700' : PUBLISHED; // ?live tries the published one from this computer
  if (!NOVA) return;

  const ar = document.documentElement.lang === 'ar', root = document.documentElement, header = document.querySelector('.nav'), main = document.getElementById('main');
  const T = ar
    ? { nav: 'أقسام الموقع', home: 'أعمالي', nova: 'نوفا AI', title: 'نوفا، المستشار الذكي لـ NOVA Agency', wait: 'نوفا في الطريق إليك', fail: 'لم نتمكن من الوصول إلى نوفا الآن.', again: 'إعادة المحاولة', wa: 'واتساب' }
    : { nav: 'Site sections', home: 'Portfolio', nova: 'Nova AI', title: 'Nova, the AI consultant of NOVA Agency', wait: 'Nova is on the way', fail: 'Nova cannot be reached right now.', again: 'Try again', wa: 'WhatsApp' };
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

  const tabs = el('nav', 'nova-tabs'); tabs.setAttribute('aria-label', T.nav);
  const home = el('button', '', T.home), nova = el('button', 'to-nova'), face = el('img'); home.type = nova.type = 'button';
  face.src = 'assets/nova-ai.webp'; face.alt = ''; face.width = face.height = 30; nova.append(face, el('span', '', T.nova)); tabs.append(el('i', 'thumb'), home, nova); header.append(tabs);

  const panel = el('section', 'nova-panel'); panel.id = 'nova'; panel.hidden = true; panel.setAttribute('aria-label', T.title); document.body.append(panel);
  let frame, timer, open = false, y = 0, fresh = false;

  function load() {
    fresh = false; panel.replaceChildren(); const wait = el('div', 'nova-wait'), f = el('img'); f.src = 'assets/nova-ai.webp'; f.alt = ''; wait.append(f, el('p', '', T.wait)); wait.setAttribute('role', 'status');
    frame = el('iframe'); frame.title = T.title; frame.allow = 'microphone; autoplay; clipboard-write'; frame.src = NOVA + '/?embed=tab'; panel.append(wait, frame);
    clearTimeout(timer); timer = setTimeout(() => {
      if (fresh) return; const row = el('div', 'nova-row'), again = el('button', 'btn', T.again), wa = el('button', 'btn btn-outline', T.wa); again.type = wa.type = 'button';
      again.onclick = load; wa.onclick = () => document.querySelector('.wa-fab')?.click(); row.append(again, wa); wait.classList.add('failed'); wait.replaceChildren(el('p', '', T.fail), row);
    }, 15000);
  }
  function show(on) {
    if (on === open) return; open = on;
    if (on) { y = scrollY; if (!frame) load(); window.novaLenis?.stop(); }
    panel.hidden = !on; root.classList.toggle('nova-open', on); main.inert = on;
    for (const [b, k] of [[home, !on], [nova, on]]) k ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current');
    if (!on) { window.novaLenis?.start(); window.novaLenis ? window.novaLenis.scrollTo(y, { immediate: true, force: true }) : scrollTo(0, y); frame?.contentWindow.postMessage('nova:leave', NOVA); }
  }
  /* the address changes too, so novadz.space/#nova can be shared and the back button returns to the portfolio */
  const here = () => location.hash === '#nova';
  nova.onclick = () => { if (!here()) history.pushState({ nova: 1 }, '', '#nova'); show(true); };
  home.onclick = () => { if (!open) return scrollTo({ top: 0, behavior: 'smooth' }); if (history.state?.nova) history.back(); else { history.replaceState(null, '', location.pathname); show(false); } };
  addEventListener('popstate', () => show(here()));
  /* a link of the header leads back into the portfolio */
  document.addEventListener('click', (e) => { const a = open && e.target.closest?.('a[href^="#"]'); if (a) { history.replaceState(null, '', location.pathname); show(false); } }, true);
  addEventListener('message', (e) => { if (e.origin !== NOVA || e.source !== frame?.contentWindow || e.data !== 'nova:ready') return; fresh = true; clearTimeout(timer); panel.querySelector('.nova-wait')?.remove(); panel.classList.add('ready'); });

  home.setAttribute('aria-current', 'page');
  /* on phones the tabs leave the header and become a bar at the bottom */
  const small = matchMedia('(max-width: 960px)'), settle = () => (small.matches ? document.body : header).append(tabs); small.addEventListener('change', settle); settle();
  if (here()) show(true);
})();
