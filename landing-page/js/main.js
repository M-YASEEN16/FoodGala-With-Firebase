// Dummy Food Data
const foodData = [
    {
        id: 1,
        name: "Classic Beef Burger",
        vendor: "Burger King",
        price: 12.99,
        image: "assets/burger.png",
        rating: 4.8
    },
    {
        id: 2,
        name: "Pepperoni Feast Pizza",
        vendor: "Pizza Hut",
        price: 18.50,
        image: "assets/pizza.png",
        rating: 4.9
    },
    {
        id: 3,
        name: "Premium Sushi Platter",
        vendor: "Sushi Master",
        price: 24.00,
        image: "assets/sushi.png",
        rating: 4.9
    },
    {
        id: 4,
        name: "Grilled Chicken Salad",
        vendor: "Healthy Bites",
        price: 10.50,
        image: "assets/hero-bg.png", // Reusing hero image as placeholder for salad or logic
        rating: 4.6
    },
     {
        id: 5,
        name: "Cheesy Mushroom Burger",
        vendor: "Burger King",
        price: 14.50,
        image: "assets/burger.png",
        rating: 4.7
    },
    {
        id: 6,
        name: "Spicy Tuna Roll",
        vendor: "Sushi Master",
        price: 16.00,
        image: "assets/sushi.png",
        rating: 4.8
    }
];

// State
let cart = JSON.parse(localStorage.getItem('food_cart')) || [];
let favorites = JSON.parse(localStorage.getItem('food_favorites')) || [];
let isLoggedIn = JSON.parse(localStorage.getItem('isLoggedIn')) || false;

// let isLoggedIn = false; // Default state

// DOM Elements
const foodContainer = document.getElementById('food-container');
const cartBadge = document.querySelector('.cart-badge');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    renderFoodItems();
    updateCartBadge();
    initAnimations();
});

// Render Food Items
function renderFoodItems() {
    foodContainer.innerHTML = foodData.map((food, index) => `
        <div class="col-lg-4 col-md-6 gs-food-card">
            <div class="card h-100 border-0 shadow-sm rounded-4 food-card">
                <div class="food-img-wrapper">
                    <img src="${food.image}" alt="${food.name}">
                    <div class="fav-btn ${favorites.some(f => f.id === food.id) ? 'active' : ''}" onclick="toggleFavorite(${food.id})">
                        <i class="fas fa-heart"></i>
                    </div>
                </div>
                <div class="card-body p-4">
                    <div class="d-flex justify-content-between align-items-center mb-2">
                        <small class="text-muted"><i class="fas fa-store me-1 text-primary"></i>${food.vendor}</small>
                        <small class="text-warning"><i class="fas fa-star me-1"></i>${food.rating}</small>
                    </div>
                    <h5 class="fw-bold mb-2">${food.name}</h5>
                    <div class="d-flex justify-content-between align-items-center mt-3">
                        <h5 class="text-primary fw-bold mb-0">$${food.price.toFixed(2)}</h5>
                        <button class="btn btn-sm btn-primary rounded-pill px-3" onclick="addToCart(${food.id})">
                            <i class="fas fa-plus me-1"></i> Add
                        </button>
                    </div>
                </div>
            </div>
        </div>
    `).join('');
}

// Add to Cart
window.addToCart = function(id) {
    if (!isLoggedIn) {
        Swal.fire({
            icon: 'warning',
            title: 'Login Required',
            text: 'Please login to add items to your cart.',
            confirmButtonColor: '#FF6B6B',
            confirmButtonText: 'Login Now'
        }).then((result) => {
            if (result.isConfirmed) {
                handleLogin();
            }
        });
        return;
    }

    const item = foodData.find(f => f.id === id);
    cart.push(item);
    localStorage.setItem('food_cart', JSON.stringify(cart));
    updateCartBadge();
    
    Swal.fire({
        icon: 'success',
        title: 'Added to Cart',
        text: `${item.name} has been added to your cart.`,
        timer: 1500,
        showConfirmButton: false
    });
};

