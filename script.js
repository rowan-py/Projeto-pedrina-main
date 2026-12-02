'use strict';

const money = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
const coverURL = (id, type = 'header') => `https://cdn.akamai.steamstatic.com/steam/apps/${id}/${type}.jpg`;

const games = [
  { id: 'cyberpunk', title: 'Cyberpunk 2077', genre: 'RPG', price: 89.99, oldPrice: 199.90, discount: 55, rating: 94, isNew: false, appId: 1091500, desc: 'Entre na pele de V em Night City em busca do segredo da imortalidade.' },
  { id: 'elden-ring', title: 'Elden Ring', genre: 'RPG', price: 174.90, oldPrice: null, discount: 0, rating: 96, isNew: false, appId: 1245620, desc: 'Explore um vasto mundo de fantasia sombria e enfrente criaturas lendárias.' },
  { id: 'hades-ii', title: 'Hades II', genre: 'Indie', price: 74.99, oldPrice: null, discount: 0, rating: 95, isNew: true, appId: 1145350, desc: 'Lute além do Submundo como a Princesa imortal dos mortos.' },
  { id: 'ark-asa', title: 'ARK: Survival Ascended', genre: 'Sobrevivência', price: 55.00, oldPrice: 220.00, discount: 75, rating: 60, isNew: true, appId: 2399830, desc: 'Sobreviva com dinossauros em uma versão reconstruída na Unreal Engine 5.' },
  { id: 'rdr2', title: 'Red Dead Redemption 2', genre: 'Ação', price: 69.90, oldPrice: 299.90, discount: 77, rating: 93, isNew: false, appId: 1174180, desc: 'Uma épica história de honra e lealdade no fim da era dos fora da lei.' },
  { id: 'stardew', title: 'Stardew Valley', genre: 'Indie', price: 14.99, oldPrice: 24.99, discount: 40, rating: 98, isNew: false, appId: 413150, desc: 'Transforme uma velha fazenda no seu lar. Plante, pesque e explore.' },
  { id: 'baldurs-gate', title: "Baldur's Gate 3", genre: 'RPG', price: 199.99, oldPrice: null, discount: 0, rating: 97, isNew: false, appId: 1086940, desc: 'Escreva uma história de amizade, traição e sobrevivência nos Reinos Esquecidos.' },
  { id: 'dead-cells', title: 'Dead Cells', genre: 'Ação', price: 18.49, oldPrice: 47.99, discount: 61, rating: 96, isNew: false, appId: 588650, desc: 'Roguelite de ação frenético com combate preciso e caminhos dinâmicos.' }
];

const state = {
  filter: 'all',
  genre: '',
  search: '',
  sort: 'default',
  favOnly: false,
  heroIdx: 0,
  favs: JSON.parse(localStorage.getItem('vault_favs') || '[]'),
  cart: JSON.parse(localStorage.getItem('vault_cart') || '[]'),
  user: JSON.parse(localStorage.getItem('vault_user') || 'null')
};

const $ = (sel) => document.querySelector(sel);
const save = () => {
  localStorage.setItem('vault_favs', JSON.stringify(state.favs));
  localStorage.setItem('vault_cart', JSON.stringify(state.cart));
  localStorage.setItem('vault_user', JSON.stringify(state.user));
};

function notify(msg) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  $('#toastBox').append(el);
  setTimeout(() => el.remove(), 2500);
}

function createCard(g) {
  const isFav = state.favs.includes(g.id);
  return `
    <article class="card">
      <div class="card-cover" data-detail="${g.id}">
        <img src="${coverURL(g.appId)}" alt="${g.title}" loading="lazy">
        ${g.discount ? `<span class="badge">-${g.discount}% OFF</span>` : g.isNew ? `<span class="badge">NOVO</span>` : ''}
        <button class="fav-btn ${isFav ? 'active' : ''}" data-fav="${g.id}">${isFav ? '♥' : '♡'}</button>
      </div>
      <div class="card-body">
        <span class="card-cat">${g.genre}</span>
        <button class="card-title" data-detail="${g.id}">${g.title}</button>
        <div class="card-meta">★★★★★ ${g.rating}%</div>
        <div class="card-bottom">
          <div>
            ${g.oldPrice ? `<span class="old-price">${money.format(g.oldPrice)}</span>` : ''}
            <span class="price">${money.format(g.price)}</span>
          </div>
          <button class="add-btn" data-add="${g.id}" title="Adicionar">+</button>
        </div>
      </div>
    </article>`;
}

function renderCatalog() {
  let list = games.filter(g => {
    if (state.favOnly && !state.favs.includes(g.id)) return false;
    if (state.filter === 'deals' && !g.discount) return false;
    if (state.filter === 'new' && !g.isNew) return false;
    if (state.genre && g.genre !== state.genre) return false;
    if (state.search && !`${g.title} ${g.genre}`.toLowerCase().includes(state.search.toLowerCase())) return false;
    return true;
  });

  if (state.sort === 'price-asc') list.sort((a, b) => a.price - b.price);
  if (state.sort === 'price-desc') list.sort((a, b) => b.price - a.price);
  if (state.sort === 'rating') list.sort((a, b) => b.rating - a.rating);

  $('#catalogGrid').innerHTML = list.map(createCard).join('');
  $('#emptyMsg').hidden = list.length > 0;
  $('#favCount').textContent = state.favs.length;
  $('#favFilterBtn').classList.toggle('active', state.favOnly);
}

