/* =====================================================
   CONFIGURATION
===================================================== */

// ⚠️ À remplacer par le vrai numéro WhatsApp du vendeur
// Format international sans + ni espaces
const WHATSAPP_NUMBER = "2250576412313";


/* =====================================================
   PRODUITS DE LA MAQUETTE
===================================================== */

const products = [

    {
        id: 1,
        name: "Poudre de Moringa",
        category: "Poudres",
        price: 5000,
        unit: "100 g",
        icon: "🌿",
        image: "https://cdn.pixabay.com/photo/2021/08/22/09/31/moringa-6564668_1280.jpg", // Illustration Pixabay, pas une photo du conditionnement vendu
        badge: "Bestseller",
        description: "Une poudre végétale de moringa, proposée en format 100 g. Une façon pratique d'intégrer cette plante à vos préparations culinaires."
    },

    {
        id: 2,
        name: "Poudre de Moringa",
        category: "Poudres",
        price: 8500,
        unit: "250 g",
        icon: "🌱",
        image: "https://cdn.pixabay.com/photo/2021/08/22/09/31/moringa-6564668_1280.jpg", // Illustration Pixabay, pas une photo du conditionnement vendu
        badge: "Nouveau",
        description: "Une poudre végétale de moringa en format familial de 250 g, adaptée à une utilisation régulière en cuisine."
    },

    {
        id: 3,
        name: "Huile de Moringa",
        category: "Huiles",
        price: 7500,
        unit: "100 ml",
        icon: "🫒",
        image: "https://cdn.pixabay.com/photo/2020/05/13/09/55/glass-5166844_1280.jpg", // Illustration Pixabay, pas une photo du conditionnement vendu
        badge: "",
        description: "Une huile de moringa en flacon de 100 ml. Consultez l'étiquette du produit pour connaître sa composition et ses conseils d'utilisation."
    },

    {
        id: 4,
        name: "Huile de Moringa",
        category: "Huiles",
        price: 12000,
        unit: "250 ml",
        icon: "🌿",
        image: "https://cdn.pixabay.com/photo/2020/05/13/09/55/glass-5166844_1280.jpg", // Illustration Pixabay, pas une photo du conditionnement vendu
        badge: "",
        description: "Une huile de moringa en format 250 ml. Un format plus généreux pour ceux qui souhaitent disposer d'une plus grande quantité."
    },

    {
        id: 5,
        name: "Infusion Moringa",
        category: "Infusions",
        price: 4500,
        unit: "20 sachets",
        icon: "🍵",
        image: "https://cdn.pixabay.com/photo/2017/05/18/16/33/tea-leaves-2324079_1280.jpg", // Illustration Pixabay, pas une photo du conditionnement vendu
        badge: "Nouveau",
        description: "Une infusion au moringa présentée en boîte de 20 sachets, pratique pour préparer une tasse à tout moment de la journée."
    },

    {
        id: 6,
        name: "Thé Moringa Nature",
        category: "Infusions",
        price: 6000,
        unit: "50 g",
        icon: "🍃",
        image: "https://cdn.pixabay.com/photo/2017/05/18/16/33/tea-leaves-2324079_1280.jpg", // Illustration Pixabay, pas une photo du conditionnement vendu
        badge: "",
        description: "Un thé au moringa nature en format 50 g. À préparer selon les indications figurant sur l'emballage."
    },

    {
        id: 7,
        name: "Pack Découverte",
        category: "Poudres",
        price: 15000,
        unit: "3 produits",
        icon: "🎁",
        image: "https://cdn.pixabay.com/photo/2021/08/22/09/31/moringa-6564668_1280.jpg", // Illustration Pixabay, pas une photo du conditionnement vendu
        badge: "Populaire",
        description: "Un pack découverte réunissant 3 produits. Le contenu exact du pack sera à confirmer auprès de la boutique."
    },

    {
        id: 8,
        name: "Moringa Premium",
        category: "Poudres",
        price: 10000,
        unit: "300 g",
        icon: "🌿",
        image: "https://cdn.pixabay.com/photo/2021/08/22/09/31/moringa-6564668_1280.jpg", // Illustration Pixabay, pas une photo du conditionnement vendu
        badge: "",
        description: "Un produit Moringa Premium proposé en format 300 g. Consultez l'emballage pour les détails sur sa composition."
    }

];


