const productGrid = document.getElementById("productGrid");

const apiURL = "https://dummyjson.com/products/category/beauty";

let allProducts = [];
let cart = [];
let sales = [];

async function loadProducts() {

    try {

        productGrid.innerHTML = "<p>Loading products...</p>";

        const response = await fetch(apiURL);

        const data = await response.json();

        const products = data.products;


        allProducts = products;
        console.log(allProducts);

        displayProducts(allProducts);


    }
    catch (error) {

        productGrid.innerHTML =
            "<p>Unable to load products. Please try again.</p>";

        console.log(error);
    }
}

// Get form elements
const addProductBtn = document.getElementById("addProductBtn");
const addProductForm = document.getElementById("addProductForm");

const doneBtn = document.getElementById("doneBtn");

// Open Add Product Form
addProductBtn.addEventListener("click", function () {

    addProductForm.style.display = "block";

});

// Done button click
doneBtn.addEventListener("click", function () {

    const category = document.getElementById("productCategory").value;

    // Get input values
    const name = document.getElementById("productName").value;
    const imageFile = document.getElementById("productImage").files[0];
    const price = document.getElementById("productPrice").value;
    const rating = document.getElementById("productRating").value;

    // Check empty fields
    if (name === "" || !imageFile || price === "" ||
        rating === "" || category === "") {

        alert("Please fill all fields!");

        return;
    }

    // Read selected image
    const reader = new FileReader();

    reader.onload = function (event) {

        // Create new product
        const newProduct = {
            id: Date.now(),
            title: name,
            thumbnail: event.target.result,
            price: Number(price),
            rating: Number(rating),
            category: category
        };

        // Add product to array
        allProducts.push(newProduct);

        // Display all products
        displayProducts(allProducts);

        // Clear form
        document.getElementById("productName").value = "";
        document.getElementById("productImage").value = "";
        document.getElementById("productPrice").value = "";
        document.getElementById("productRating").value = "";
        document.getElementById("productCategory").value = "";

        // Hide form
        addProductForm.style.display = "none";

        alert("Product added successfully!");

    };

    reader.readAsDataURL(imageFile);

});

// Category Filter and Search
const categoryButtons = document.querySelectorAll(".category-btn");
const searchBox = document.getElementById("search-box");

let selectedCategory = "all";

// Filter Products Function
function filterProducts() {

    const searchText = searchBox.value.toLowerCase();

    const filteredProducts = allProducts.filter(function (product) {

        const matchesSearch = product.title.toLowerCase().includes(searchText);

        const matchesCategory =
            selectedCategory === "all" ||
            product.category === selectedCategory ||
            (product.tags && product.tags.includes(selectedCategory));

        return matchesSearch && matchesCategory;

    });

    displayProducts(filteredProducts);
}