function renderHero() {
  const featured = games.slice(0, 3);
  const g = featured[state.heroIdx];
  $('#hero').style.backgroundImage = `url(${coverURL(g.appId, 'library_hero')})`;
  $('#heroTitle').textContent = g.title;
  $('#heroDesc').textContent = g.desc;
  $('#heroActionBtn').dataset.detail = g.id;
}

function renderCart() {
  const totalQty = state.cart.reduce((sum, item) => sum + item.qty, 0);
  const totalVal = state.cart.reduce((sum, item) => sum + games.find(g => g.id === item.id).price * item.qty, 0);

  $('#cartCount').textContent = totalQty;
  $('#cartTotal').textContent = money.format(totalVal);
  $('#cartList').innerHTML = state.cart.length
    ? state.cart.map(item => {
        const g = games.find(x => x.id === item.id);
        return `<div class="cart-item">
          <div><strong>${g.title}</strong><small>Qtd: ${item.qty} · ${money.format(g.price * item.qty)}</small></div>
          <button data-remove="${g.id}">Remover</button>
        </div>`;
      }).join('')
    : '<p style="color:var(--muted)">Seu carrinho está vazio.</p>';
}

function openModal(html) {
  $('#modalContent').innerHTML = html;
  $('#appModal').showModal();
}

function showDetails(id) {
  const g = games.find(x => x.id === id);
  if (!g) return;
  openModal(`
    <span class="kicker">${g.genre} · ${g.rating}% APROVAÇÃO</span>
    <h2>${g.title}</h2>
    <img src="${coverURL(g.appId)}" alt="${g.title}">
    <p style="color:var(--muted);font-size:13px;margin-bottom:16px">${g.desc}</p>
    <div style="display:flex;justify-content:space-between;align-items:center">
      <strong class="price">${money.format(g.price)}</strong>
      <button class="btn btn-primary" data-add="${g.id}" onclick="document.querySelector('#appModal').close()">Adicionar ao Carrinho +</button>
    </div>`);
}

function toggleCart(open) {
  $('#cartDrawer').classList.toggle('open', open);
  $('#backdrop').hidden = !open;
}

document.addEventListener('click', e => {
  const btn = e.target.closest('button');
  if (!btn) return;

  if (btn.dataset.detail) showDetails(btn.dataset.detail);

  if (btn.dataset.fav) {
    const id = btn.dataset.fav;
    state.favs = state.favs.includes(id) ? state.favs.filter(x => x !== id) : [...state.favs, id];
    save(); renderCatalog(); notify('Favoritos atualizados');
  }

  if (btn.dataset.add) {
    const item = state.cart.find(x => x.id === btn.dataset.add);
    item ? item.qty++ : state.cart.push({ id: btn.dataset.add, qty: 1 });
    save(); renderCart(); notify('Jogo adicionado ao carrinho');
  }

  if (btn.dataset.remove) {
    state.cart = state.cart.filter(x => x.id !== btn.dataset.remove);
    save(); renderCart();
  }

  if (btn.dataset.filter) {
    state.filter = btn.dataset.filter; state.genre = ''; state.favOnly = false;
    document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t === btn));
    renderCatalog();
  }

  if (btn.dataset.genre) {
    state.genre = state.genre === btn.dataset.genre ? '' : btn.dataset.genre;
    state.filter = 'all'; state.favOnly = false;
    renderCatalog();
    $('#catalogo').scrollIntoView();
  }
});

$('#searchInput').addEventListener('input', e => { state.search = e.target.value; renderCatalog(); });
$('#sortSelect').addEventListener('change', e => { state.sort = e.target.value; renderCatalog(); });
$('#favFilterBtn').addEventListener('click', () => { state.favOnly = !state.favOnly; renderCatalog(); });
$('#heroNextBtn').addEventListener('click', () => { state.heroIdx = (state.heroIdx + 1) % 3; renderHero(); });
$('#cartOpenBtn').addEventListener('click', () => toggleCart(true));
$('#cartCloseBtn').addEventListener('click', () => toggleCart(false));
$('#backdrop').addEventListener('click', () => toggleCart(false));
$('#modalCloseBtn').addEventListener('click', () => $('#appModal').close());

$('#loginBtn').addEventListener('click', () => {
  if (state.user) { state.user = null; save(); $('#loginBtn').textContent = 'Entrar'; return notify('Você saiu da conta'); }
  openModal(`<h2>Entrar na VAULT<span>.</span></h2>
    <form id="loginForm">
      <input name="nick" placeholder="Seu nickname" required>
      <input type="password" placeholder="Senha" required>
      <button class="btn btn-primary full" type="submit">Acessar</button>
    </form>`);
  $('#loginForm').onsubmit = e => {
    e.preventDefault();
    state.user = e.target.nick.value; save();
    $('#loginBtn').textContent = state.user;
    $('#appModal').close(); notify(`Bem-vindo, ${state.user}!`);
  };
});

$('#checkoutBtn').addEventListener('click', () => {
  if (!state.cart.length) return;
  state.cart = []; save(); renderCart(); toggleCart(false);
  openModal(`<h2>Compra simulada! ✓</h2><p style="color:var(--muted);margin-top:8px">Pedido demonstrativo concluído com sucesso.</p>`);
});

$('#dealsGrid').innerHTML = games.filter(g => g.discount >= 55).map(createCard).join('');
if (state.user) $('#loginBtn').textContent = state.user;
renderHero(); renderCatalog(); renderCart();

let sec = 31336;
setInterval(() => {
  sec = sec > 0 ? sec - 1 : 31336;
  const h = String(Math.floor(sec / 3600)).padStart(2, '0');
  const m = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  $('#countdown').textContent = `${h}:${m}:${s}`;
}, 1000);