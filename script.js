 AOS.init({ duration: 1000, once: true });

  function lazyLoadFade() {
    document.querySelectorAll('img[loading="lazy"]').forEach(img => {
      if (img.complete) img.classList.add('loaded');
      else img.addEventListener('load', () => img.classList.add('loaded'));
    });
  }
  lazyLoadFade();

  const backBtn = document.getElementById('backToTop');
  window.addEventListener('scroll', () => {
    backBtn.classList.toggle('show', window.scrollY > 400);
  });
  backBtn.addEventListener('click', () => window.scrollTo({top: 0, behavior: 'smooth'}));

  // ---------- ACCURATE DISHES WITH CORRECT IMAGES (no category badges) ----------
  const dishes = [
    // Each dish now has a specific, accurate image from Pexels (or relevant source)
    { id: 6, name: "Butter Chicken", desc: "Tandoori chicken in creamy tomato gravy.", price: 18, img: "https://images.pexels.com/photos/674574/pexels-photo-674574.jpeg?auto=compress&cs=tinysrgb&w=300" },
    { id: 7, name: "Tacos al Pastor", desc: "Marinated pork, pineapple, cilantro, onion.", price: 12, img: "https://images.pexels.com/photos/958545/pexels-photo-958545.jpeg?auto=compress&cs=tinysrgb&w=300" },
    { id: 8, name: "Kung Pao Chicken", desc: "Stir-fried chicken, peanuts, vegetables, chili.", price: 16, img: "https://images.pexels.com/photos/233305/pexels-photo-233305.jpeg?auto=compress&cs=tinysrgb&w=300" },
    { id: 9, name: "Lasagna", desc: "Layered pasta with beef ragù, béchamel, parmesan.", price: 20, img: "https://images.pexels.com/photos/70497/pexels-photo-70497.jpeg?auto=compress&cs=tinysrgb&w=300" },
    { id: 10, name: "Ramen Tonkotsu", desc: "Pork bone broth, chashu, soft egg, nori.", price: 17, img: "https://images.pexels.com/photos/2097090/pexels-photo-2097090.jpeg?auto=compress&cs=tinysrgb&w=300" },
    { id: 11, name: "Falafel Plate", desc: "Fried chickpea balls, tahini, pickles, salad.", price: 13, img: "https://images.pexels.com/photos/1437267/pexels-photo-1437267.jpeg?auto=compress&cs=tinysrgb&w=300" },
    { id: 13, name: "BBQ Ribs", desc: "Slow-cooked pork ribs, smoky BBQ glaze.", price: 24, img: "https://images.pexels.com/photos/1251208/pexels-photo-1251208.jpeg?auto=compress&cs=tinysrgb&w=300" },
    { id: 14, name: "Guacamole & Chips", desc: "Fresh avocado, lime, jalapeño, tortilla chips.", price: 8, img: "https://images.pexels.com/photos/1279330/pexels-photo-1279330.jpeg?auto=compress&cs=tinysrgb&w=300" },
   
  ];

  // Cart state
  let cart = []; 

  function updateCartUI() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cartCountBadge').innerText = count;
    const cartContainer = document.getElementById('cartItemsList');
    if (!cartContainer) return;
    if (cart.length === 0) {
      cartContainer.innerHTML = '<div class="text-center text-muted">Your cart is empty</div>';
      document.getElementById('cartTotalPrice').innerText = '$0';
      return;
    }
    let html = '';
    let total = 0;
    cart.forEach(item => {
      const itemTotal = item.price * item.quantity;
      total += itemTotal;
      html += `
        <div class="cart-item d-flex gap-3 align-items-center">
          <img src="${item.img}" class="cart-item-img" alt="${item.name}">
          <div class="flex-grow-1">
            <h6 class="mb-0">${item.name}</h6>
            <small>$${item.price} each</small>
          </div>
          <div class="d-flex align-items-center gap-2">
            <button class="cart-qty-btn" data-id="${item.id}" data-delta="-1">-</button>
            <span>${item.quantity}</span>
            <button class="cart-qty-btn" data-id="${item.id}" data-delta="1">+</button>
          </div>
          <button class="btn btn-sm text-danger" data-id="${item.id}" data-remove="true"><i class="fas fa-trash"></i></button>
        </div>
      `;
    });
    cartContainer.innerHTML = html;
    document.getElementById('cartTotalPrice').innerText = `$${total}`;
    document.querySelectorAll('.cart-qty-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = parseInt(btn.dataset.id);
        const delta = parseInt(btn.dataset.delta);
        const existing = cart.find(i => i.id === id);
        if (existing) {
          existing.quantity += delta;
          if (existing.quantity <= 0) cart = cart.filter(i => i.id !== id);
          updateCartUI();
          saveCartToLocal();
        }
      });
    });
    document.querySelectorAll('[data-remove="true"]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = parseInt(btn.dataset.id);
        cart = cart.filter(i => i.id !== id);
        updateCartUI();
        saveCartToLocal();
      });
    });
  }

  function addToCart(dish) {
    const existing = cart.find(i => i.id === dish.id);
    if (existing) existing.quantity++;
    else cart.push({ id: dish.id, name: dish.name, price: dish.price, quantity: 1, img: dish.img });
    updateCartUI();
    saveCartToLocal();
  }

  function saveCartToLocal() {
    localStorage.setItem('globalBitesCart', JSON.stringify(cart));
  }
  function loadCartFromLocal() {
    const saved = localStorage.getItem('globalBitesCart');
    if (saved) { cart = JSON.parse(saved); updateCartUI(); }
  }

  const grid = document.getElementById('menu-grid');
  let searchTerm = '';
  let displayCount = 8;

  function filterDishes() {
    return dishes.filter(d => d.name.toLowerCase().includes(searchTerm.toLowerCase()));
  }

  function renderMenu(reset = true) {
    if (reset) displayCount = 8;
    const filtered = filterDishes();
    const toShow = filtered.slice(0, displayCount);
    grid.innerHTML = toShow.map(dish => `
      <div class="col-md-6 col-lg-4 col-xl-3">
        <div class="menu-card p-3 d-flex flex-column">
          <img src="${dish.img}" alt="${dish.name}" class="menu-card-img rounded-3 mb-3" loading="lazy" style="aspect-ratio:4/3;">
          <!-- No category badge – only delicious food -->
          <h5 class="ff-playfair gold-text">${dish.name}</h5>
          <p class="small text-muted flex-grow-1">${dish.desc}</p>
          <div class="d-flex justify-content-between align-items-center mt-2">
            <span class="price-tag">$${dish.price}</span>
            <button class="btn-sm-gold add-to-cart-btn" data-id="${dish.id}"><i class="fas fa-cart-plus"></i> Add</button>
          </div>
        </div>
      </div>
    `).join('');
    document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = parseInt(btn.dataset.id);
        const dish = dishes.find(d => d.id === id);
        if (dish) addToCart(dish);
      });
    });
    lazyLoadFade();
    document.getElementById('loadMoreContainer').style.display = displayCount >= filtered.length ? 'none' : 'block';
  }

  document.getElementById('menuSearch').addEventListener('input', (e) => {
    searchTerm = e.target.value;
    renderMenu();
  });
  document.getElementById('loadMoreBtn').addEventListener('click', () => {
    displayCount += 8;
    renderMenu(false);
  });

  document.getElementById('reservationForm').addEventListener('submit', (e) => {
    e.preventDefault();
    document.getElementById('formMessage').innerText = '✅ Reservation request sent! We will confirm shortly.';
    e.target.reset();
  });

  document.getElementById('checkoutBtn').addEventListener('click', () => {
    if (cart.length === 0) alert('Your cart is empty.');
    else alert('Thank you for your order! (Demo checkout)');
  });

  window.addEventListener('scroll', () => {
    let current = '';
    document.querySelectorAll('section[id]').forEach(s => {
      if (scrollY >= s.offsetTop - 100) current = s.id;
    });
    document.querySelectorAll('.nav-link').forEach(l => {
      l.classList.toggle('active', l.getAttribute('href') === `#${current}`);
    });
  });

  loadCartFromLocal();
  renderMenu();