// Toggle Favorite
window.toggleFavorite = function(id) {
    const index = favorites.findIndex(f => f.id === id);
    const item = foodData.find(f => f.id === id);

    if (index === -1) {
        favorites.push(item);
        Swal.fire({
            icon: 'success',
            title: 'Added to Favorites',
            text: `${item.name} is now in your favorites!`,
            toast: true,
            position: 'top-end',
            showConfirmButton: false,
            timer: 3000
        });
    } else {
        favorites.splice(index, 1);
    }
    
    localStorage.setItem('food_favorites', JSON.stringify(favorites));
    renderFoodItems(); // Re-render to update heart icon
};

// Update Cart Badge
function updateCartBadge() {
    cartBadge.textContent = cart.length;
}

// Handle Login (Simulation)
window.handleLogin = function() {
    // isLoggedIn = !isLoggedIn;
    localStorage.setItem('isLoggedIn', JSON.stringify(isLoggedIn));

    const btn = document.querySelector('button[onclick="handleLogin()"]');
    
    if (isLoggedIn) {
        btn.textContent = "Logout";
        btn.classList.replace('btn-primary', 'btn-outline-dark');
        Swal.fire({
            icon: 'success',
            title: 'Welcome Back!',
            text: 'You have successfully logged in.',
            timer: 1500,
            showConfirmButton: false
        });
    } else {
        btn.textContent = "Login";
        btn.classList.replace('btn-outline-dark', 'btn-primary');
        cart = []; // Clear cart on logout for demo
        localStorage.setItem('food_cart', JSON.stringify(cart));
        updateCartBadge();
    }
}

// Show Cart (Placeholder)
window.showCart = function() {
    if (cart.length === 0) {
        Swal.fire({
            icon: 'info',
            title: 'Cart is Empty',
            text: 'Start adding some delicious food!',
            confirmButtonColor: '#FF6B6B'
        });
        return;
    }
    
    const itemList = cart.map(item => `<li class="list-group-item d-flex justify-content-between align-items-center">${item.name} <span class="badge bg-primary rounded-pill">$${item.price}</span></li>`).join('');
    
    Swal.fire({
        title: 'Your Cart',
        html: `<ul class="list-group text-start">${itemList}</ul>`,
        confirmButtonText: 'Checkout',
        confirmButtonColor: '#FF6B6B',
        showCancelButton: true
    }).then((result) => {
        if(result.isConfirmed) {
            Swal.fire('Order Placed!', 'Your food is on the way.', 'success');
            cart = [];
            localStorage.setItem('food_cart', JSON.stringify(cart));
            updateCartBadge();
        }
    });
};

// Reviews Form Submission
document.getElementById('feedback-form').addEventListener('submit', function(e) {
    e.preventDefault();
    Swal.fire({
        icon: 'success',
        title: 'Thank You!',
        text: 'We appreciate your feedback.',
        confirmButtonColor: '#FF6B6B'
    });
    this.reset();
});

// GSAP Animations
function initAnimations() {
    gsap.registerPlugin(ScrollTrigger);

    // Navbar Entrance
    gsap.from('.navbar', {
        duration: 1,
        y: -100,
        opacity: 0,
        ease: 'power3.out'
    });

    // Hero Section
    const heroTl = gsap.timeline();
    heroTl.from('.hero-text > *', {
        duration: 1,
        y: 50,
        opacity: 0,
        stagger: 0.2,
        ease: 'power3.out'
    })
    .from('.hero-img-container', {
        duration: 1,
        x: 50,
        opacity: 0,
        ease: 'power3.out'
    }, "-=0.5");

    // Sections Reveal on Scroll
    gsap.utils.toArray('.gs-reveal').forEach(element => {
        gsap.from(element, {
            scrollTrigger: {
                trigger: element,
                start: "top 80%",
                toggleActions: "play none none reverse"
            },
            duration: 0.8,
            y: 50,
            opacity: 0,
            ease: "power2.out"
        });
    });

    // Food Cards Stagger
    gsap.from('.gs-food-card', {
        scrollTrigger: {
            trigger: '#food-container',
            start: "top 75%"
        },
        duration: 0.8,
        y: 50,
        opacity: 0,
        stagger: 0.2,
        ease: "back.out(1.7)"
    });
}
