(() => {
"use strict";

const $ = (selector, root = document) => root.querySelector(selector);
const page = document.body.dataset.page || "dashboard";
const money = value => new Intl.NumberFormat("fr-FR").format(Number(value) || 0) + " FCFA";
const read = (key, fallback = []) => {
    try { return JSON.parse(localStorage.getItem("moringa-demo-" + key)) ?? fallback; }
    catch { return fallback; }
};
const write = (key, value) => localStorage.setItem("moringa-demo-" + key, JSON.stringify(value));
const escapeHtml = value => String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[char]));
const formatDate = value => {
    if (!value) return "—";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return escapeHtml(value);
    return new Intl.DateTimeFormat("fr-FR", {
        day: "2-digit", month: "2-digit", year: "numeric",
        hour: "2-digit", minute: "2-digit", hour12: false
    }).format(date);
};
const normalizePhone = value => String(value || "").replace(/\D/g, "");
const paymentMethods = ["Espèces à la livraison", "Orange Money", "MTN MoMo", "Moov Money", "Wave"];
const orderStatuses = ["Reçue", "Confirmée", "En préparation", "En livraison", "Livrée", "Annulée"];
const paymentStatuses = ["À encaisser", "Payé", "Remboursé"];

const seed = () => {
    if (!localStorage.getItem("moringa-demo-products")) write("products", [
        { id: 1, name: "Poudre de Moringa", category: "Poudres", price: 5000, stock: 24, unit: "100 g", active: true },
        { id: 2, name: "Huile de Moringa", category: "Huiles", price: 7500, stock: 12, unit: "100 ml", active: true },
        { id: 3, name: "Infusion Moringa", category: "Infusions", price: 4500, stock: 18, unit: "20 sachets", active: true },
        { id: 4, name: "Pack Découverte", category: "Packs", price: 15000, stock: 7, unit: "3 produits", active: true }
    ]);
    if (!localStorage.getItem("moringa-demo-categories")) write("categories", [
        "Poudres", "Huiles", "Infusions", "Packs"
    ].map((name, index) => ({ id: index + 1, name, description: "", active: true })));
    if (!localStorage.getItem("moringa-demo-orders")) write("orders", []);
    if (!localStorage.getItem("moringa-demo-clients")) write("clients", []);
    if (!localStorage.getItem("moringa-demo-zones")) write("zones", []);
    const savedCategories = read("categories");
    if (savedCategories.some(category => category.description === "Catégorie de démonstration")) {
        write("categories", savedCategories.map(category => ({
            ...category,
            description: category.description === "Catégorie de démonstration" ? "" : category.description
        })));
    }
    const savedOrders = read("orders");
    if (savedOrders.some(order => !order.createdAt)) {
        write("orders", savedOrders.filter(order => order.createdAt));
    }
};

const navigation = [
    ["dashboard", "Vue d’ensemble", "⌂", "index.html"],
    ["products", "Produits", "▦", "produits.html"],
    ["categories", "Catégories", "◇", "categories.html"],
    ["orders", "Commandes", "▤", "commandes.html"],
    ["customers", "Clients", "♙", "clients.html"],
    ["payments", "Paiements", "◈", "paiements.html"],
    ["delivery", "Livraison", "⇢", "livraisons.html"],
    ["settings", "Paramètres", "⚙", "parametres.html"]
];
const pageTitles = {
    dashboard: ["Tableau de bord", "Retrouvez les principaux indicateurs de votre boutique."],
    products: ["Produits", "Gérez les produits proposés dans votre boutique."],
    categories: ["Catégories", "Classez les produits pour faciliter la navigation des clients."],
    orders: ["Commandes", "Consultez les commandes et mettez à jour leur avancement."],
    customers: ["Clients", "Consultez les coordonnées et l’historique des clients."],
    payments: ["Paiements", "Suivez les sommes à encaisser et les paiements reçus."],
    delivery: ["Livraison", "Définissez les zones desservies et les frais associés."],
    settings: ["Paramètres", "Gérez les coordonnées et les informations de votre boutique."]
};

