// --- Product Details Page Logic ---

// Helper for stars
function getStarRating(rating) {
    const fullStars = Math.floor(rating);
    const halfStar = rating % 1 !== 0 ? '½' : '';
    return '⭐'.repeat(fullStars) + halfStar + ` (${rating})`;
}

document.addEventListener('DOMContentLoaded', () => {
    const urlParams = new URLSearchParams(window.location.search);
    const productId = parseInt(urlParams.get('id'));

    if (!productId) {
        window.location.href = 'index.html';
        return;
    }

    const product = products.find(p => p.id === productId);

    if (product) {
        initializeProductPage(product);
        handleRecentlyViewed(product);
        renderFrequentlyBought(product);
    } else {
        console.error("Product not found in database.");
    }
});

function initializeProductPage(p) {
    // SEO and Title
    document.title = `${p.name} | E-SHOP`;

    // Breadcrumbs
    document.getElementById('bread-category').innerText = p.category;
    document.getElementById('bread-name').innerText = p.name;

    // Images
    const mainImg = document.getElementById('main-product-img');
    mainImg.src = p.img;
    mainImg.alt = p.name;

    const thumbList = document.getElementById('thumbnail-list');
    thumbList.innerHTML = p.thumbnails.map((src, i) => `
        <img src="${src}" class="thumb ${i === 0 ? 'active' : ''}" onclick="updateGallery(this)">
    `).join('');

    // Product Info
    document.getElementById('product-title').innerText = p.name;
    document.getElementById('product-brand').innerText = p.brand;
    document.getElementById('star-rating').innerHTML = getStarRating(p.rating);
    document.getElementById('review-num').innerText = p.reviews;
    document.getElementById('current-price').innerText = inrFormatter.format(p.price);
    document.getElementById('action-price').innerText = inrFormatter.format(p.price);
    document.getElementById('old-price').innerText = inrFormatter.format(p.originalPrice);
    document.getElementById('discount-pct').innerText = `-${p.discount}%`;
    document.getElementById('product-desc').innerText = p.description;

    // Specs
    const specsList = document.getElementById('product-specs');
    specsList.innerHTML = Object.entries(p.specs).map(([key, val]) => `
        <li><strong>${key}:</strong> ${val}</li>
    `).join('');

    // Stock Status
    const stockStatus = document.getElementById('stock-status');
    if (!p.inStock) {
        stockStatus.innerText = "Out of Stock";
        stockStatus.style.color = "red";
    }

    // Button Listeners
    document.getElementById('add-to-cart-btn').onclick = () => {
        const qtySelect = document.getElementById('prod-qty');
        const qty = qtySelect ? parseInt(qtySelect.value) : 1;
        addToCart(p.id, qty);
    };

    document.getElementById('buy-now-btn').onclick = () => {
        const qtySelect = document.getElementById('prod-qty');
        const qty = qtySelect ? parseInt(qtySelect.value) : 1;
        addToCart(p.id, qty);
        window.location.href = 'index.html'; // Redirect to home/checkout
    };

    document.getElementById('wishlist-btn').onclick = () => addToWishlist(p);

    // Related Products (Same category)
    renderRelated(p.category, p.id);
}

function updateGallery(thumb) {
    document.getElementById('main-product-img').src = thumb.src;
    document.querySelectorAll('.thumb').forEach(t => t.classList.remove('active'));
    thumb.classList.add('active');
}

function addToWishlist(p) {
    let wishlist = JSON.parse(localStorage.getItem('eshop_wishlist')) || [];
    if (!wishlist.find(item => item.id === p.id)) {
        wishlist.push(p);
        localStorage.setItem('eshop_wishlist', JSON.stringify(wishlist));
        alert("Added to Wishlist!");
    } else {
        alert("Item is already in your Wishlist.");
    }
}

function handleRecentlyViewed(p) {
    let recent = JSON.parse(localStorage.getItem('eshop_recent')) || [];
    recent = recent.filter(item => item.id !== p.id); // Remove duplicates
    recent.unshift(p); // Add to front
    localStorage.setItem('eshop_recent', JSON.stringify(recent.slice(0, 4))); // Keep 4
    renderRecent();
}

function renderFrequentlyBought(currentProduct) {
    // Logic: Suggest items from related categories (e.g., if Laptop, suggest Headphones/Bags)
    const complementaryCategories = {
        "Laptops": ["Bags", "Headphones"],
        "Mobile Phones": ["Headphones", "Smart Watches"],
        "Fashion Men": ["Shoes", "Bags"]
    };
    const relatedCats = complementaryCategories[currentProduct.category] || [currentProduct.category];
    // This logic can be expanded to render a specific section in the HTML if added
}

function renderRelated(category, currentId) {
    const display = document.getElementById('similar-products');
    const related = products.filter(p => p.category === category && p.id !== currentId).slice(0, 4);
    display.innerHTML = related.map(p => miniProductCard(p)).join('');
}

function renderRecent() {
    const display = document.getElementById('recent-products');
    const recent = JSON.parse(localStorage.getItem('eshop_recent')) || [];
    display.innerHTML = recent.map(p => miniProductCard(p)).join('');
}

function miniProductCard(p) {
    return `
        <div class="product-card">
            <a href="product.html?id=${p.id}"><img src="${p.img}" class="product-image"></a>
            <div class="product-name" style="font-size: 14px;">${p.name}</div>
            <div class="product-price">${inrFormatter.format(p.price)}</div>
        </div>`;
}