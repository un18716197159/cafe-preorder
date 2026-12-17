{
  const C = window.CAFE;
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money = n => `${n} ${C.currency}`;
  const pad = n => String(n).padStart(2, '0');
  const store = {
    get: (k, d) => { try { return JSON.parse(localStorage.getItem('kopp-' + k)) ?? d; } catch (e) { return d; } },
    set: (k, v) => { try { localStorage.setItem('kopp-' + k, JSON.stringify(v)); } catch (e) {} }
  };

  const ICONS = {
    cup: '<path d="M14 26h36l-4 26a6 6 0 0 1-6 5H24a6 6 0 0 1-6-5z" fill="#fff"/><path d="M50 31h4a7 7 0 0 1 0 14h-6" fill="none" stroke="currentColor" stroke-width="4"/><ellipse cx="32" cy="26" rx="18" ry="4" fill="currentColor"/>',
    glass: '<path d="M18 14h28l-4 42H22z" fill="#fff"/><path d="M20 30h24l-2 26H22z" fill="#c98b4e"/><path d="M18 14h28" stroke="currentColor" stroke-width="4"/>',
    bun: '<circle cx="32" cy="36" r="20" fill="#e0a458"/><path d="M32 36m-12 0a12 12 0 1 0 12-12 7 7 0 1 0 6 6" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round"/>',
    croissant: '<path d="M8 40c6-18 42-18 48 0-8 6-14-2-24-2S16 46 8 40z" fill="#e0a458" stroke="currentColor" stroke-width="3"/><path d="M24 28l4 12M40 28l-4 12" stroke="currentColor" stroke-width="3"/>',
    bowl: '<path d="M8 32h48a24 24 0 0 1-48 0z" fill="#fff"/><circle cx="22" cy="28" r="5" fill="#ff5a36"/><circle cx="34" cy="26" r="5" fill="#7a3cff"/><circle cx="44" cy="29" r="4" fill="#ff5a36"/>',
    toast: '<path d="M12 22a10 10 0 0 1 10-10h20a10 10 0 0 1 10 10v30H12z" fill="#e0a458"/><circle cx="32" cy="36" r="10" fill="#7fb24a"/><circle cx="32" cy="36" r="4" fill="#ffd23f"/>'
  };
  const icon = n => `<svg viewBox="0 0 64 64" aria-hidden="true">${ICONS[n] || ICONS.cup}</svg>`;

  let cat = C.categories[0].id;
  let cart = store.get('cart', []);
  let stamps = store.get('stamps', 0);
  let order = store.get('order', null);
  let pickup = 0;

  // Open/closed line in the header
  const now = new Date();
  $('open').textContent = C.hours;
  $('addr').textContent = C.address;
  $('hours').textContent = `${C.hours}. Pickup at the counter by the window.`;

  const drawStamps = () => {
    const have = stamps % C.stampsForFree;
    $('stamps').innerHTML = `<p><b>Loyalty card</b> ${have}/${C.stampsForFree} stamps. Every ${C.stampsForFree}th coffee is on us.</p>
      <div class="dots">${[...Array(C.stampsForFree)].map((_, i) => `<i class="${i < have ? 'on' : ''}"></i>`).join('')}</div>`;
  };

  const drawMenu = () => {
    $('tabs').innerHTML = C.categories.map(c => `<button type="button" role="tab" aria-selected="${c.id === cat}" class="${c.id === cat ? 'on' : ''}" data-cat="${c.id}">${esc(c.name)}</button>`).join('');
    $('items').innerHTML = C.items.filter(i => i.cat === cat).map(i => `
      <article class="item">
        <div class="pic">${icon(i.icon)}${i.hot ? '<span class="hot">Popular</span>' : ''}</div>
        <div class="meta"><h3>${esc(i.name)}</h3><p>${esc(i.text)}</p></div>
        <div class="buy"><b>${money(i.price)}</b><button type="button" class="add" data-pick="${i.id}" aria-label="Add ${esc(i.name)}">+</button></div>
      </article>`).join('');
  };

  const lineTotal = l => (C.items.find(i => i.id === l.id).price + (C.sizes[l.size] || 0) + l.extras.reduce((s, e) => s + C.extras.find(x => x.id === e).price, 0)) * l.qty;
  const total = () => cart.reduce((s, l) => s + lineTotal(l), 0);
  const save = () => { store.set('cart', cart); };

  const times = () => {
    const t = new Date(Date.now() + C.prepMinutes * 60000);
    t.setMinutes(Math.ceil(t.getMinutes() / 5) * 5, 0, 0);
    return [0, 15, 30, 45, 60].map(m => new Date(t.getTime() + m * 60000));
  };
  const clock = d => `${pad(d.getHours())}:${pad(d.getMinutes())}`;

  const drawCart = () => {
    const n = cart.reduce((s, l) => s + l.qty, 0);
    $('count').textContent = n;
    if (order) { drawOrder(); return; }
    if (!cart.length) {
      $('cart-body').innerHTML = '<div class="empty">' + icon('cup') + '<p>Your cart is empty. Tap + on anything you like.</p></div>';
      return;
    }
    const ts = times();
    $('cart-body').innerHTML = `
      <ul class="lines">${cart.map((l, k) => {
        const it = C.items.find(i => i.id === l.id);
        const opts = [it.drink && !it.noSize ? l.size : '', ...l.extras.map(e => C.extras.find(x => x.id === e).name)].filter(Boolean).join(', ');
        return `<li><div><b>${esc(it.name)}</b>${opts ? `<small>${esc(opts)}</small>` : ''}</div>
          <div class="qty"><button type="button" data-dec="${k}" aria-label="One less">−</button><span>${l.qty}</span><button type="button" data-inc="${k}" aria-label="One more">+</button></div>
          <em>${money(lineTotal(l))}</em></li>`;
      }).join('')}</ul>
      <p class="label">Pickup time</p>
      <div class="times">${ts.map((d, i) => `<button type="button" data-time="${i}" class="${i === pickup ? 'on' : ''}">${i ? clock(d) : 'ASAP ' + clock(d)}</button>`).join('')}</div>
      <form id="pay" novalidate>
        <label>Name on the cup<input id="o-name" autocomplete="given-name" required value="${esc(store.get('name', ''))}"></label>
        <p class="err" id="err" role="alert"></p>
        <div class="total"><span>Total, pay at pickup</span><b>${money(total())}</b></div>
        <button class="btn" type="submit">Place order</button>
      </form>`;
  };

  const STEPS = ['Received', 'Making it', 'Ready to collect'];
  const drawOrder = () => {
    const passed = (Date.now() - order.at) / 1000;
    const step = passed > 40 ? 2 : passed > 12 ? 1 : 0;
    $('cart-body').innerHTML = `
      <div class="ticket">
        <p class="label">Order</p><p class="no">#${order.no}</p>
        <p>For <b>${esc(order.name)}</b>, pickup <b>${esc(order.time)}</b></p>
        <ol class="track">${STEPS.map((s, i) => `<li class="${i <= step ? 'on' : ''}">${s}</li>`).join('')}</ol>
        <ul class="mini">${order.lines.map(l => `<li>${l.qty} × ${esc(l.name)}</li>`).join('')}</ul>
        <div class="total"><span>To pay</span><b>${money(order.total)}</b></div>
        ${order.free ? `<p class="free">You earned ${order.free} free coffee${order.free > 1 ? 's' : ''}! Show this at the counter.</p>` : ''}
        <button class="btn line" type="button" id="new">New order</button>
      </div>`;
    if (step < 2) setTimeout(() => order && drawCart(), 2000);
  };

  // Item dialog: size and extras
  const openItem = id => {
    const it = C.items.find(i => i.id === id);
    if (!it.drink) { addLine({ id, size: '', extras: [], qty: 1 }); return; }
    $('sheet-body').innerHTML = `
      <div class="pic big">${icon(it.icon)}</div>
      <h2 id="sheet-title">${esc(it.name)}</h2><p class="muted">${esc(it.text)}</p>
      ${it.noSize ? '' : `<p class="label">Size</p><div class="seg">${Object.entries(C.sizes).map(([k, v], i) => `<label><input type="radio" name="size" value="${k}" ${i === 1 ? 'checked' : ''}><span>${k}${v ? ` +${v}` : ''}</span></label>`).join('')}</div>`}
      <p class="label">Extras</p>
      <div class="extras">${C.extras.map(e => `<label><input type="checkbox" value="${e.id}"><span>${esc(e.name)}</span><em>+${money(e.price)}</em></label>`).join('')}</div>
      <button class="btn wide" type="button" id="sheet-add" data-id="${it.id}">Add to order</button>`;
    $('sheet').hidden = false;
    $('sheet-add').focus();
  };
  const closeSheet = () => { $('sheet').hidden = true; };
  const addLine = line => {
    const same = cart.find(l => l.id === line.id && l.size === line.size && l.extras.join() === line.extras.join());
    if (same) same.qty++; else cart.push(line);
    save(); drawCart();
    const b = $('cart-open'); b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump');
  };

  document.addEventListener('click', e => {
    const t = e.target.closest('button'); if (!t) { if (e.target === $('sheet')) closeSheet(); return; }
    const d = t.dataset;
    if (d.cat) { cat = d.cat; drawMenu(); }
    else if (d.pick) openItem(d.pick);
    else if (t.id === 'sheet-add') {
      const sz = document.querySelector('#sheet input[name=size]:checked');
      addLine({ id: d.id, size: sz ? sz.value : '', extras: [...document.querySelectorAll('#sheet .extras input:checked')].map(x => x.value), qty: 1 });
      closeSheet();
    }
    else if (t.id === 'sheet-close') closeSheet();
    else if (d.inc) { cart[d.inc].qty++; save(); drawCart(); }
    else if (d.dec) { const l = cart[d.dec]; if (--l.qty <= 0) cart.splice(d.dec, 1); save(); drawCart(); }
    else if (d.time) { pickup = +d.time; drawCart(); }
    else if (t.id === 'new') { order = null; store.set('order', null); drawCart(); }
    else if (t.id === 'cart-open') { $('cart').classList.add('open'); }
    else if (t.id === 'cart-close') { $('cart').classList.remove('open'); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeSheet(); $('cart').classList.remove('open'); } });

  document.addEventListener('submit', e => {
    if (e.target.id !== 'pay') return;
    e.preventDefault();
    const name = $('o-name').value.trim();
    if (!name) { $('err').textContent = 'Add a name so we know whose cup it is.'; return; }
    store.set('name', name);
    const coffees = cart.filter(l => C.items.find(i => i.id === l.id).cat === 'coffee').reduce((s, l) => s + l.qty, 0);
    const before = Math.floor(stamps / C.stampsForFree);
    stamps += coffees; store.set('stamps', stamps);
    order = {
      no: 100 + Math.floor(Math.random() * 900), name, at: Date.now(), time: clock(times()[pickup]), total: total(),
      lines: cart.map(l => ({ qty: l.qty, name: C.items.find(i => i.id === l.id).name })),
      free: Math.floor(stamps / C.stampsForFree) - before
    };
    store.set('order', order);
    cart = []; save();
    drawStamps(); drawCart();
  });

  drawStamps(); drawMenu(); drawCart();
}
