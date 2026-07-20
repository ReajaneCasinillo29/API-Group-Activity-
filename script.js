const API_BASE = "https://world.openfoodfacts.org/api/v2/product/";
const SEARCH_URL = "https://world.openfoodfacts.org/cgi/search.pl";
const SUBMIT_URL = "https://world.openfoodfacts.org/cgi/product.pl";

const HEADERS = {
    "User-Agent": "StudentProject/1.0 (School Project - Rizal, Philippines)"
};

const popularProducts = [
    { barcode: "3017620425035", name: "Nestlé KitKat", brand: "Nestlé", score: "D" },
    { barcode: "5411188102021", name: "Coca-Cola Original", brand: "Coca-Cola", score: "E" },
    { barcode: "8901000108580", name: "Maggi Noodles", brand: "Nestlé", score: "C" },
    { barcode: "0070970474088", name: "Hot Tamales", brand: "Just Born", score: "D" },
    { barcode: "3017620422003", name: "Nescafé Classic", brand: "Nestlé", score: "A" },
    { barcode: "8712100346785", name: "Lays Classic Chips", brand: "PepsiCo", score: "D" },
    { barcode: "3023290003403", name: "Oreo Cookies", brand: "Mondelez", score: "D" },
    { barcode: "4001686009615", name: "Milka Chocolate", brand: "Mondelez", score: "C" },
    { barcode: "8901058000012", name: "Amul Butter", brand: "Amul", score: "C" },
    { barcode: "3175680011305", name: "Pringles Original", brand: "Kellogg's", score: "D" }
];

const searchBtn = document.getElementById("searchBtn");
const searchInput = document.getElementById("searchInput");
const searchMessage = document.getElementById("searchMessage");
const searchResult = document.getElementById("searchResult");
const addForm = document.getElementById("addForm");
const submitBtn = document.getElementById("submitBtn");
const submitMessage = document.getElementById("submitMessage");
const submitResult = document.getElementById("submitResult");
const popularContainer = document.getElementById("popularProducts");

function renderPopularProducts() {
    popularContainer.innerHTML = popularProducts.map(item => `
        <div class="product-card" data-barcode="${item.barcode}">
            <div class="product-card-name">${item.name}</div>
            <div class="product-card-brand">${item.brand}</div>
            <span class="mini-score nutri-${item.score.toLowerCase()}">Score: ${item.score}</span>
        </div>
    `).join("");

    document.querySelectorAll(".product-card").forEach(card => {
        card.addEventListener("click", () => {
            const barcode = card.dataset.barcode;
            searchInput.value = barcode;
            searchProduct(barcode);
            window.scrollTo({ top: searchResult.offsetTop - 20, behavior: "smooth" });
        });
    });
}

async function searchProduct(query) {
    try {
        searchMessage.className = "message info";
        searchMessage.textContent = "🔎 Searching for products...";
        searchResult.classList.add("hidden");

        const trimmedQuery = query.trim();
        const isBarcode = /^\d{13}$/.test(trimmedQuery);
        let product;

        if (isBarcode) {
            const res = await fetch(`${API_BASE}${trimmedQuery}.json`, { headers: HEADERS });
            if (!res.ok) throw new Error("No product found for this barcode");
            const data = await res.json();
            product = data.product;
        } else {
            const url = `${SEARCH_URL}?json=1&search_terms=${encodeURIComponent(trimmedQuery)}&search_fields=product_name&page_size=1`;
            const res = await fetch(url, { headers: HEADERS });
            if (!res.ok) throw new Error("Search failed — please try again");
            const data = await res.json();
            product = data.products?.[0];
        }

        if (!product) throw new Error(`No product matching "${trimmedQuery}" found`);

        const productImage = product.image_front_url || "https://via.placeholder.com/200x200/dcfce7/166534?text=No+Photo+Available";
        const nutriScore = product.nutriscore_grade ? product.nutriscore_grade.toUpperCase() : "N/A";

        searchResult.classList.remove("hidden");
        searchResult.innerHTML = `
            <div class="search-result-layout">
                <img src="${productImage}" alt="${product.product_name || 'Product'}" class="search-product-photo"
                     onerror="this.src='https://via.placeholder.com/200x200/dcfce7/166534?text=No+Photo+Available'">
                <div class="product-details">
                    <h3>${product.product_name || "Unnamed Product"}</h3>
                    <div class="detail-row"><strong>Barcode:</strong> ${product.code || "Unknown"}</div>
                    <div class="detail-row"><strong>Brand:</strong> ${product.brands || "Not listed"}</div>
                    <div class="detail-row"><strong>Category:</strong> ${product.categories || "Not listed"}</div>
                    <div class="detail-row">
                        <span class="score-badge nutri-${nutriScore.toLowerCase()}">Nutri-Score: ${nutriScore}</span>
                    </div>
                    <div class="detail-row"><strong>Ingredients:</strong> ${product.ingredients_text || "Not available"}</div>
                    <div class="detail-row"><strong>Nutrition:</strong> ${product.nutriments?.energy_value || "N/A"} kcal per 100g</div>
                </div>
            </div>
        `;

        searchMessage.textContent = "";
    } catch (err) {
        console.error("Search Error:", err);
        searchMessage.className = "message error";
        searchMessage.textContent = `❌ ${err.message}`;
    }
}

async function submitProduct(e) {
    e.preventDefault();
    submitBtn.disabled = true;
    submitMessage.className = "message info";
    submitMessage.textContent = "⏳ Saving your product...";
    submitResult.classList.add("hidden");

    try {
        const barcode = document.getElementById("barcode").value.trim();
        const name = document.getElementById("productName").value.trim();
        const brand = document.getElementById("brand").value.trim();
        const ingredients = document.getElementById("ingredients").value.trim();

        if (!/^\d{13}$/.test(barcode)) throw new Error("Barcode must be exactly 13 digits long");
        if (!name || !brand) throw new Error("Product name and brand are required fields");

        const formData = new URLSearchParams({
            code: barcode,
            product_name: name,
            brands: brand,
            ingredients_text: ingredients,
            comment: "Submitted for educational school project (Rizal, Philippines)",
            lc: "en",
            user_id: "off",
            password: ""
        });

        const res = await fetch(SUBMIT_URL, {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: formData
        });

        if (!res.ok) throw new Error("Failed to save product — please check your inputs");

        submitMessage.className = "message success";
        submitMessage.textContent = `✅ Product saved successfully!`;
        
        submitResult.classList.remove("hidden");
        submitResult.innerHTML = `
            <h4>📋 Submitted Product Details</h4>
            <div class="detail-row"><strong>Barcode:</strong> ${barcode}</div>
            <div class="detail-row"><strong>Product Name:</strong> ${name}</div>
            <div class="detail-row"><strong>Brand:</strong> ${brand}</div>
            <div class="detail-row"><strong>Ingredients:</strong> ${ingredients || "Not provided"}</div>
            <p style="margin-top:12px; font-size:0.95rem;">🔎 You can now search for this product using the name or barcode above!</p>
        `;

        searchInput.value = barcode;
        addForm.reset();

    } catch (err) {
        console.error("Submit Error:", err);
        submitMessage.className = "message error";
        submitMessage.textContent = `❌ ${err.message}`;
    } finally {
        submitBtn.disabled = false;
    }
}

document.addEventListener("DOMContentLoaded", renderPopularProducts);
searchBtn.addEventListener("click", () => searchProduct(searchInput.value));
searchInput.addEventListener("keydown", (e) => e.key === "Enter" && searchProduct(searchInput.value));
addForm.addEventListener("submit", submitProduct);