const shell = () => {
    const active = navigation.find(item => item[0] === page) || navigation[0];
    document.body.innerHTML = `
        <div class="admin-shell">
            <aside class="sidebar">
                <a class="brand" href="index.html">
                    <span class="brand-mark">🌿</span>
                    <span><strong>Les Vertus</strong><small>Administration</small></span>
                </a>
                <div class="nav-label">Gestion de la boutique</div>
                <nav class="admin-nav">${navigation.map(item =>
                    '<a class="' + (item[0] === page ? "active" : "") + '" href="' + item[3] + '"><span class="nav-icon">' + item[2] + '</span>' + item[1] + '</a>'
                ).join("")}</nav>
                <div class="sidebar-bottom">
                    <div class="profile"><span class="avatar">A</span><span><strong>Administrateur</strong><small>Gestion de la boutique</small></span></div>
                    <a class="logout" href="../index.html" style="display:block;margin-top:14px">←　Voir la boutique</a>
                    <button class="logout" id="logout">↗　Se déconnecter</button>
                </div>
            </aside>
            <div class="main">
                <header class="topbar">
                    <span class="crumb">Administration　/　${active[1]}</span>
                    <div class="topbar-right"><span class="top-user">Les Vertus de Moringa</span></div>
                </header>
                <main class="content">
                    <div class="page-head">
                        <div><span class="eyebrow">LES VERTUS DE MORINGA</span><h1>${pageTitles[page][0]}</h1><p>${pageTitles[page][1]}</p></div>
                        <div id="head-action"></div>
                    </div>
                    <div id="page-content"></div>
                </main>
            </div>
            <div class="modal-backdrop" id="modal"><section class="modal" role="dialog" aria-modal="true"><div id="modal-content"></div></section></div>
        </div>`;
    $("#logout").onclick = () => {
        localStorage.removeItem("moringa-demo-auth");
        location.href = "connexion.html";
    };
};

const emptyState = (icon, title, description) =>
    '<div class="empty-state"><div style="font-size:28px">' + icon + '</div><strong>' + title + '</strong>' + description + '</div>';
const statusClass = status => {
    if (status === "Livrée" || status === "Payé" || status === "Confirmée") return "delivered";
    if (status === "Annulée" || status === "Remboursé" || status === "Masqué") return "cancelled";
    if (status === "En préparation" || status === "En livraison") return "processing";
    return "pending";
};
const table = (headers, rows) =>
    '<div class="panel"><div class="table-wrap"><table><thead><tr>' +
    headers.map(header => "<th>" + header + "</th>").join("") +
    "</tr></thead><tbody>" + rows + "</tbody></table></div></div>";
const openModal = html => { $("#modal-content").innerHTML = html; $("#modal").classList.add("open"); };
const closeModal = () => $("#modal").classList.remove("open");

