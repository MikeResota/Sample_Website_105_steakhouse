/* ============================================
   Ember & Oak Steakhouse - Main JavaScript
   ============================================ */

$(document).ready(function () {
  // ---------- PAGE LOADER ----------
  setTimeout(function () {
    $('#page-loader').addClass('hidden');
  }, 800);

  // ---------- AOS INIT ----------
  if (typeof AOS !== 'undefined') {
    AOS.init({
      duration: 800,
      easing: 'ease-out-cubic',
      once: true,
      offset: 80
    });
  }

  // ---------- NAVBAR SCROLL ----------
  $(window).on('scroll', function () {
    if ($(this).scrollTop() > 80) {
      $('.navbar').addClass('scrolled');
      $('#backToTop').fadeIn(300).css('display', 'flex');
    } else {
      $('.navbar').removeClass('scrolled');
      $('#backToTop').fadeOut(300);
    }
  });

  // ---------- BACK TO TOP ----------
  $('#backToTop').on('click', function () {
    $('html, body').animate({ scrollTop: 0 }, 600);
  });

  // ---------- CART SYSTEM ----------
  const TAX_RATE = 0.08;
  const CART_KEY = 'emberOakCart';

  function getCart() {
    try {
      return JSON.parse(localStorage.getItem(CART_KEY)) || [];
    } catch (e) {
      return [];
    }
  }

  function saveCart(cart) {
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    updateCartUI();
  }

  function updateCartUI() {
    const cart = getCart();
    const count = cart.reduce((sum, item) => sum + item.qty, 0);
    $('.cart-count').text(count);

    const $container = $('#cartItems');
    $container.empty();

    if (cart.length === 0) {
      $container.html(`
        <div class="empty-cart">
          <i class="bi bi-basket"></i>
          <h5>Your cart is empty</h5>
          <p>Add some delicious steaks to get started!</p>
          <a href="menu.html" class="btn btn-primary-custom mt-2">Browse Menu</a>
        </div>
      `);
      $('#cartFooter').hide();
      return;
    }

    $('#cartFooter').show();
    let subtotal = 0;

    cart.forEach((item, index) => {
      const itemTotal = item.price * item.qty;
      subtotal += itemTotal;
      $container.append(`
        <div class="cart-item" data-index="${index}">
          <img src="${item.image}" alt="${item.name}" onerror="this.src='https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=200&q=80'">
          <div class="cart-item-details">
            <h6>${item.name}</h6>
            <div class="price">$${item.price.toFixed(2)}</div>
            <div class="qty-controls">
              <button class="qty-minus" data-index="${index}" aria-label="Decrease">−</button>
              <span>${item.qty}</span>
              <button class="qty-plus" data-index="${index}" aria-label="Increase">+</button>
            </div>
          </div>
          <button class="btn-remove" data-index="${index}" aria-label="Remove">
            <i class="bi bi-trash"></i>
          </button>
        </div>
      `);
    });

    const tax = subtotal * TAX_RATE;
    const total = subtotal + tax;

    $('#cartSubtotal').text('$' + subtotal.toFixed(2));
    $('#cartTax').text('$' + tax.toFixed(2));
    $('#cartTotal').text('$' + total.toFixed(2));
  }

  // Add to cart
  $(document).on('click', '.btn-add-cart', function (e) {
    e.preventDefault();
    const $btn = $(this);
    const id = $btn.data('id');
    const name = $btn.data('name');
    const price = parseFloat($btn.data('price'));
    const image = $btn.data('image');

    let cart = getCart();
    const existing = cart.find(item => item.id === id);

    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ id, name, price, image, qty: 1 });
    }

    saveCart(cart);

    // Button feedback
    const original = $btn.html();
    $btn.html('<i class="bi bi-check2"></i> Added!').prop('disabled', true);
    setTimeout(() => {
      $btn.html(original).prop('disabled', false);
    }, 1200);

    // Toast
    showToast(name + ' added to cart!');
  });

  // Quantity controls
  $(document).on('click', '.qty-plus', function () {
    const index = $(this).data('index');
    let cart = getCart();
    cart[index].qty += 1;
    saveCart(cart);
  });

  $(document).on('click', '.qty-minus', function () {
    const index = $(this).data('index');
    let cart = getCart();
    if (cart[index].qty > 1) {
      cart[index].qty -= 1;
    } else {
      cart.splice(index, 1);
    }
    saveCart(cart);
  });

  // Remove item
  $(document).on('click', '.btn-remove', function () {
    const index = $(this).data('index');
    let cart = getCart();
    const name = cart[index].name;
    cart.splice(index, 1);
    saveCart(cart);
    showToast(name + ' removed from cart');
  });

  // Clear cart
  $('#clearCart').on('click', function () {
    if (confirm('Clear all items from cart?')) {
      localStorage.removeItem(CART_KEY);
      updateCartUI();
      showToast('Cart cleared');
    }
  });

  // Initialize cart UI
  updateCartUI();

  // ---------- TOAST NOTIFICATION ----------
  function showToast(message) {
    const toastHtml = `
      <div class="toast custom-toast align-items-center border-0" role="alert">
        <div class="d-flex">
          <div class="toast-body">
            <i class="bi bi-check-circle me-2"></i>${message}
          </div>
          <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
        </div>
      </div>
    `;
    const $toast = $(toastHtml);
    $('.toast-container').append($toast);
    const bsToast = new bootstrap.Toast($toast[0], { delay: 2500 });
    bsToast.show();
    $toast.on('hidden.bs.toast', function () {
      $(this).remove();
    });
  }

  // ---------- MENU FILTER ----------
  $('.filter-btn').on('click', function () {
    $('.filter-btn').removeClass('active');
    $(this).addClass('active');
    const filter = $(this).data('filter');

    if (filter === 'all') {
      $('.menu-category').fadeIn(400);
    } else {
      $('.menu-category').hide();
      $('.menu-category[data-category="' + filter + '"]').fadeIn(400);
    }
  });

  // ---------- RESERVATION FORM ----------
  $('#reservationForm').on('submit', function (e) {
    e.preventDefault();
    const name = $('#resName').val();
    const date = $('#resDate').val();
    const time = $('#resTime').val();
    const guests = $('#resGuests').val();

    // Simulate success
    $(this).html(`
      <div class="text-center py-5">
        <i class="bi bi-check-circle-fill text-success" style="font-size: 4rem;"></i>
        <h3 class="mt-3">Reservation Confirmed!</h3>
        <p class="text-muted">Thank you, <strong>${name}</strong>. We look forward to serving you on <strong>${date}</strong> at <strong>${time}</strong> for <strong>${guests}</strong> guests.</p>
        <p class="small text-muted">A confirmation email has been sent to your inbox.</p>
        <a href="index.html" class="btn btn-primary-custom mt-3">Back to Home</a>
      </div>
    `);
  });

  // ---------- CONTACT FORM ----------
  $('#contactForm').on('submit', function (e) {
    e.preventDefault();
    const name = $('#contactName').val();
    $(this).html(`
      <div class="text-center py-4">
        <i class="bi bi-envelope-check-fill text-success" style="font-size: 3.5rem;"></i>
        <h4 class="mt-3">Message Sent!</h4>
        <p class="text-muted">Thank you, ${name}. We'll get back to you within 24 hours.</p>
      </div>
    `);
  });

  // ---------- NEWSLETTER ----------
  $('#newsletterForm').on('submit', function (e) {
    e.preventDefault();
    const email = $(this).find('input[type="email"]').val();
    $(this).html(`
      <p class="text-success mb-0"><i class="bi bi-check-circle me-1"></i> Thanks! You're subscribed.</p>
    `);
  });

  // ---------- CHECKOUT FORM ----------
  $('#checkoutForm').on('submit', function (e) {
    e.preventDefault();
    const cart = getCart();
    if (cart.length === 0) {
      alert('Your cart is empty!');
      return;
    }

    const name = $('#checkoutName').val();
    localStorage.removeItem(CART_KEY);
    updateCartUI();

    $('#checkoutContent').html(`
      <div class="text-center py-5">
        <i class="bi bi-bag-check-fill text-success" style="font-size: 5rem;"></i>
        <h2 class="mt-3">Order Placed Successfully!</h2>
        <p class="lead text-muted">Thank you, <strong>${name}</strong>. Your order has been received.</p>
        <p>Order confirmation and estimated pickup time will be sent to your email.</p>
        <div class="mt-4">
          <a href="menu.html" class="btn btn-primary-custom me-2">Order More</a>
          <a href="index.html" class="btn btn-outline-custom">Home</a>
        </div>
      </div>
    `);
  });

  // Populate checkout summary if on checkout page
  if ($('#checkoutSummary').length) {
    renderCheckoutSummary();
  }

  function renderCheckoutSummary() {
    const cart = getCart();
    const $list = $('#checkoutItems');
    $list.empty();

    if (cart.length === 0) {
      $list.html('<p class="text-muted">No items in cart.</p>');
      $('#checkoutBtn').prop('disabled', true);
      return;
    }

    let subtotal = 0;
    cart.forEach(item => {
      const total = item.price * item.qty;
      subtotal += total;
      $list.append(`
        <div class="d-flex justify-content-between mb-2">
          <span>${item.name} × ${item.qty}</span>
          <span>$${total.toFixed(2)}</span>
        </div>
      `);
    });

    const tax = subtotal * TAX_RATE;
    const total = subtotal + tax;

    $('#coSubtotal').text('$' + subtotal.toFixed(2));
    $('#coTax').text('$' + tax.toFixed(2));
    $('#coTotal').text('$' + total.toFixed(2));
  }

  // ---------- SET MIN DATE FOR RESERVATION ----------
  const today = new Date().toISOString().split('T')[0];
  $('#resDate').attr('min', today);

  // ---------- SMOOTH ACTIVE NAV ----------
  const currentPage = window.location.pathname.split('/').pop() || 'index.html';
  $('.nav-link').each(function () {
    const href = $(this).attr('href');
    if (href === currentPage) {
      $(this).addClass('active');
    }
  });
});