(() => {
const $ = (s,root=document) => root.querySelector(s);
const page = document.body.dataset.page || "dashboard";
const money = n => new Intl.NumberFormat("fr-FR").format(Number(n)||0)+" FCFA";
const read = (key,fallback=[]) => { try { return JSON.parse(localStorage.getItem("moringa-demo-"+key)) ?? fallback; } catch { return fallback; } };
const write = (key,value) => localStorage.setItem("moringa-demo-"+key,JSON.stringify(value));
const seed = () => {
 if(!localStorage.getItem("moringa-demo-products")) write("products",[
  {id:1,name:"Poudre de Moringa",category:"Poudres",price:5000,stock:24,unit:"100 g",active:true},
  {id:2,name:"Huile de Moringa",category:"Huiles",price:7500,stock:12,unit:"100 ml",active:true},
  {id:3,name:"Infusion Moringa",category:"Infusions",price:4500,stock:18,unit:"20 sachets",active:true},
  {id:4,name:"Pack Découverte",category:"Packs",price:15000,stock:7,unit:"3 produits",active:true}
 ]);
 if(!localStorage.getItem("moringa-demo-categories")) write("categories",["Poudres","Huiles","Infusions","Packs"].map((name,i)=>({id:i+1,name,description:"Catégorie de démonstration",active:true})));
 if(!localStorage.getItem("moringa-demo-orders")) write("orders",[
  {id:"CMD-1048",customer:"Aminata K.",date:"Aujourd’hui",total:12500,status:"À confirmer",channel:"WhatsApp"},
  {id:"CMD-1047",customer:"Serge M.",date:"Hier",total:20000,status:"En préparation",channel:"Site"},
  {id:"CMD-1046",customer:"Mariam D.",date:"28 nov. 2026",total:7500,status:"Livrée",channel:"WhatsApp"},
  {id:"CMD-1045",customer:"Jean B.",date:"27 nov. 2026",total:15000,status:"Annulée",channel:"Site"}
 ]);
 if(!localStorage.getItem("moringa-demo-clients")) write("clients",[
  {name:"Aminata K.",phone:"+225 07 00 00 00 01",orders:3,total:42500},
  {name:"Serge M.",phone:"+225 05 00 00 00 02",orders:2,total:35000},
  {name:"Mariam D.",phone:"+225 01 00 00 00 03",orders:5,total:68000}
 ]);
};
const nav=[["dashboard","Vue d’ensemble","⌂","index.html"],["products","Produits","▦","produits.html"],["categories","Catégories","◇","categories.html"],["orders","Commandes","▤","commandes.html"],["customers","Clients","♙","clients.html"],["payments","Paiements","◈","paiements.html"],["delivery","Livraison","⇢","livraisons.html"],["settings","Paramètres","⚙","parametres.html"]];
const titles={dashboard:["Tableau de bord","Un aperçu de l’activité de votre boutique."],products:["Produits","Gérez le catalogue, les prix et les stocks."],categories:["Catégories","Organisez les produits de votre boutique."],orders:["Commandes","Consultez et suivez les commandes reçues."],customers:["Clients","Retrouvez les informations de votre clientèle."],payments:["Paiements","Suivez les moyens et les états de paiement."],delivery:["Livraison","Configurez les zones et les frais de livraison."],settings:["Paramètres","Personnalisez les informations de la boutique."]};
const shell = () => {
 const active=nav.find(n=>n[0]===page)||nav[0];
 document.body.innerHTML='<div class="admin-shell"><aside class="sidebar"><a class="brand" href="index.html"><span class="brand-mark">🌿</span><span><strong>Les Vertus</strong><small>Administration</small></span></a><div class="nav-label">Espace de gestion</div><nav class="admin-nav">'+nav.map(n=>'<a class="'+(n[0]===page?'active':'')+'" href="'+n[3]+'"><span class="nav-icon">'+n[2]+'</span>'+n[1]+'</a>').join("")+'</nav><div class="sidebar-bottom"><div class="profile"><span class="avatar">A</span><span><strong>Administrateur</strong><small>Compte de démonstration</small></span></div><a class="logout" href="../index.html" style="display:block;margin-top:14px">←　Voir la boutique</a><button class="logout" id="logout">↗　Quitter la démo</button></div></aside><div class="main"><header class="topbar"><span class="crumb">Administration　/　'+active[1]+'</span><div class="topbar-right"><span class="demo-pill">Démonstration</span><span class="top-user">Administrateur</span></div></header><main class="content"><div class="page-head"><div><span class="eyebrow">LES VERTUS DE MORINGA</span><h1>'+titles[page][0]+'</h1><p>'+titles[page][1]+'</p></div><div id="head-action"></div></div><div class="notice">Mode démonstration : les modifications sont enregistrées uniquement dans ce navigateur. Aucune donnée réelle n’est envoyée.</div><div id="page-content"></div></main></div><div class="modal-backdrop" id="modal"><section class="modal" role="dialog" aria-modal="true"><div id="modal-content"></div></section></div></div>';
 $("#logout").onclick=()=>{localStorage.removeItem("moringa-demo-auth");location.href="connexion.html";};
};
const empty = (icon,title,desc) => '<div class="empty-state"><div style="font-size:28px">'+icon+'</div><strong>'+title+'</strong>'+desc+'</div>';
const esc = s => String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const statusClass = s => s==="Livrée"?"delivered":s==="Annulée"?"cancelled":s==="En préparation"?"processing":"pending";
const table = (headers,rows) => '<div class="panel"><div class="table-wrap"><table><thead><tr>'+headers.map(h=>"<th>"+h+"</th>").join("")+'</tr></thead><tbody>'+rows+'</tbody></table></div></div>';
const openModal = html => { $("#modal-content").innerHTML=html; $("#modal").classList.add("open"); };
const closeModal = () => $("#modal").classList.remove("open");
const renderDashboard = () => {
 const products=read("products"),orders=read("orders"),clients=read("clients");
 const total=orders.filter(o=>o.status!=="Annulée").reduce((s,o)=>s+Number(o.total),0);
 const recent=orders.slice(0,4).map(o=>'<tr><td><strong>'+esc(o.id)+'</strong></td><td>'+esc(o.customer)+'</td><td>'+money(o.total)+'</td><td><span class="status '+statusClass(o.status)+'">'+esc(o.status)+'</span></td></tr>').join("");
 $("#page-content").innerHTML='<div class="stats-grid"><article class="stat-card"><div class="stat-top">Commandes reçues <span class="stat-icon">▤</span></div><div class="stat-value">'+orders.length+'</div><div class="stat-note">Toutes les commandes de démonstration</div></article><article class="stat-card"><div class="stat-top">Chiffre des commandes <span class="stat-icon">◈</span></div><div class="stat-value" style="font-size:22px">'+money(total)+'</div><div class="stat-note">Hors commandes annulées</div></article><article class="stat-card"><div class="stat-top">Produits au catalogue <span class="stat-icon">▦</span></div><div class="stat-value">'+products.length+'</div><div class="stat-note">'+products.filter(p=>p.active).length+' produits actifs</div></article><article class="stat-card"><div class="stat-top">Clients enregistrés <span class="stat-icon">♙</span></div><div class="stat-value">'+clients.length+'</div><div class="stat-note">Clients de démonstration</div></article></div><div class="dashboard-grid"><section class="panel"><div class="panel-head"><div><h2>Commandes récentes</h2><p>Les dernières activités de la boutique</p></div><a class="text-link" href="commandes.html">Tout voir →</a></div><div class="table-wrap"><table><thead><tr><th>Référence</th><th>Client</th><th>Montant</th><th>État</th></tr></thead><tbody>'+recent+'</tbody></table></div></section><section class="panel"><div class="panel-head"><div><h2>Accès rapides</h2><p>Les actions les plus courantes</p></div></div><div class="quick-list"><a class="quick-item" href="produits.html"><span class="quick-icon">＋</span><span><strong>Ajouter un produit</strong><small>Compléter le catalogue</small></span></a><a class="quick-item" href="categories.html"><span class="quick-icon">◇</span><span><strong>Créer une catégorie</strong><small>Organiser les produits</small></span></a><a class="quick-item" href="commandes.html"><span class="quick-icon">▤</span><span><strong>Suivre les commandes</strong><small>Mettre à jour leur statut</small></span></a><a class="quick-item" href="parametres.html"><span class="quick-icon">⚙</span><span><strong>Paramètres boutique</strong><small>Coordonnées et préférences</small></span></a></div></section></div>';
};
const renderProducts = () => {
 const products=read("products");
 $("#head-action").innerHTML='<button class="btn btn-primary" id="add-product">＋ Ajouter un produit</button>';
 const rows=products.map(p=>'<tr><td><div class="product-cell"><span class="thumb">'+(p.image?'<img src="'+esc(p.image)+'" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:8px">':'🌿')+'</span><span><strong>'+esc(p.name)+'</strong><small>'+esc(p.unit||"")+'</small></span></div></td><td>'+esc(p.category)+'</td><td>'+money(p.price)+'</td><td>'+Number(p.stock)+'</td><td><span class="status '+(p.active?"delivered":"cancelled")+'">'+(p.active?"Actif":"Masqué")+'</span></td><td><button class="action-btn" data-edit="'+p.id+'">Modifier</button><button class="action-btn delete" data-delete="'+p.id+'">Supprimer</button></td></tr>').join("");
 $("#page-content").innerHTML='<div class="toolbar"><input class="search" id="table-search" placeholder="Rechercher un produit..."><span style="color:var(--muted);font-size:11px">'+products.length+' produit(s)</span></div>'+ (rows?table(["Produit","Catégorie","Prix","Stock","Visibilité","Actions"],rows):empty("▦","Aucun produit","Ajoutez votre premier produit pour commencer."));
 $("#add-product").onclick=()=>productForm();
 document.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>productForm(Number(b.dataset.edit)));
 document.querySelectorAll("[data-delete]").forEach(b=>b.onclick=()=>{if(confirm("Supprimer ce produit de la démonstration ?")){write("products",products.filter(p=>p.id!==Number(b.dataset.delete)));renderProducts();}});
 $("#table-search").oninput=e=>document.querySelectorAll("tbody tr").forEach(r=>r.hidden=!r.textContent.toLowerCase().includes(e.target.value.toLowerCase()));
};
const productForm = id => {
 const products=read("products"),p=products.find(x=>x.id===id)||{name:"",category:"Poudres",price:"",stock:0,unit:"",active:true};
 const cats=read("categories").map(c=>'<option '+(c.name===p.category?'selected':'')+'>'+esc(c.name)+'</option>').join("");
 openModal('<h2>'+(id?"Modifier le produit":"Ajouter un produit")+'</h2><form id="entity-form"><div class="form-grid"><div class="field full"><label>Nom du produit</label><input name="name" required value="'+esc(p.name)+'" placeholder="Ex. Poudre de moringa"></div><div class="field"><label>Catégorie</label><select name="category">'+(cats||'<option>Poudres</option>')+'</select></div><div class="field"><label>Unité / format</label><input name="unit" value="'+esc(p.unit)+'" placeholder="100 g"></div><div class="field"><label>Prix (FCFA)</label><input name="price" type="number" min="0" required value="'+esc(p.price)+'"></div><div class="field"><label>Stock disponible</label><input name="stock" type="number" min="0" required value="'+esc(p.stock)+'"></div><div class="field full"><label>URL de l’image (facultatif)</label><input name="image" type="url" value="'+esc(p.image||"")+'" placeholder="https://..."></div><div class="field full"><label>Visibilité</label><select name="active"><option value="true" '+(p.active?'selected':'')+'>Visible sur la boutique</option><option value="false" '+(!p.active?'selected':'')+'>Masqué</option></select></div></div><div class="form-actions"><button type="button" class="btn btn-light" id="cancel-modal">Annuler</button><button class="btn btn-primary">Enregistrer</button></div></form>');
 $("#cancel-modal").onclick=closeModal;
 $("#entity-form").onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),item={id:id||Date.now(),name:f.get("name").trim(),category:f.get("category"),unit:f.get("unit").trim(),price:Number(f.get("price")),stock:Number(f.get("stock")),image:f.get("image").trim(),active:f.get("active")==="true"};write("products",id?products.map(x=>x.id===id?item:x):[item,...products]);closeModal();renderProducts();};
};
const renderCategories = () => {
 const cats=read("categories");
 $("#head-action").innerHTML='<button class="btn btn-primary" id="add-category">＋ Ajouter une catégorie</button>';
 const rows=cats.map(c=>'<tr><td><strong>'+esc(c.name)+'</strong></td><td>'+esc(c.description||"—")+'</td><td><span class="status '+(c.active?"delivered":"cancelled")+'">'+(c.active?"Active":"Masquée")+'</span></td><td><button class="action-btn" data-edit="'+c.id+'">Modifier</button><button class="action-btn delete" data-delete="'+c.id+'">Supprimer</button></td></tr>').join("");
 $("#page-content").innerHTML=rows?table(["Catégorie","Description","État","Actions"],rows):empty("◇","Aucune catégorie","Créez vos catégories librement.");
 $("#add-category").onclick=()=>categoryForm();
 document.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>categoryForm(Number(b.dataset.edit)));
 document.querySelectorAll("[data-delete]").forEach(b=>b.onclick=()=>{if(confirm("Supprimer cette catégorie ?")){write("categories",cats.filter(c=>c.id!==Number(b.dataset.delete)));renderCategories();}});
};
const categoryForm = id => {
 const cats=read("categories"),c=cats.find(x=>x.id===id)||{name:"",description:"",active:true};
 openModal('<h2>'+(id?"Modifier la catégorie":"Nouvelle catégorie")+'</h2><form id="entity-form"><div class="field"><label>Nom</label><input name="name" required value="'+esc(c.name)+'" placeholder="Ex. Cosmétiques"></div><div class="field" style="margin-top:14px"><label>Description</label><textarea name="description">'+esc(c.description)+'</textarea></div><div class="field" style="margin-top:14px"><label>Visibilité</label><select name="active"><option value="true" '+(c.active?'selected':'')+'>Active</option><option value="false" '+(!c.active?'selected':'')+'>Masquée</option></select></div><div class="form-actions"><button type="button" class="btn btn-light" id="cancel-modal">Annuler</button><button class="btn btn-primary">Enregistrer</button></div></form>');
 $("#cancel-modal").onclick=closeModal;
 $("#entity-form").onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),item={id:id||Date.now(),name:f.get("name").trim(),description:f.get("description").trim(),active:f.get("active")==="true"};write("categories",id?cats.map(x=>x.id===id?item:x):[item,...cats]);closeModal();renderCategories();};
};
const renderOrders = () => {
 const orders=read("orders");
 const rows=orders.map(o=>'<tr><td><strong>'+esc(o.id)+'</strong></td><td>'+esc(o.customer)+'</td><td>'+esc(o.date)+'</td><td>'+money(o.total)+'</td><td><span class="status '+statusClass(o.status)+'">'+esc(o.status)+'</span></td><td>'+esc(o.channel)+'</td><td><select class="filter-select" data-status="'+esc(o.id)+'">'+["À confirmer","En préparation","Expédiée","Livrée","Annulée"].map(s=>'<option '+(s===o.status?'selected':'')+'>'+s+'</option>').join("")+'</select></td></tr>').join("");
 $("#page-content").innerHTML=rows?table(["Référence","Client","Date","Montant","État actuel","Canal","Modifier l’état"],rows):empty("▤","Aucune commande","Les commandes de démonstration apparaîtront ici.");
 document.querySelectorAll("[data-status]").forEach(s=>s.onchange=()=>{const updated=orders.map(o=>o.id===s.dataset.status?{...o,status:s.value}:o);write("orders",updated);renderOrders();});
};
const renderCustomers = () => {
 const clients=read("clients");
 const rows=clients.map(c=>'<tr><td><strong>'+esc(c.name)+'</strong></td><td>'+esc(c.phone)+'</td><td>'+c.orders+'</td><td>'+money(c.total)+'</td><td><span class="status delivered">Client</span></td></tr>').join("");
 $("#page-content").innerHTML=rows?table(["Nom","Téléphone","Commandes","Total des achats","Profil"],rows):empty("♙","Aucun client","Aucun client de démonstration.");
};
const renderPayments = () => {
 const orders=read("orders");
 const rows=orders.map(o=>'<tr><td><strong>'+esc(o.id)+'</strong></td><td>'+esc(o.customer)+'</td><td>'+money(o.total)+'</td><td>'+["Orange Money","Wave","MTN Money","Moov Money"][Number(o.id.slice(-1))%4]+'</td><td><span class="status '+(o.status==="Annulée"?"cancelled":"pending")+'">'+(o.status==="Annulée"?"Remboursé / annulé":"À vérifier")+'</span></td></tr>').join("");
 $("#page-content").innerHTML='<div class="notice">Les moyens de paiement ci-dessous illustrent les options envisagées. Aucun paiement réel ni aucune vérification opérateur ne sont effectués dans cette maquette.</div>'+table(["Commande","Client","Montant","Moyen envisagé","Suivi"],rows);
};
const renderDelivery = () => {
 const zones=read("zones",[{id:1,name:"Cocody",fee:1000,delay:"24 à 48 h"},{id:2,name:"Abobo",fee:1500,delay:"24 à 72 h"},{id:3,name:"Yopougon",fee:1500,delay:"24 à 72 h"}]);
 $("#head-action").innerHTML='<button class="btn btn-primary" id="add-zone">＋ Ajouter une zone</button>';
 const rows=zones.map(z=>'<tr><td><strong>'+esc(z.name)+'</strong></td><td>'+money(z.fee)+'</td><td>'+esc(z.delay)+'</td><td><button class="action-btn" data-edit="'+z.id+'">Modifier</button><button class="action-btn delete" data-delete="'+z.id+'">Supprimer</button></td></tr>').join("");
 $("#page-content").innerHTML=table(["Zone","Frais","Délai indicatif","Actions"],rows);
 const form=id=>{const list=read("zones"),z=list.find(x=>x.id===id)||{name:"",fee:1000,delay:"24 à 48 h"};openModal('<h2>'+(id?"Modifier la zone":"Ajouter une zone")+'</h2><form id="entity-form"><div class="field"><label>Ville / zone</label><input name="name" required value="'+esc(z.name)+'"></div><div class="form-grid" style="margin-top:14px"><div class="field"><label>Frais (FCFA)</label><input name="fee" type="number" min="0" required value="'+z.fee+'"></div><div class="field"><label>Délai indicatif</label><input name="delay" required value="'+esc(z.delay)+'"></div></div><div class="form-actions"><button type="button" class="btn btn-light" id="cancel-modal">Annuler</button><button class="btn btn-primary">Enregistrer</button></div></form>');$("#cancel-modal").onclick=closeModal;$("#entity-form").onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),v={id:id||Date.now(),name:f.get("name"),fee:Number(f.get("fee")),delay:f.get("delay")};write("zones",id?list.map(x=>x.id===id?v:x):[v,...list]);closeModal();renderDelivery();};};
 $("#add-zone").onclick=()=>form();document.querySelectorAll("[data-edit]").forEach(b=>b.onclick=()=>form(Number(b.dataset.edit)));document.querySelectorAll("[data-delete]").forEach(b=>b.onclick=()=>{if(confirm("Supprimer cette zone ?")){write("zones",zones.filter(z=>z.id!==Number(b.dataset.delete)));renderDelivery();}});
};
const renderSettings = () => {
 const s=read("settings",{name:"Les Vertus de Moringa",phone:"+225 05 76 41 23 13",email:"contact@lesvertusdemoringa.ci",whatsapp:"2250576412313",address:"Abidjan, Côte d’Ivoire",delivery:"Frais confirmés avec le vendeur",currency:"FCFA"});
 $("#page-content").innerHTML='<section class="panel"><div class="panel-head"><div><h2>Informations générales</h2><p>Coordonnées affichées dans la boutique</p></div></div><form id="settings-form"><div class="form-grid"><div class="field"><label>Nom de la boutique</label><input name="name" value="'+esc(s.name)+'"></div><div class="field"><label>Téléphone</label><input name="phone" value="'+esc(s.phone)+'"></div><div class="field"><label>Email de contact</label><input name="email" type="email" value="'+esc(s.email)+'"></div><div class="field"><label>Numéro WhatsApp (international)</label><input name="whatsapp" value="'+esc(s.whatsapp)+'"></div><div class="field full"><label>Adresse</label><input name="address" value="'+esc(s.address)+'"></div><div class="field full"><label>Informations livraison</label><textarea name="delivery">'+esc(s.delivery)+'</textarea></div></div><div class="form-actions"><button class="btn btn-primary">Enregistrer les paramètres</button></div></form></section><section class="panel"><div class="panel-head"><div><h2>Données de démonstration</h2><p>Réinitialiser les données fictives de ce navigateur.</p></div><button class="btn btn-light" id="reset-demo">Réinitialiser</button></div></section>';
 $("#settings-form").onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);write("settings",Object.fromEntries(f.entries()));alert("Paramètres de démonstration enregistrés.");};
 $("#reset-demo").onclick=()=>{if(confirm("Réinitialiser toutes les données fictives ?")){["products","categories","orders","clients","zones","settings"].forEach(k=>localStorage.removeItem("moringa-demo-"+k));seed();renderSettings();}};
};
const renderers={dashboard:renderDashboard,products:renderProducts,categories:renderCategories,orders:renderOrders,customers:renderCustomers,payments:renderPayments,delivery:renderDelivery,settings:renderSettings};
if(page==="login") return;
if(!localStorage.getItem("moringa-demo-auth")){location.replace("connexion.html");return;}
seed();shell();(renderers[page]||renderDashboard)();
$("#modal").addEventListener("click",e=>{if(e.target.id==="modal")closeModal();});
})();