const renderDashboard = () => {
    const products = read("products");
    const orders = read("orders").slice().sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    const clients = read("clients");
    const activeOrders = orders.filter(order => order.status !== "Annulée");
    const toCollect = orders.filter(order => order.paymentStatus !== "Payé" && order.paymentStatus !== "Remboursé" && order.status !== "Annulée")
        .reduce((sum, order) => sum + Number(order.total || 0), 0);
    const recent = orders.slice(0, 6).map(order =>
        '<tr><td><strong>' + escapeHtml(order.id) + '</strong></td><td>' + escapeHtml(order.customer) +
        '</td><td>' + formatDate(order.createdAt) + '</td><td>' + money(order.total) +
        '</td><td><span class="status ' + statusClass(order.status) + '">' + escapeHtml(order.status) + '</span></td></tr>'
    ).join("");
    $("#page-content").innerHTML = `
        <div class="stats-grid">
            <article class="stat-card"><div class="stat-top">Commandes reçues <span class="stat-icon">▤</span></div><div class="stat-value">${orders.length}</div><div class="stat-note">Toutes périodes confondues</div></article>
            <article class="stat-card"><div class="stat-top">Montant des commandes <span class="stat-icon">◈</span></div><div class="stat-value" style="font-size:22px">${money(activeOrders.reduce((sum, order) => sum + Number(order.total || 0), 0))}</div><div class="stat-note">Hors commandes annulées</div></article>
            <article class="stat-card"><div class="stat-top">À encaisser <span class="stat-icon">₣</span></div><div class="stat-value" style="font-size:22px">${money(toCollect)}</div><div class="stat-note">Paiements non encore confirmés</div></article>
            <article class="stat-card"><div class="stat-top">Produits visibles <span class="stat-icon">▦</span></div><div class="stat-value">${products.filter(product => product.active).length}</div><div class="stat-note">${products.length} produit(s) au catalogue</div></article>
        </div>
        <section class="panel">
            <div class="panel-head"><div><h2>Commandes récentes</h2><p>Date, heure et état des dernières commandes</p></div><a class="text-link" href="commandes.html">Toutes les commandes →</a></div>
            ${recent ? table(["Référence", "Client", "Date et heure", "Montant", "État"], recent) : emptyState("▤", "Aucune commande pour le moment", "Les nouvelles commandes apparaîtront ici.")}
        </section>
        <div class="dashboard-grid">
            <section class="panel"><div class="panel-head"><div><h2>Accès rapides</h2><p>Les actions courantes</p></div></div>
                <div class="quick-list">
                    <a class="quick-item" href="produits.html"><span class="quick-icon">＋</span><span><strong>Ajouter un produit</strong><small>Compléter le catalogue</small></span></a>
                    <a class="quick-item" href="commandes.html"><span class="quick-icon">▤</span><span><strong>Consulter les commandes</strong><small>Suivre leur avancement</small></span></a>
                    <a class="quick-item" href="livraisons.html"><span class="quick-icon">⇢</span><span><strong>Gérer les livraisons</strong><small>Zones et frais de livraison</small></span></a>
                    <a class="quick-item" href="parametres.html"><span class="quick-icon">⚙</span><span><strong>Paramètres</strong><small>Coordonnées de la boutique</small></span></a>
                </div>
            </section>
            <section class="panel"><div class="panel-head"><div><h2>Activité</h2><p>État actuel de la boutique</p></div></div>
                <div class="quick-list">
                    <div class="quick-item"><span class="quick-icon">♙</span><span><strong>${clients.length} client(s)</strong><small>Clients enregistrés</small></span></div>
                    <div class="quick-item"><span class="quick-icon">◈</span><span><strong>${orders.filter(order => order.paymentStatus === "Payé").length} paiement(s) reçu(s)</strong><small>Confirmés par l’administration</small></span></div>
                    <div class="quick-item"><span class="quick-icon">⌁</span><span><strong>${orders.filter(order => order.status === "En livraison").length} livraison(s) en cours</strong><small>Commandes en route vers les clients</small></span></div>
                </div>
            </section>
        </div>`;
};

const renderProducts = () => {
    const products = read("products");
    $("#head-action").innerHTML = '<button class="btn btn-primary" id="add-product">＋ Ajouter un produit</button>';
    const rows = products.map(product =>
        '<tr><td><div class="product-cell"><span class="thumb">' +
        (product.image ? '<img src="' + escapeHtml(product.image) + '" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:8px">' : '🌿') +
        '</span><span><strong>' + escapeHtml(product.name) + '</strong><small>' + escapeHtml(product.unit || "") +
        '</small></span></div></td><td>' + escapeHtml(product.category) + '</td><td>' + money(product.price) +
        '</td><td>' + Number(product.stock || 0) + '</td><td><span class="status ' +
        (product.active ? "delivered" : "cancelled") + '">' + (product.active ? "Visible" : "Masqué") +
        '</span></td><td><button class="action-btn" data-edit="' + product.id + '">Modifier</button><button class="action-btn delete" data-delete="' + product.id + '">Supprimer</button></td></tr>'
    ).join("");
    $("#page-content").innerHTML =
        '<div class="toolbar"><input class="search" id="table-search" placeholder="Rechercher un produit..."><span style="color:var(--muted);font-size:11px">' +
        products.length + ' produit(s)</span></div>' +
        (rows ? table(["Produit", "Catégorie", "Prix", "Stock", "Disponibilité", "Actions"], rows) : emptyState("▦", "Aucun produit", "Ajoutez votre premier produit au catalogue."));
    $("#add-product").onclick = () => productForm();
    document.querySelectorAll("[data-edit]").forEach(button => button.onclick = () => productForm(Number(button.dataset.edit)));
    document.querySelectorAll("[data-delete]").forEach(button => button.onclick = () => {
        if (confirm("Supprimer ce produit du catalogue ?")) {
            write("products", products.filter(product => product.id !== Number(button.dataset.delete)));
            renderProducts();
        }
    });
    $("#table-search").oninput = event => document.querySelectorAll("tbody tr").forEach(row => {
        row.hidden = !row.textContent.toLowerCase().includes(event.target.value.toLowerCase());
    });
};