/* =====================================================
   VARIABLES
===================================================== */

let cart = JSON.parse(
    localStorage.getItem("moringa-cart") || "[]"
);

let activeCategory = "Tous";

let lastAddedProductId = null;
let cartToastTimeout = null;

/*
    Empêche la page derrière les panneaux et fenêtres
    de défiler, tout en conservant le défilement interne.
*/
let lockedScrollY = null;

function updateScrollLock() {
    const shouldLock =
        $("#cartPanel").classList.contains("open") ||
        $("#productModal").classList.contains("show") ||
        $("#checkoutModal").classList.contains("show");

    if (shouldLock && lockedScrollY === null) {
        lockedScrollY = window.scrollY;
        document.body.style.setProperty(
            "--scroll-lock-top",
            `-${lockedScrollY}px`
        );
        document.body.classList.add("scroll-locked");
        return;
    }

    if (!shouldLock && lockedScrollY !== null) {
        const previousScrollY = lockedScrollY;
        lockedScrollY = null;
        document.body.classList.remove("scroll-locked");
        document.body.style.removeProperty("--scroll-lock-top");
        window.scrollTo(0, previousScrollY);
    }
}



/* =====================================================
   OUTILS
===================================================== */

const $ = (selector) =>
    document.querySelector(selector);


const money = (number) =>
    new Intl.NumberFormat("fr-FR")
        .format(number) + " FCFA";


const saveCart = () => {

    localStorage.setItem(
        "moringa-cart",
        JSON.stringify(cart)
    );

};


const cartCount = () => {

    return cart.reduce(
        (total, item) => total + item.qty,
        0
    );

};

/* Petit retour visuel quand un article rejoint le panier. */
function showCartToast(product) {
    let toast = $("#cartToast");

    if (!toast) {
        toast = document.createElement("div");
        toast.id = "cartToast";
        toast.className = "cart-toast";
        toast.setAttribute("role", "status");
        toast.setAttribute("aria-live", "polite");
        document.body.append(toast);
    }

    toast.textContent = product.name + " ajouté au panier";
    toast.classList.remove("is-visible");
    void toast.offsetWidth;
    toast.classList.add("is-visible");

    window.clearTimeout(cartToastTimeout);
    cartToastTimeout = window.setTimeout(() => {
        toast.classList.remove("is-visible");
    }, 2200);
}

function animateCartCount() {
    const badge = $("#cartCount");
    badge.classList.remove("cart-count-bump");
    void badge.offsetWidth;
    badge.classList.add("cart-count-bump");
}

/* Confirme brièvement l'ajout directement sur le bouton du produit. */
const addButtonTimeouts = new WeakMap();

function showAddedButtonFeedback(button) {
    const originalLabel = button.dataset.originalLabel || button.textContent.trim();
    button.dataset.originalLabel = originalLabel;
    button.textContent = "Ajouté ✓";
    button.classList.add("is-added");

    window.clearTimeout(addButtonTimeouts.get(button));
    const timeout = window.setTimeout(() => {
        button.textContent = originalLabel;
        button.classList.remove("is-added");
        addButtonTimeouts.delete(button);
    }, 1400);

    addButtonTimeouts.set(button, timeout);
}


const cartTotal = () => {

    return cart.reduce(
        (total, item) =>
            total + item.price * item.qty,
        0
    );

};


/* =====================================================
   ANIMATION AU SCROLL
===================================================== */