// Category Button Click
categoryButtons.forEach(function (button) {

    button.addEventListener("click", function () {

        categoryButtons.forEach(function (btn) {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        selectedCategory = button.getAttribute("data-category");

        filterProducts();

    });

});


// Search Box
searchBox.addEventListener("input", function () {

    filterProducts();

});


// Display products in cards
function displayProducts(products) {

    productGrid.innerHTML = "";

    products.forEach(function (product) {

        const card = `

            <div class="col-12 col-sm-6 col-lg-4">

                <div class="card product-card shadow-sm">

                    <img src="${product.thumbnail}" 
                         class="card-img-top"
                         alt="${product.title}">

                    <div class="card-body">

                        <h5 class="card-title">
                            ${product.title}
                        </h5>

                        <p class="product-price">
                            $${product.price.toFixed(2)}
                        </p>

                        <p class="product-rating">
                            ⭐ ${product.rating}
                        </p>

                        <button class="add-cart-btn" data-id="${product.id}">
                            Add to Cart
                        </button>

                    </div>

                </div>

            </div>

        `;

        productGrid.innerHTML += card;

    });

}

// Display Cart Products
function displayCart() {

    const cartItems = document.getElementById("cartItems");
    const subtotal = document.getElementById("subtotal");
    const total = document.getElementById("total");

    cartItems.innerHTML = "";

    let totalPrice = 0;

    if (cart.length === 0) {

        cartItems.innerHTML = `
            <div class="empty-cart">
                <span>🛍️</span>
                <p>Your cart is empty</p>
                <small>Add products to start a sale</small>
            </div>
        `;

    } else {

        cart.forEach(function (product) {

            totalPrice += product.price * product.quantity;

            const item = `
    <div class="cart-item mb-3">

        <div class="d-flex justify-content-between">
            <span>${product.title}</span>
            <strong>Rs. ${(product.price * product.quantity).toFixed(2)}</strong>
        </div>

        <div class="d-flex justify-content-between align-items-center mt-2">

            <small>Quantity: ${product.quantity}</small>

            <button class="btn btn-sm btn-outline-danger decrease-btn"
                data-id="${product.id}">
                −
            </button>

        </div>

    </div>
`;

            cartItems.innerHTML += item;

        });

    }

    subtotal.innerText = "Rs. " + totalPrice.toFixed(2);

    total.innerText = "Rs. " + totalPrice.toFixed(2);

}

// Display Sales History
function displaySalesHistory() {

    const salesHistory = document.getElementById("salesHistory");

    salesHistory.innerHTML = "";

    if (sales.length === 0) {
        salesHistory.innerHTML = `
            <tr>
                <td colspan="3" class="text-center">
                    No sales yet
                </td>
            </tr>
        `;
        return;
    }

    sales.forEach(function (sale) {

        const row = `
            <tr>
                <td>${sale.receiptNumber}</td>
                <td>${sale.date}</td>
                <td>Rs. ${sale.total.toFixed(2)}</td>
            </tr>
        `;

        salesHistory.innerHTML += row;

    });
}

// Decrease Product Quantity
const cartItems = document.getElementById("cartItems");

cartItems.addEventListener("click", function (event) {

    if (event.target.classList.contains("decrease-btn")) {

        const productId = Number(event.target.getAttribute("data-id"));

        const selectedProduct = cart.find(function (product) {
            return product.id === productId;
        });

        if (selectedProduct.quantity > 1) {

            selectedProduct.quantity--;

        } else {

            cart = cart.filter(function (product) {
                return product.id !== productId;
            });

        }

        displayCart();

    }

});


// Add to Cart
productGrid.addEventListener("click", function (event) {

    if (event.target.classList.contains("add-cart-btn")) {

        const productId = Number(event.target.getAttribute("data-id"));

        const selectedProduct = allProducts.find(function (product) {
            return product.id === productId;
        });

        const existingProduct = cart.find(function (product) {
            return product.id === productId;
        });

        if (existingProduct) {

            existingProduct.quantity++;

        } else {

            selectedProduct.quantity = 1;

            cart.push(selectedProduct);

        }

        displayCart();

    }

});

// Clear Cart
const clearBtn = document.getElementById("clearBtn");

clearBtn.addEventListener("click", function () {

    cart = [];

    displayCart();

});

// Checkout
const checkoutBtn = document.getElementById("checkoutBtn");

checkoutBtn.addEventListener("click", function () {

    if (cart.length === 0) {

        alert("Your cart is empty!");

        return;
    }

    // Generate Receipt Number
    const receiptNumber = "GB-" + Date.now();

    // Save Sale Details
    const sale = {
        receiptNumber: receiptNumber,
        date: new Date().toLocaleString(),
        total: 0
    };

    document.getElementById("receiptNumber").innerText = receiptNumber;

    // Get Current Date and Time
    const currentDate = new Date();

    document.getElementById("billDate").innerText =
        currentDate.toLocaleString();

    // Display Bill Items
    const billItems = document.getElementById("billItems");

    billItems.innerHTML = "";

    let totalPrice = 0;

    cart.forEach(function (product) {

        const itemTotal = product.price * product.quantity;

        totalPrice += itemTotal;

        const item = `
            <div class="bill-item">

                <span>
                    ${product.title} × ${product.quantity}
                </span>

                <strong>
                    Rs. ${itemTotal.toFixed(2)}
                </strong>

            </div>
        `;

        billItems.innerHTML += item;

    });

    // Display Subtotal and Total
    document.getElementById("billSubtotal").innerText =
        "Rs. " + totalPrice.toFixed(2);

    document.getElementById("billTotal").innerText =
        "Rs. " + totalPrice.toFixed(2);

    // Save sale to sales array
    sale.total = totalPrice;
    sales.push(sale);

    displaySalesHistory();

    // Open Bill Modal
    const billModal = new bootstrap.Modal(
        document.getElementById("billModal")
    );

    billModal.show();

});

// Print Bill
const printBillBtn = document.getElementById("printBillBtn");

printBillBtn.addEventListener("click", function () {

    window.print();

});


// Get Sections
const newSaleSection = document.getElementById("newSaleSection");
const salesHistorySection = document.querySelector(".sales-history");

// Hide Sales History at the beginning
salesHistorySection.style.display = "none";

// Get Navigation Links
const newSaleLink = document.getElementById("newSaleLink");
const salesHistoryLink = document.getElementById("salesHistoryLink");

// Get Cart Section
const cartSection = document.querySelector(".cart-section");

// New Sale Click
newSaleLink.addEventListener("click", function () {

    newSaleSection.style.display = "block";

    newSaleLink.classList.add("active");
    salesHistoryLink.classList.remove("active");
    salesHistorySection.style.display = "none";
    cartSection.style.display = "block";

});

// Sales History Click
salesHistoryLink.addEventListener("click", function () {

    newSaleSection.style.display = "none";
    salesHistorySection.style.display = "block";

    salesHistoryLink.classList.add("active");
    newSaleLink.classList.remove("active");
    
    cartSection.style.display = "none";

});
// Call function
loadProducts(); 