const productForm = id => {
    const products = read("products");
    const product = products.find(item => item.id === id) || { name: "", category: "Poudres", price: "", stock: 0, unit: "", active: true };
    const categories = read("categories").filter(category => category.active).map(category =>
        '<option ' + (category.name === product.category ? "selected" : "") + '>' + escapeHtml(category.name) + '</option>'
    ).join("");
    openModal('<h2>' + (id ? "Modifier le produit" : "Ajouter un produit") + '</h2><form id="entity-form"><div class="form-grid">' +
        '<div class="field full"><label>Nom du produit</label><input name="name" required value="' + escapeHtml(product.name) + '"></div>' +
        '<div class="field"><label>Catégorie</label><select name="category">' + (categories || '<option>Poudres</option>') + '</select></div>' +
        '<div class="field"><label>Format</label><input name="unit" value="' + escapeHtml(product.unit) + '" placeholder="100 g"></div>' +
        '<div class="field"><label>Prix (FCFA)</label><input name="price" type="number" min="0" required value="' + escapeHtml(product.price) + '"></div>' +
        '<div class="field"><label>Stock disponible</label><input name="stock" type="number" min="0" required value="' + escapeHtml(product.stock) + '"></div>' +
        '<div class="field full"><label>URL de l’image (facultatif)</label><input name="image" type="url" value="' + escapeHtml(product.image || "") + '"></div>' +
        '<div class="field full"><label>Disponibilité dans la boutique</label><select name="active"><option value="true" ' + (product.active ? "selected" : "") + '>Visible pour les clients</option><option value="false" ' + (!product.active ? "selected" : "") + '>Masqué de la boutique</option></select></div>' +
        '</div><div class="form-actions"><button type="button" class="btn btn-light" id="cancel-modal">Annuler</button><button class="btn btn-primary">Enregistrer</button></div></form>');
    $("#cancel-modal").onclick = closeModal;
    $("#entity-form").onsubmit = event => {
        event.preventDefault();
        const form = new FormData(event.target);
        const item = {
            id: id || Date.now(), name: form.get("name").trim(), category: form.get("category"),
            unit: form.get("unit").trim(), price: Number(form.get("price")), stock: Number(form.get("stock")),
            image: form.get("image").trim(), active: form.get("active") === "true"
        };
        write("products", id ? products.map(existing => existing.id === id ? item : existing) : [item, ...products]);
        closeModal();
        renderProducts();
    };
};