const revealObserver =
    new IntersectionObserver(

        (entries, observer) => {

            entries.forEach(entry => {

                if (entry.isIntersecting) {

                    entry.target.classList.add(
                        "visible"
                    );

                    observer.unobserve(
                        entry.target
                    );

                }

            });

        },

        {
            threshold: 0.15
        }

    );


/*
    Active les animations sur les éléments
    déjà présents dans le HTML.
*/

function initScrollAnimations() {

    document
        .querySelectorAll(
            ".reveal, .reveal-left, .reveal-right"
        )
        .forEach(element => {

            revealObserver.observe(element);

        });

}


/* =====================================================
   AFFICHER LES PRODUITS
===================================================== */

function renderProducts() {

    const search =
        $("#searchInput")
            .value
            .toLowerCase()
            .trim();


    const filteredProducts =
        products.filter(product => {

            const matchesCategory =
                activeCategory === "Tous" ||
                product.category === activeCategory;


            const searchableText = [
                product.name,
                product.category,
                product.unit,
                product.description
            ].join(" ").toLowerCase();

            const matchesSearch =
                searchableText.includes(search);


            return (
                matchesCategory &&
                matchesSearch
            );

        });


    if (filteredProducts.length === 0) {

        $("#productGrid").innerHTML = `
            <div class="empty-results">
                <span class="empty-results-icon" aria-hidden="true">⌕</span>
                <h3>Aucun produit trouvé</h3>
                <p>Essayez un autre mot-clé ou réinitialisez les filtres.</p>
                <button class="empty-results-reset" type="button" id="resetProductSearch">
                    Voir tous les produits
                </button>
            </div>
        `;

        $("#resetProductSearch").addEventListener("click", () => {
            $("#searchInput").value = "";
            activeCategory = "Tous";

            document.querySelectorAll(".filter").forEach(button => {
                button.classList.toggle("active", button.dataset.category === "Tous");
            });

            renderProducts();
        });

        return;

    }


    /*
        Génération des cartes produits
    */

    $("#productGrid").innerHTML =

        filteredProducts.map(
            (product, index) => `

            <article
                class="product-card reveal"
                data-open-product="${product.id}"
                tabindex="0"
                role="group"
                aria-label="Découvrir ${product.name}, ${product.unit}, ${money(product.price)}"
                style="--animation-delay: ${index * 0.08}s;"
            >

                ${
                    product.badge
                    ?
                    `
                    <span class="badge">
                        ${product.badge}
                    </span>
                    `
                    :
                    ""
                }


                <div class="product-img ${product.image ? "has-image" : "is-placeholder"}">

                    ${product.image
                        ? `<img src="${product.image}" alt="Illustration de ${product.name} — ${product.unit}" loading="lazy">`
                        : `<span class="product-placeholder" aria-hidden="true">${product.icon}</span>`
                    }

                </div>


                <div class="product-info">

                    <small>

                        ${product.category}

                        •

                        ${product.unit}

                    </small>


                    <h3>

                        ${product.name}

                    </h3>


                    <div class="price">

                        ${money(product.price)}

                    </div>


                    <button
                        class="add-btn"
                        data-add="${product.id}"
                    >

                        Ajouter au panier

                    </button>

                    <button
                        class="details-btn"
                        type="button"
                        data-details="${product.id}"
                    >
                        Voir les détails
                    </button>

                </div>

            </article>

        `

        ).join("");


    /*
        Toute la carte ouvre la fiche produit.
        Les boutons conservent leurs actions propres.
    */
    document
        .querySelectorAll("#productGrid [data-open-product]")
        .forEach(card => {
            card.addEventListener("click", event => {
                if (event.target.closest("button, a, input")) return;
                showProductDetails(Number(card.dataset.openProduct));
            });

            card.addEventListener("keydown", event => {
                if (event.target !== card) return;
                if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    showProductDetails(Number(card.dataset.openProduct));
                }
            });
        });

    /*
        Observer les nouvelles cartes
        pour déclencher leur animation.
    */

    document
        .querySelectorAll(
            "#productGrid .reveal"
        )
        .forEach(card => {

            card.style.transitionDelay =
                card.style
                    .getPropertyValue(
                        "--animation-delay"
                    );

            revealObserver.observe(card);

        });


    /*
        Ouvrir la fiche détaillée du produit
    */
    document
        .querySelectorAll("[data-details]")
        .forEach(button => {
            button.addEventListener("click", () => {
                showProductDetails(Number(button.dataset.details));
            });
        });

    /*
        Boutons Ajouter au panier
    */

    document
        .querySelectorAll("#productGrid [data-add]")
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    addToCart(
                        Number(
                            button.dataset.add
                        )
                    );

                    showAddedButtonFeedback(button);

                }
            );

        });

}


