
// ADD-ONS

const addons = [
    { name: "Extra Cheese", price: 30 },
    { name: "Extra Pepperoni", price: 25 },
    { name: "Mushrooms", price: 15 },
    { name: "Olives", price: 20 },
    { name: "Jalapeños", price: 20 },
    { name: "Extra Sauce", price: 15 }
];

let selectedPizza = null;
let quantity = 1;
let cart = [];

const $ = id => document.getElementById(id);

function money(amount) {
    return "₱" + amount.toLocaleString("en-PH");
}

// GET PIZZA INFORMATION FROM HTML

function getPizzaInformation(card) {
    return {
        id: card.dataset.id,
        name: card.dataset.name,
        price: Number(card.dataset.price),
        origin: card.dataset.origin,
        ingredients: card.dataset.ingredients,
        description: card.dataset.description,
        image: card.querySelector(".pizza-photo img").src
    };
}

// OPEN CUSTOMIZATION MODAL

function openPizza(card) {
    selectedPizza = getPizzaInformation(card);
    quantity = 1;

    $("modalName").textContent = selectedPizza.name;

    $("modalDescription").textContent =
        "Origin: " + selectedPizza.origin +
        " | " + selectedPizza.ingredients;

    $("basePrice").textContent =
        "Base price: " + money(selectedPizza.price);

    // USE THE PICTURE FROM THE HTML PIZZA CARD
    $("modalImage").src = selectedPizza.image;
    $("modalImage").alt = selectedPizza.name;

    $("quantity").textContent = quantity;

    // DISPLAY ADD-ONS
    $("addonList").innerHTML = addons.map((addon, index) => `
        <label class="addon">
            <span>
                <input type="checkbox" data-addon="${index}">
                ${addon.name}
            </span>

            <strong>+${money(addon.price)}</strong>
        </label>
    `).join("");

    $("addonList").querySelectorAll("input").forEach(input => {
        input.addEventListener("change", updatePrice);
    });

    $("pizzaOverlay").classList.add("open");

    updatePrice();
}

// CONNECT CUSTOMIZE BUTTONS TO HTML PIZZA CARDS

document.querySelectorAll(".pizza-card").forEach(card => {
    card.querySelector(".customize").addEventListener("click", () => {
        openPizza(card);
    });
});

// GET SELECTED ADD-ONS

function getSelectedAddons() {
    return [
        ...$("addonList").querySelectorAll("input:checked")
    ].map(input => addons[Number(input.dataset.addon)]);
}

// AUTOMATIC PRICE CALCULATION

function updatePrice() {
    if (!selectedPizza) return;

    const extraPrice = getSelectedAddons().reduce(
        (total, addon) => total + addon.price,
        0
    );

    const total = (selectedPizza.price + extraPrice) * quantity;

    $("modalTotal").textContent = money(total);
}

// QUANTITY BUTTONS

$("plus").addEventListener("click", () => {
    quantity++;
    $("quantity").textContent = quantity;
    updatePrice();
});

$("minus").addEventListener("click", () => {
    if (quantity > 1) {
        quantity--;
        $("quantity").textContent = quantity;
        updatePrice();
    }
});

// ADD PIZZA TO CART

$("addPizza").addEventListener("click", () => {
    if (!selectedPizza) return;

    const extras = getSelectedAddons();

    const unitPrice = selectedPizza.price +
        extras.reduce((total, addon) => total + addon.price, 0);

    cart.push({
        id: Date.now(),
        pizza: selectedPizza,
        addons: extras,
        quantity: quantity,
        total: unitPrice * quantity
    });

    closeModal("pizzaOverlay");

    displayCart();

    showToast("Pizza added to your bag!");
});

// DISPLAY CART

function displayCart() {
    const total = cart.reduce(
        (sum, item) => sum + item.total,
        0
    );

    const count = cart.reduce(
        (sum, item) => sum + item.quantity,
        0
    );

    $("cartCount").textContent = count;
    $("cartTotal").textContent = money(total);

    if (cart.length === 0) {
        $("cartItems").innerHTML = "<p>Your bag is empty.</p>";
        return;
    }

    $("cartItems").innerHTML = cart.map(item => `
        <div class="cart-row">

            <div>
                <strong>
                    ${item.quantity} × ${item.pizza.name}
                </strong>

                <small>
                    ${item.addons.map(addon => addon.name).join(", ")
                    || "No extra toppings"}
                </small>
            </div>

            <div>
                <strong>${money(item.total)}</strong>

                <br>

                <button class="remove"
                    onclick="removeItem(${item.id})">
                    Remove
                </button>
            </div>

        </div>
    `).join("");
}

// REMOVE ITEM

function removeItem(id) {
    cart = cart.filter(item => item.id !== id);
    displayCart();
}

// OPEN CART

$("openCart").addEventListener("click", () => {
    $("cartOverlay").classList.add("open");
});

// CLOSE MODALS

document.querySelectorAll("[data-close]").forEach(button => {
    button.addEventListener("click", () => {
        closeModal(button.dataset.close);
    });
});

function closeModal(id) {
    $(id).classList.remove("open");
}

// CLOSE WHEN CLICKING OUTSIDE MODAL

document.querySelectorAll(".overlay").forEach(overlay => {
    overlay.addEventListener("click", event => {
        if (event.target === overlay) {
            closeModal(overlay.id);
        }
    });
});

// CHECKOUT

$("checkout").addEventListener("click", () => {
    if (cart.length === 0) {
        showToast("Your bag is empty!");
        return;
    }

    const payment = document.querySelector(
        'input[name="payment"]:checked'
    ).value;
    
    cart = [];
    
    displayCart();

    closeModal("cartOverlay");


    showToast(payment + " selected! Order placed successfully! Thank you for ordering.");
});

// TOAST MESSAGE

function showToast(message) {
    $("toast").textContent = message;
    $("toast").classList.add("show");

    setTimeout(() => {
        $("toast").classList.remove("show");
    }, 2500);
}

// SWITCH BETWEEN HOME AND MENU

function showMenu() {
    $("homePage").style.display = "none";
    $("menuPage").style.display = "block";

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

function showHome() {
    $("menuPage").style.display = "none";
    $("homePage").style.display = "block";

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// ABOUT NAVIGATION

function showAbout() {
    showHome();

    setTimeout(() => {
        $("about").scrollIntoView({
            behavior: "smooth"
        });
    }, 100);
}

// INITIALIZE

displayCart();