const renderCategories = () => {
    const categories = read("categories");
    $("#head-action").innerHTML = '<button class="btn btn-primary" id="add-category">＋ Ajouter une catégorie</button>';
    const rows = categories.map(category =>
        '<tr><td><strong>' + escapeHtml(category.name) + '</strong></td><td>' + escapeHtml(category.description || "—") +
        '</td><td><span class="status ' + (category.active ? "delivered" : "cancelled") + '">' +
        (category.active ? "Visible" : "Masquée") + '</span></td><td><button class="action-btn" data-edit="' +
        category.id + '">Modifier</button><button class="action-btn delete" data-delete="' + category.id + '">Supprimer</button></td></tr>'
    ).join("");
    $("#page-content").innerHTML = rows ? table(["Catégorie", "Description", "Disponibilité", "Actions"], rows) :
        emptyState("◇", "Aucune catégorie", "Créez une catégorie pour classer vos produits.");
    $("#add-category").onclick = () => categoryForm();
    document.querySelectorAll("[data-edit]").forEach(button => button.onclick = () => categoryForm(Number(button.dataset.edit)));
    document.querySelectorAll("[data-delete]").forEach(button => button.onclick = () => {
        if (confirm("Supprimer cette catégorie ?")) {
            write("categories", categories.filter(category => category.id !== Number(button.dataset.delete)));
            renderCategories();
        }
    });
};
const categoryForm = id => {
    const categories = read("categories");
    const category = categories.find(item => item.id === id) || { name: "", description: "", active: true };
    openModal('<h2>' + (id ? "Modifier la catégorie" : "Nouvelle catégorie") + '</h2><form id="entity-form">' +
        '<div class="field"><label>Nom de la catégorie</label><input name="name" required value="' + escapeHtml(category.name) + '"></div>' +
        '<div class="field" style="margin-top:14px"><label>Description (facultatif)</label><textarea name="description">' + escapeHtml(category.description) + '</textarea></div>' +
        '<div class="field" style="margin-top:14px"><label>Disponibilité</label><select name="active"><option value="true" ' + (category.active ? "selected" : "") + '>Visible</option><option value="false" ' + (!category.active ? "selected" : "") + '>Masquée</option></select></div>' +
        '<div class="form-actions"><button type="button" class="btn btn-light" id="cancel-modal">Annuler</button><button class="btn btn-primary">Enregistrer</button></div></form>');
    $("#cancel-modal").onclick = closeModal;
    $("#entity-form").onsubmit = event => {
        event.preventDefault();
        const form = new FormData(event.target);
        const item = { id: id || Date.now(), name: form.get("name").trim(), description: form.get("description").trim(), active: form.get("active") === "true" };
        write("categories", id ? categories.map(existing => existing.id === id ? item : existing) : [item, ...categories]);
        closeModal();
        renderCategories();
    };
};