/* =====================================================
   FICHE DÉTAILLÉE DU PRODUIT
===================================================== */

function showProductDetails(productId) {
    const product = products.find(item => item.id === productId);
    if (!product) return;

    const modal = $("#productModal");
    $("#productModalImage").src = product.image;
    $("#productModalImage").alt = `Illustration de ${product.name}`;
    $("#productModalCategory").textContent = product.category;
    $("#productModalName").textContent = product.name;
    $("#productModalUnit").textContent = product.unit;
    $("#productModalPrice").textContent = money(product.price);
    $("#productModalDescription").textContent = product.description;
    $("#productModalAdd").dataset.add = product.id;
    modal.classList.add("show");
    modal.setAttribute("aria-hidden", "false");
    updateScrollLock();
}

function closeProductDetails() {
    const modal = $("#productModal");
    modal.classList.remove("show");
    modal.setAttribute("aria-hidden", "true");
    updateScrollLock();
}

$("#closeProductModal").onclick = closeProductDetails;
$("#productModal").addEventListener("click", event => {
    if (event.target.id === "productModal") closeProductDetails();
});
$("#productModalAdd").onclick = event => {
    const id = Number(event.currentTarget.dataset.add);
    closeProductDetails();
    addToCart(id);
};

document.addEventListener("keydown", event => {
    if (event.key === "Escape") closeProductDetails();
});


/* =====================================================
   AJOUTER AU PANIER
===================================================== */

function addToCart(productId) {

    const product =
        products.find(
            product =>
                product.id === productId
        );


    if (!product) {

        return;

    }


    const existing =
        cart.find(
            item =>
                item.id === productId
        );


    if (existing) {

        existing.qty++;

    }

    else {

        cart.push({

            ...product,

            qty: 1

        });

    }


    lastAddedProductId = productId;
    saveCart();
    renderCart();
    animateCartCount();
    showCartToast(product);

}


/* =====================================================
   AFFICHER LE PANIER
===================================================== */

function renderCart() {

    $("#cartCount").textContent =
        cartCount();


    $("#cartTotal").textContent =
        money(cartTotal());


    $("#cartEmpty").style.display =
        cart.length
        ? "none"
        : "block";


    $("#cartItems").innerHTML =

        cart.map(item => `

            <div class="cart-row ${item.id === lastAddedProductId ? "cart-row-added" : ""}">

                <div class="cart-thumb">

                    ${item.icon}

                </div>


                <div>

                    <strong>

                        ${item.name}

                    </strong>


                    <small>

                        ${money(item.price)}

                        •

                        ${item.unit}

                    </small>


                    <div class="qty">

                        <button
                            data-minus="${item.id}"
                        >

                            −

                        </button>


                        <b>

                            ${item.qty}

                        </b>


                        <button
                            data-plus="${item.id}"
                        >

                            +

                        </button>

                    </div>

                </div>


                <button
                    class="remove"
                    data-remove="${item.id}"
                >

                    Suppr.

                </button>

            </div>

        `).join("");

    lastAddedProductId = null;


    /*
        Boutons -
    */

    document
        .querySelectorAll("[data-minus]")
        .forEach(button => {

            button.onclick = () => {

                changeQuantity(
                    Number(
                        button.dataset.minus
                    ),
                    -1
                );

            };

        });


    /*
        Boutons +
    */

    document
        .querySelectorAll("[data-plus]")
        .forEach(button => {

            button.onclick = () => {

                changeQuantity(
                    Number(
                        button.dataset.plus
                    ),
                    1
                );

            };

        });


    /*
        Boutons supprimer
    */

    document
        .querySelectorAll("[data-remove]")
        .forEach(button => {

            button.onclick = () => {

                removeFromCart(
                    Number(
                        button.dataset.remove
                    )
                );

            };

        });

}


