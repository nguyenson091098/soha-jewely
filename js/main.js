document.addEventListener('DOMContentLoaded', () => {
    
    // --- Scroll Animations (Intersection Observer) ---
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.15
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    const animatedElements = document.querySelectorAll('.fade-in-up, .fade-in-right');
    animatedElements.forEach(el => observer.observe(el));

    // --- Navbar Scroll Effect ---
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.style.background = 'rgba(10, 10, 10, 0.95)';
            navbar.style.boxShadow = '0 4px 20px rgba(0, 0, 0, 0.5)';
            navbar.style.padding = '1rem 2rem';
        } else {
            navbar.style.background = 'rgba(10, 10, 10, 0.8)';
            navbar.style.boxShadow = 'none';
            navbar.style.padding = '1.5rem 2rem';
        }
    });

    // --- Advanced Cart & Checkout Logic ---
    let cartItems = [];
    let discount = 0;
    const cartCountElement = document.querySelector('.cart-count');
    const addToCartButtons = document.querySelectorAll('.btn-add-to-cart');
    
    // Cart Modal Elements
    const cartBtn = document.querySelector('.cart-btn');
    const cartModal = document.getElementById('cart-modal');
    const cartOverlay = document.getElementById('cart-overlay');
    const closeCartBtn = document.querySelector('.close-cart-btn');
    const cartItemsContainer = document.getElementById('cart-items');
    const cartTotalPrice = document.getElementById('cart-total-price');

    // Checkout Elements
    const checkoutBtn = document.getElementById('checkout-btn');
    const checkoutModal = document.getElementById('checkout-modal');
    const closeCheckoutBtn = document.querySelector('.close-checkout-btn');
    const checkoutForm = document.getElementById('checkout-form');

    // Voucher Elements
    const applyVoucherBtn = document.getElementById('apply-voucher-btn');
    const voucherInput = document.getElementById('voucher-input');
    const voucherMsg = document.getElementById('voucher-msg');

    // Format currency function
    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('vi-VN').format(amount) + ' ₫';
    };

    window.changeQty = (name, delta) => {
        const item = cartItems.find(i => i.name === name);
        if (item) {
            item.quantity += delta;
            if (item.quantity <= 0) {
                cartItems = cartItems.filter(i => i.name !== name);
            }
            updateCartUI();
        }
    };

    const updateCartUI = () => {
        const totalItems = cartItems.reduce((sum, item) => sum + item.quantity, 0);
        cartCountElement.textContent = totalItems;

        cartCountElement.style.transform = 'scale(1.5)';
        setTimeout(() => cartCountElement.style.transform = 'scale(1)', 300);

        cartItemsContainer.innerHTML = '';
        let subtotal = 0;

        if (cartItems.length === 0) {
            cartItemsContainer.innerHTML = '<p class="empty-cart-msg">Giỏ hàng đang trống.</p>';
        } else {
            cartItems.forEach(item => {
                subtotal += item.price * item.quantity;
                const itemEl = document.createElement('div');
                itemEl.className = 'cart-item';
                itemEl.innerHTML = `
                    <div class="cart-item-info">
                        <h4 class="cart-item-title">${item.name}</h4>
                        <span class="cart-item-price">${formatCurrency(item.price)}</span>
                    </div>
                    <div class="cart-item-qty">
                        <button class="qty-btn" onclick="changeQty('${item.name}', -1)">-</button>
                        <span class="qty-display">${item.quantity}</span>
                        <button class="qty-btn" onclick="changeQty('${item.name}', 1)">+</button>
                    </div>
                `;
                cartItemsContainer.appendChild(itemEl);
            });
        }
        
        const total = subtotal * (1 - discount);
        if (discount > 0 && subtotal > 0) {
            cartTotalPrice.innerHTML = `<del style="font-size:1rem; color:#a1a1a6; margin-right:10px;">${formatCurrency(subtotal)}</del> ${formatCurrency(total)}`;
        } else {
            cartTotalPrice.textContent = formatCurrency(subtotal);
        }

        if (cartItems.length === 0) {
            checkoutBtn.disabled = true;
            checkoutBtn.style.opacity = '0.5';
            checkoutBtn.style.cursor = 'not-allowed';
        } else {
            checkoutBtn.disabled = false;
            checkoutBtn.style.opacity = '1';
            checkoutBtn.style.cursor = 'pointer';
        }
    };

    addToCartButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            const name = e.target.getAttribute('data-name');
            const price = parseInt(e.target.getAttribute('data-price'));

            const existingItem = cartItems.find(item => item.name === name);
            if (existingItem) {
                existingItem.quantity++;
            } else {
                cartItems.push({ name, price, quantity: 1 });
            }
            
            updateCartUI();

            const originalText = e.target.textContent;
            e.target.textContent = 'Đã Thêm!';
            e.target.style.background = 'var(--accent-gold)';
            e.target.style.color = 'var(--bg-primary)';

            setTimeout(() => {
                e.target.textContent = originalText;
                e.target.style.background = '';
                e.target.style.color = '';
            }, 2000);
        });
    });

    // Toggle Cart Modal
    const toggleCart = () => {
        cartModal.classList.toggle('active');
        cartOverlay.classList.toggle('active');
    };

    cartBtn.addEventListener('click', toggleCart);
    closeCartBtn.addEventListener('click', toggleCart);
    cartOverlay.addEventListener('click', () => {
        if (cartModal.classList.contains('active')) toggleCart();
        if (checkoutModal.classList.contains('active')) closeCheckout();
    });

    // Voucher Logic
    applyVoucherBtn.addEventListener('click', () => {
        const code = voucherInput.value.trim().toUpperCase();
        if (cartItems.length === 0) {
            voucherMsg.textContent = 'Giỏ hàng trống!';
            voucherMsg.className = 'voucher-msg error';
            return;
        }
        if (code === 'SOHA10') {
            discount = 0.1;
            voucherMsg.textContent = 'Áp dụng thành công giảm 10%';
            voucherMsg.className = 'voucher-msg success';
            updateCartUI();
        } else {
            discount = 0;
            voucherMsg.textContent = 'Mã không hợp lệ';
            voucherMsg.className = 'voucher-msg error';
            updateCartUI();
        }
    });

    // Checkout Logic
    const openCheckout = () => {
        if (cartItems.length > 0) {
            cartModal.classList.remove('active');
            checkoutModal.classList.add('active');
        }
    };

    const closeCheckout = () => {
        checkoutModal.classList.remove('active');
        cartOverlay.classList.remove('active');
    };

    checkoutBtn.addEventListener('click', openCheckout);
    closeCheckoutBtn.addEventListener('click', closeCheckout);

    checkoutForm.addEventListener('submit', (e) => {
        e.preventDefault();
        alert('Cảm ơn bạn đã đặt hàng! SOHA Jewelry sẽ liên hệ với bạn trong thời gian sớm nhất.');
        cartItems = [];
        discount = 0;
        voucherInput.value = '';
        voucherMsg.textContent = '';
        updateCartUI();
        closeCheckout();
        checkoutForm.reset();
    });

    // Mobile Menu Toggle
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');

    if (mobileMenuBtn && navLinks) {
        mobileMenuBtn.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });

        // Close menu when clicking a link
        navLinks.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                navLinks.classList.remove('active');
            });
        });
    }

});
