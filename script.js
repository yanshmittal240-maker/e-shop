let cart = JSON.parse(localStorage.getItem('eshop_cart')) || [];
let filteredProducts = [...products];
let filterState = {
    term: '',
    category: 'all',
    brand: 'all',
    minPrice: 0,
    maxPrice: Infinity,
    minRating: 0,
    availability: 'all',
    sort: 'relevance'
};

const inrFormatter = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
});

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    renderProducts();
    updateCartUI();
    initDarkMode();
    setupEventListeners();
});

function renderProducts() {
    const display = document.getElementById('product-display');
    if (!display) return; // Exit if not on homepage

    display.innerHTML = filteredProducts.map(p => `
        <div class="product-card" data-category="${p.category}">
            <a href="product.html?id=${p.id}" class="product-link-overlay">
                <img src="${p.img}" alt="${p.name}" class="product-img" loading="lazy">
                <div class="product-name">${p.name}</div>
            </a>
            <div class="product-price">${inrFormatter.format(p.price)}</div>
            <div class="stars">⭐ ${p.rating} (${p.reviews})</div>
            <div class="card-actions">
                <button class="btn-primary" onclick="addToCart(${p.id})">Add to Cart</button>
                <a href="product.html?id=${p.id}" class="view-details-btn">View Details</a>
            </div>
        </div>
    `).join('');
}

function applyFilters() {
    filteredProducts = products.filter(p => {
        const matchTerm = p.name.toLowerCase().includes(filterState.term) || p.brand.toLowerCase().includes(filterState.term);
        const matchCat = filterState.category === 'all' || p.category === filterState.category;
        const matchPrice = p.price >= filterState.minPrice && p.price <= filterState.maxPrice;
        const matchRating = p.rating >= filterState.minRating;
        const matchStock = filterState.availability === 'all' || p.inStock;
        return matchTerm && matchCat && matchPrice && matchRating && matchStock;
    });

    // Apply Sorting
    if (filterState.sort === 'priceLow') filteredProducts.sort((a, b) => a.price - b.price);
    else if (filterState.sort === 'priceHigh') filteredProducts.sort((a, b) => b.price - a.price);
    else if (filterState.sort === 'rating') filteredProducts.sort((a, b) => b.rating - a.rating);

    renderProducts();
}

function changePage(page) {
    renderProducts();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// Cart Functionality
function addToCart(id, qty = 1) {
    const product = products.find(p => p.id === id);
    if (!product) return;

    const existing = cart.find(item => item.id === id);

    if (existing) {
        existing.quantity += qty;
    } else {
        cart.push({ ...product, quantity: qty });
    }
    
    saveCart();
    updateCartUI();
    alert(`${product.name} added to cart!`);
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    saveCart();
    updateCartUI();
}

function saveCart() {
    localStorage.setItem('eshop_cart', JSON.stringify(cart));
}

function updateCartUI() {
    const count = cart.reduce((acc, item) => acc + item.quantity, 0);
    const total = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    
    const countEl = document.getElementById('cart-count');
    const totalEl = document.getElementById('cart-total-display');
    const grandTotalEl = document.getElementById('cart-grand-total');

    if (countEl) countEl.innerText = count;
    if (totalEl) totalEl.innerText = inrFormatter.format(total);
    if (grandTotalEl) grandTotalEl.innerText = inrFormatter.format(total);
    
    const list = document.getElementById('cart-items-list');
    if(list) {
        list.innerHTML = cart.map(item => `
            <div class="cart-item" style="display:flex; justify-content:space-between; margin-bottom:10px; border-bottom:1px solid #eee; padding:5px;">
                <span>${item.name} (x${item.quantity})</span>
                <span>${inrFormatter.format(item.price * item.quantity)} 
                <i class="fas fa-trash" onclick="removeFromCart(${item.id})" style="color:red; cursor:pointer; margin-left:10px;"></i></span>
            </div>
        `).join('');
    }
}

// Search and Filter
function setupEventListeners() {
    // Real-time search
    const mainSearch = document.getElementById('main-search');
    if (mainSearch) {
        mainSearch.addEventListener('input', (e) => {
            filterState.term = e.target.value.toLowerCase();
            showSuggestions(filterState.term);
            applyFilters();
        });
    }

    // Advanced Filters
    const priceFilter = document.getElementById('filter-price');
    if (priceFilter) {
        priceFilter.addEventListener('change', (e) => {
            const val = e.target.value;
            if (val === 'all') {
                filterState.minPrice = 0;
                filterState.maxPrice = Infinity;
            } else {
                const parts = val.split('-');
                filterState.minPrice = parseInt(parts[0]);
                filterState.maxPrice = parts[1] === 'max' ? Infinity : parseInt(parts[1]);
            }
            applyFilters();
        });
    }

    const ratingFilter = document.getElementById('filter-rating');
    if (ratingFilter) {
        ratingFilter.addEventListener('change', (e) => {
            filterState.minRating = parseFloat(e.target.value);
            applyFilters();
        });
    }

    const availabilityFilter = document.getElementById('filter-availability');
    if (availabilityFilter) {
        availabilityFilter.addEventListener('change', (e) => {
            filterState.availability = e.target.checked ? 'inStock' : 'all';
            applyFilters();
        });
    }

    const sortSelect = document.getElementById('sort-by');
    if (sortSelect) {
        sortSelect.addEventListener('change', (e) => {
            filterState.sort = e.target.value;
            applyFilters();
        });
    }

    function showSuggestions(term) {
        const sugBox = document.getElementById('search-suggestions');
        if (!sugBox) return;
        if (!term || term.length < 2) { 
            sugBox.style.display = 'none'; 
            return; 
        }
        
        const matches = products.filter(p => p.name.toLowerCase().includes(term)).slice(0, 5);
        sugBox.innerHTML = matches.map(p => `<div onclick="quickSearch('${p.name}')">${p.name}</div>`).join('');
        sugBox.style.display = 'block';
    }

    // Sidebar Category Filter
    document.querySelectorAll('.category-list a').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            filterState.category = e.target.getAttribute('data-filter') === 'all' ? 'all' : e.target.getAttribute('data-filter');
            applyFilters();
            // Update UI
            document.querySelectorAll('.category-list a').forEach(a => a.classList.remove('active'));
            e.target.classList.add('active');
        });
    });

    // Back to top
    window.onscroll = () => {
        const btn = document.getElementById('back-to-top');
        if (btn) btn.style.display = window.scrollY > 300 ? 'block' : 'none';
    };

    document.getElementById('back-to-top').addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });
}

function quickSearch(name) {
    const mainSearch = document.getElementById('main-search');
    if (mainSearch) mainSearch.value = name;
    filterState.term = name.toLowerCase();
    const sugBox = document.getElementById('search-suggestions');
    if (sugBox) sugBox.style.display = 'none';
    applyFilters();
}

// UI Helpers
function toggleModal(id) {
    const modal = document.getElementById(id);
    modal.style.display = modal.style.display === 'block' ? 'none' : 'block';
}

function initDarkMode() {
    const toggle = document.getElementById('dark-mode-toggle');
    toggle.addEventListener('click', () => {
        const theme = document.documentElement.getAttribute('data-theme');
        const newTheme = theme === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', newTheme);
        toggle.innerHTML = newTheme === 'light' ? '<i class="fas fa-moon"></i>' : '<i class="fas fa-sun"></i>';
    });
}