/* =====================================================
   MODIFIER QUANTITÉ
===================================================== */

function changeQuantity(
    productId,
    difference
) {

    const item =
        cart.find(
            item =>
                item.id === productId
        );


    if (!item) {

        return;

    }


    item.qty += difference;


    if (item.qty <= 0) {

        cart =
            cart.filter(
                item =>
                    item.id !== productId
            );

    }


    saveCart();

    renderCart();

}


/* =====================================================
   SUPPRIMER
===================================================== */

function removeFromCart(productId) {

    cart =
        cart.filter(
            item =>
                item.id !== productId
        );


    saveCart();

    renderCart();

}


/* =====================================================
   OUVRIR / FERMER PANIER
===================================================== */

function openCart() {

    $("#cartPanel")
        .classList
        .add("open");

    updateScrollLock();


    $("#overlay")
        .classList
        .add("show");

}


function closeCart() {

    $("#cartPanel")
        .classList
        .remove("open");

    updateScrollLock();


    $("#overlay")
        .classList
        .remove("show");

}


$("#cartBtn").onclick =
    openCart;


$("#closeCart").onclick =
    closeCart;


$("#overlay").onclick =
    closeCart;


/* =====================================================
   CHECKOUT
===================================================== */

$("#checkoutBtn").onclick = () => {

    if (cart.length === 0) {

        alert(
            "Votre panier est vide."
        );

        return;

    }


    $("#checkoutModal")
        .classList
        .add("show");

    updateScrollLock();

};


/* =====================================================
   FERMER MODAL
===================================================== */

$("#closeModal").onclick = () => {

    $("#checkoutModal")
        .classList
        .remove("show");

    updateScrollLock();

};


/* =====================================================
   ENREGISTREMENT DE LA COMMANDE ET CONTACT WHATSAPP
===================================================== */