const renderOrders = () => {
    const allOrders = read("orders").slice().sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    const renderList = (search = "", filter = "Toutes") => {
        const normalizedSearch = search.trim().toLowerCase();
        const filtered = allOrders.filter(order => {
            const status = order.status || "Reçue";
            const matchesFilter = filter === "Toutes"
                || (filter === "En cours" && !["Livrée", "Annulée"].includes(status))
                || (filter === "Terminées" && status === "Livrée")
                || (filter === "Annulées" && status === "Annulée");
            const matchesSearch = [order.id, order.customer, order.phone, order.city]
                .some(value => String(value || "").toLowerCase().includes(normalizedSearch));
            return matchesFilter && matchesSearch;
        });
        const rows = filtered.map(order => {
            const statusOptions = orderStatuses.map(status => '<option value="' + status + '" ' + (status === order.status ? "selected" : "") + '>' + status + '</option>').join("");
            return '<tr><td><strong>' + escapeHtml(order.id) + '</strong><small style="display:block;color:var(--muted);margin-top:4px">' + formatDate(order.createdAt) + '</small></td>' +
                '<td>' + escapeHtml(order.customer) + '<small style="display:block;color:var(--muted);margin-top:4px">' + escapeHtml(order.phone || "Téléphone non renseigné") + '</small></td>' +
                '<td>' + money(order.total) + '</td><td><span class="status ' + statusClass(order.status) + '">' + escapeHtml(order.status || "Reçue") + '</span></td>' +
                '<td><select class="filter-select" data-order-status="' + escapeHtml(order.id) + '">' + statusOptions + '</select></td>' +
                '<td><button class="action-btn" type="button" data-order-details="' + escapeHtml(order.id) + '">Consulter</button></td></tr>';
        }).join("");
        $("#orders-results").innerHTML = rows
            ? table(["Référence / Date", "Client", "Montant", "État", "Mettre à jour", "Historique"], rows)
            : emptyState("▤", "Aucune commande trouvée", "Modifiez les filtres ou la recherche pour afficher d’autres commandes.");
        document.querySelectorAll("[data-order-status]").forEach(select => select.onchange = () => {
            const updated = read("orders").map(order => {
                if (order.id !== select.dataset.orderStatus) return order;
                const history = Array.isArray(order.history) ? order.history : [];
                if (order.status !== select.value) history.push({ type: "Commande", value: select.value, at: new Date().toISOString() });
                return { ...order, status: select.value, history };
            });
            write("orders", updated);
            renderOrders();
        });
        document.querySelectorAll("[data-order-details]").forEach(button => button.onclick = () => {
            const order = read("orders").find(item => item.id === button.dataset.orderDetails);
            if (!order) return;
            const items = (order.items || []).map(item =>
                '<tr><td>' + escapeHtml(item.name) + '</td><td>' + Number(item.quantity || 0) + '</td><td>' + money(item.price) + '</td><td>' + money(item.subtotal) + '</td></tr>'
            ).join("");
            const history = Array.isArray(order.history) && order.history.length
                ? order.history.slice().reverse().map(entry => '<li><strong>' + escapeHtml(entry.value) + '</strong><small style="display:block;color:var(--muted)">' + formatDate(entry.at) + '</small></li>').join("")
                : '<li><strong>Commande enregistrée</strong><small style="display:block;color:var(--muted)">' + formatDate(order.createdAt) + '</small></li>';
            openModal('<h2>Commande ' + escapeHtml(order.id) + '</h2>' +
                '<p><strong>Client :</strong> ' + escapeHtml(order.customer) + ' · ' + escapeHtml(order.phone || "Téléphone non renseigné") + '</p>' +
                '<p><strong>Adresse :</strong> ' + escapeHtml([order.address, order.city, order.country].filter(Boolean).join(", ") || "Non renseignée") + '</p>' +
                '<p><strong>Paiement :</strong> ' + escapeHtml(order.paymentMethod || "À préciser") + ' — ' + escapeHtml(order.paymentStatus || "À encaisser") + '</p>' +
                '<p><strong>Commande :</strong> ' + escapeHtml(order.status || "Reçue") + ' · ' + formatDate(order.createdAt) + '</p>' +
                '<div class="table-wrap"><table><thead><tr><th>Produit</th><th>Qté</th><th>Prix</th><th>Sous-total</th></tr></thead><tbody>' + (items || '<tr><td colspan="4">Détail indisponible</td></tr>') + '</tbody></table></div>' +
                '<p style="text-align:right;font-weight:700;margin-top:14px">Total : ' + money(order.total) + '</p>' +
                '<h3 style="margin-top:22px">Historique des changements</h3><ol style="padding-left:20px;line-height:1.8">' + history + '</ol>' +
                '<div class="form-actions"><button type="button" class="btn btn-light" id="close-order-details">Fermer</button></div>');
            $("#close-order-details").onclick = closeModal;
        });
    };
    $("#page-content").innerHTML = '<div class="toolbar" style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">' +
        '<input class="search" id="orders-search" placeholder="Référence, client, téléphone..." style="flex:1;min-width:220px">' +
        '<select class="filter-select" id="orders-filter"><option>Toutes</option><option>En cours</option><option>Terminées</option><option>Annulées</option></select>' +
        '<button class="btn btn-light" type="button" id="export-orders">Exporter CSV</button></div>' +
        '<p style="color:var(--muted);font-size:12px;margin:0 0 12px">' + allOrders.length + ' commande(s) conservée(s) dans l’historique. Les commandes livrées et annulées restent consultables.</p>' +
        '<div id="orders-results"></div>';
    const search = $("#orders-search"), filter = $("#orders-filter");
    search.oninput = () => renderList(search.value, filter.value);
    filter.onchange = () => renderList(search.value, filter.value);
    $("#export-orders").onclick = () => {
        const headers = ["Référence", "Date", "Client", "Téléphone", "Adresse", "Montant FCFA", "Statut commande", "Moyen paiement", "Statut paiement"];
        const lines = allOrders.map(order => [order.id, order.createdAt, order.customer, order.phone, [order.address, order.city, order.country].filter(Boolean).join(" "), order.total, order.status, order.paymentMethod, order.paymentStatus]
            .map(value => '"' + String(value ?? "").replace(/"/g, '""') + '"').join(";"));
        const csv = "\uFEFF" + [headers.join(";"), ...lines].join("\r\n");
        const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
        const link = document.createElement("a");
        link.href = url;
        link.download = "historique-commandes-moringa.csv";
        link.click();
        URL.revokeObjectURL(url);
    };
    renderList();
};

const renderCustomers = () => {
    const clients = read("clients");
    const rows = clients.map(client =>
        '<tr><td><strong>' + escapeHtml(client.name) + '</strong></td><td>' + escapeHtml(client.phone) +
        '</td><td>' + Number(client.orders || 0) + '</td><td>' + money(client.total) + '</td></tr>'
    ).join("");
    $("#page-content").innerHTML = rows ? table(["Nom", "Téléphone", "Commandes", "Montant cumulé"], rows) :
        emptyState("♙", "Aucun client", "Les coordonnées seront enregistrées après une première commande.");
};

const renderPayments = () => {
    const orders = read("orders").slice().sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    const due = orders.filter(order => order.paymentStatus !== "Payé" && order.paymentStatus !== "Remboursé" && order.status !== "Annulée")
        .reduce((sum, order) => sum + Number(order.total || 0), 0);
    const paid = orders.filter(order => order.paymentStatus === "Payé").reduce((sum, order) => sum + Number(order.total || 0), 0);
    const rows = orders.map(order => {
        const current = order.paymentStatus || "À encaisser";
        const options = paymentStatuses.map(status => {
            const disabled = status === "Remboursé" && current !== "Payé" && current !== "Remboursé";
            return '<option value="' + status + '" ' + (status === current ? "selected" : "") + (disabled ? " disabled" : "") + '>' + status + '</option>';
        }).join("");
        return '<tr><td><strong>' + escapeHtml(order.id) + '</strong><small style="display:block;color:var(--muted);margin-top:4px">' +
            formatDate(order.createdAt) + '</small></td><td>' + escapeHtml(order.customer) + '</td><td>' + money(order.total) +
            '</td><td>' + escapeHtml(order.paymentMethod || "À préciser") + '</td><td><select class="filter-select" data-payment-status="' +
            escapeHtml(order.id) + '">' + options + '</select></td></tr>';
    }).join("");
    $("#page-content").innerHTML = `
        <div class="stats-grid">
            <article class="stat-card"><div class="stat-top">À encaisser</div><div class="stat-value" style="font-size:22px">${money(due)}</div><div class="stat-note">Commandes non réglées et non annulées</div></article>
            <article class="stat-card"><div class="stat-top">Paiements reçus</div><div class="stat-value" style="font-size:22px">${money(paid)}</div><div class="stat-note">Montants confirmés par le vendeur</div></article>
        </div>
        ${rows ? table(["Commande", "Client", "Montant", "Moyen choisi", "État du paiement"], rows) : emptyState("◈", "Aucun paiement à suivre", "Les moyens choisis par les clients apparaîtront ici après leurs commandes.")}`;
    document.querySelectorAll("[data-payment-status]").forEach(select => select.onchange = () => {
        const orderId = select.dataset.paymentStatus;
        const updated = read("orders").map(order => {
            if (order.id !== orderId) return order;
            if (select.value === "Remboursé" && order.paymentStatus !== "Payé" && order.paymentStatus !== "Remboursé") {
                alert("Un remboursement ne peut être enregistré qu’après réception du paiement.");
                return order;
            }
            const history = Array.isArray(order.history) ? order.history : [];
            if (order.paymentStatus !== select.value) history.push({ type: "Paiement", value: select.value, at: new Date().toISOString() });
            return { ...order, paymentStatus: select.value, history };
        });
        write("orders", updated);
        renderPayments();
    });
};

const renderDelivery = () => {
    const zones = read("zones");
    $("#head-action").innerHTML = '<button class="btn btn-primary" id="add-zone">＋ Ajouter une zone</button>';
    const rows = zones.map(zone =>
        '<tr><td><strong>' + escapeHtml(zone.name) + '</strong></td><td>' + money(zone.fee) +
        '</td><td>' + escapeHtml(zone.delay) + '</td><td><button class="action-btn" data-edit="' + zone.id +
        '">Modifier</button><button class="action-btn delete" data-delete="' + zone.id + '">Supprimer</button></td></tr>'
    ).join("");
    $("#page-content").innerHTML = '<section class="panel"><div class="panel-head"><div><h2>Zones desservies</h2><p>Ajoutez les quartiers ou communes où la livraison est possible, avec leurs frais et délais indicatifs.</p></div></div>' +
        (rows ? '<div class="table-wrap"><table><thead><tr><th>Zone</th><th>Frais de livraison</th><th>Délai indicatif</th><th>Actions</th></tr></thead><tbody>' + rows + '</tbody></table></div></section>' :
            emptyState("⇢", "Aucune zone configurée", "Ajoutez les zones desservies et leurs frais de livraison.") + '</section>');
    const form = id => {
        const list = read("zones");
        const zone = list.find(item => item.id === id) || { name: "", fee: 1000, delay: "À confirmer" };
        openModal('<h2>' + (id ? "Modifier la zone" : "Ajouter une zone") + '</h2><form id="entity-form"><div class="field"><label>Ville, commune ou quartier</label><input name="name" required value="' + escapeHtml(zone.name) + '"></div><div class="form-grid" style="margin-top:14px"><div class="field"><label>Frais (FCFA)</label><input name="fee" type="number" min="0" required value="' + Number(zone.fee) + '"></div><div class="field"><label>Délai indicatif</label><input name="delay" required value="' + escapeHtml(zone.delay) + '"></div></div><div class="form-actions"><button type="button" class="btn btn-light" id="cancel-modal">Annuler</button><button class="btn btn-primary">Enregistrer</button></div></form>');
        $("#cancel-modal").onclick = closeModal;
        $("#entity-form").onsubmit = event => {
            event.preventDefault();
            const formData = new FormData(event.target);
            const item = { id: id || Date.now(), name: formData.get("name").trim(), fee: Number(formData.get("fee")), delay: formData.get("delay").trim() };
            write("zones", id ? list.map(existing => existing.id === id ? item : existing) : [item, ...list]);
            closeModal();
            renderDelivery();
        };
    };
    $("#add-zone").onclick = () => form();
    document.querySelectorAll("[data-edit]").forEach(button => button.onclick = () => form(Number(button.dataset.edit)));
    document.querySelectorAll("[data-delete]").forEach(button => button.onclick = () => {
        if (confirm("Supprimer cette zone ?")) {
            write("zones", zones.filter(zone => zone.id !== Number(button.dataset.delete)));
            renderDelivery();
        }
    });
};

const renderSettings = () => {
    const settings = read("settings", {
        name: "Les Vertus de Moringa", phone: "", email: "", whatsapp: "",
        address: "Abidjan, Côte d’Ivoire", currency: "FCFA"
    });
    $("#page-content").innerHTML = '<section class="panel"><div class="panel-head"><div><h2>Informations générales</h2><p>Coordonnées utilisées pour contacter la boutique.</p></div></div>' +
        '<form id="settings-form"><div class="form-grid">' +
        '<div class="field"><label>Nom de la boutique</label><input name="name" required value="' + escapeHtml(settings.name) + '"></div>' +
        '<div class="field"><label>Téléphone</label><input name="phone" value="' + escapeHtml(settings.phone) + '"></div>' +
        '<div class="field"><label>Adresse e-mail</label><input name="email" type="email" value="' + escapeHtml(settings.email) + '"></div>' +
        '<div class="field"><label>Numéro WhatsApp (format international)</label><input name="whatsapp" value="' + escapeHtml(settings.whatsapp) + '"></div>' +
        '<div class="field full"><label>Adresse de la boutique</label><input name="address" value="' + escapeHtml(settings.address) + '"></div>' +
        '</div><div class="form-actions"><button class="btn btn-primary">Enregistrer les informations</button></div></form></section>' +
        '<section class="panel"><div class="panel-head"><div><h2>Livraison</h2><p>Les zones, frais et délais se configurent dans la rubrique Livraison.</p></div><a class="text-link" href="livraisons.html">Gérer les zones →</a></div></section>';
    $("#settings-form").onsubmit = event => {
        event.preventDefault();
        const form = new FormData(event.target);
        write("settings", Object.fromEntries(form.entries()));
        alert("Les informations de la boutique ont été enregistrées.");
    };
};

const renderers = {
    dashboard: renderDashboard, products: renderProducts, categories: renderCategories,
    orders: renderOrders, customers: renderCustomers, payments: renderPayments,
    delivery: renderDelivery, settings: renderSettings
};

if (page === "login") return;
if (!localStorage.getItem("moringa-demo-auth")) {
    location.replace("connexion.html");
    return;
}
seed();
shell();
(renderers[page] || renderDashboard)();
$("#modal").addEventListener("click", event => {
    if (event.target.id === "modal") closeModal();
});
})();