$("#checkoutForm").onsubmit = (event) => {
    event.preventDefault();

    if (cart.length === 0) {
        alert("Votre panier est vide.");
        return;
    }

    const name = $("#customerName").value.trim();
    const phone = $("#customerPhone").value.trim();
    const city = $("#customerCity").value.trim();
    const country = $("#customerCountry").value.trim();
    const address = $("#customerAddress").value.trim();
    const email = $("#customerEmail").value.trim();
    const paymentMethod = document.querySelector('input[name="paymentMethod"]:checked')?.value || "Espèces à la livraison";

    const now = new Date();
    const year = now.getFullYear();
    const counter = Number(localStorage.getItem("moringa-order-counter") || "0") + 1;
    localStorage.setItem("moringa-order-counter", String(counter));
    const reference = "MOR-" + year + "-" + String(counter).padStart(5, "0");
    const total = cartTotal();
    const items = cart.map(item => ({
        id: item.id,
        name: item.name,
        quantity: item.qty,
        price: item.price,
        subtotal: item.price * item.qty
    }));

    const order = {
        id: reference,
        customer: name,
        phone,
        city,
        country,
        address,
        email,
        items,
        total,
        createdAt: now.toISOString(),
        status: "Reçue",
        paymentMethod,
        paymentStatus: "À encaisser",
        history: [{ type: "Commande", value: "Commande enregistrée", at: now.toISOString() }],
        channel: "Boutique en ligne"
    };

    const orders = JSON.parse(localStorage.getItem("moringa-demo-orders") || "[]");
    orders.unshift(order);
    localStorage.setItem("moringa-demo-orders", JSON.stringify(orders));

    const clients = JSON.parse(localStorage.getItem("moringa-demo-clients") || "[]");
    const normalizedPhone = value => String(value || "").replace(/\D/g, "");
    const existingClient = clients.find(client => normalizedPhone(client.phone) === normalizedPhone(phone));
    if (existingClient) {
        existingClient.name = name;
        existingClient.orders = Number(existingClient.orders || 0) + 1;
        existingClient.total = Number(existingClient.total || 0) + total;
    } else {
        clients.push({ name, phone, orders: 1, total });
    }
    localStorage.setItem("moringa-demo-clients", JSON.stringify(clients));

    const productLines = items.map(item =>
        "• " + item.name + " × " + item.quantity + " — " + money(item.subtotal)
    ).join("\n");

    const message = `Bonjour Les Vertus de Moringa,

Je souhaite confirmer la commande ${reference}.

PRODUITS
${productLines}

TOTAL : ${money(total)}
MODE DE PAIEMENT : ${paymentMethod}

CLIENT
Nom : ${name}
Téléphone : ${phone}
Ville : ${city}
Pays : ${country}
Adresse : ${address}
Email : ${email || "Non renseigné"}

Merci.`;

    const whatsappURL = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(message);
    window.open(whatsappURL, "_blank", "noopener");

    alert("Votre commande " + reference + " a été enregistrée. Conservez cette référence pour suivre votre commande.");
    cart.length = 0;
    localStorage.setItem("moringa-cart", JSON.stringify(cart));
    renderCart();
    $("#checkoutModal").classList.remove("show");
    updateScrollLock();
};
 
/* =====================================================
   FILTRES
===================================================== */

document
    .querySelectorAll(".filter")
    .forEach(button => {

        button.onclick = () => {

            document
                .querySelectorAll(".filter")
                .forEach(btn =>
                    btn.classList.remove(
                        "active"
                    )
                );


            button.classList.add(
                "active"
            );


            activeCategory =
                button.dataset.category;


            renderProducts();

        };

    });


/* =====================================================
   RECHERCHE
===================================================== */

$("#searchInput").oninput =
    renderProducts;


/* =====================================================
   MENU MOBILE
===================================================== */

$("#menuBtn").onclick = () => {

    $("#nav")
        .classList
        .toggle("open");

};


document
    .querySelectorAll(".nav a")
    .forEach(link => {

        link.onclick = () => {

            $("#nav")
                .classList
                .remove("open");

        };

    });


/* =====================================================
   MODE SOMBRE
===================================================== */

$("#themeBtn").onclick = () => {

    document.body
        .classList
        .toggle("dark");


    const isDark =
        document.body
            .classList
            .contains("dark");


    $("#themeBtn").textContent =
        isDark
        ? "☀"
        : "☾";


    localStorage.setItem(
        "moringa-theme",
        isDark
        ? "dark"
        : "light"
    );

};


/*
    Restaurer le thème
*/

if (
    localStorage.getItem(
        "moringa-theme"
    ) === "dark"
) {

    document.body
        .classList
        .add("dark");


    $("#themeBtn").textContent =
        "☀";

}


/* =====================================================
   CONTACT WHATSAPP
===================================================== */

$("#contactWhatsapp").href =
    `https://wa.me/${WHATSAPP_NUMBER}` +
    `?text=${encodeURIComponent(
        "Bonjour Les Vertus de Moringa 👋 J'aimerais avoir des informations sur vos produits."
    )}`;


/* =====================================================
   INITIALISATION
===================================================== */

renderProducts();

renderCart();

initScrollAnimations();