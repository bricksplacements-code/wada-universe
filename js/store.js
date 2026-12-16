/* WADA UNIVERSE — storefront behaviour */
(function () {
  "use strict";

  var CONFIG = window.WADA_CONFIG;
  var DATA = window.WADA_CATALOG;
  var PRODUCTS = DATA.products;
  var bySlug = {};
  PRODUCTS.forEach(function (p) { bySlug[p.slug] = p; });

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var saveData = navigator.connection && navigator.connection.saveData;
  var CARD_SIZES = "(max-width: 560px) 46vw, (max-width: 960px) 46vw, (max-width: 1180px) 30vw, 23vw";
  var CATEGORIES = { women: "Women", men: "Men", accessories: "Accessories" };
  var INSTA_IMAGES = ["look3-01", "look1-05", "look2-04", "gown-03", "look4-04", "men-02"];

  /* ---------- small helpers ---------- */

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function icon(name) {
    return '<svg aria-hidden="true"><use href="#i-' + name + '"/></svg>';
  }

  function img(name, alt, sizes, decorative) {
    return '<img src="assets/img/' + name + '-800.jpg" srcset="assets/img/' + name + '-800.jpg 800w, assets/img/' + name +
      '.jpg 1600w" sizes="' + sizes + '"' + (decorative ? ' alt="" aria-hidden="true"' : ' alt="' + esc(alt || "") + '"') +
      ' loading="lazy" decoding="async">';
  }

  function money(amount) {
    try {
      return new Intl.NumberFormat(undefined, { style: "currency", currency: CONFIG.shop.currency, maximumFractionDigits: 0 }).format(amount);
    } catch (err) {
      return CONFIG.shop.currency + " " + amount;
    }
  }

  function priceText(product) {
    return product.price == null ? CONFIG.shop.priceOnRequest : money(product.price);
  }

  function lookLabel(look) {
    return look ? "Look 0" + look : "";
  }

  function instagramUrl() {
    return "https://www.instagram.com/" + CONFIG.brand.instagram + "/";
  }

  function instagramMessageUrl() {
    return "https://ig.me/m/" + CONFIG.brand.instagram;
  }

  var store = {
    get: function (key, fallback) {
      try {
        var raw = window.localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (err) { return fallback; }
    },
    set: function (key, value) {
      try { window.localStorage.setItem(key, JSON.stringify(value)); } catch (err) { /* storage unavailable */ }
    }
  };

  /* ---------- bag ---------- */

  var cart = store.get("wada.cart", []).filter(function (item) { return bySlug[item.slug]; });

  function cartCount() {
    return cart.reduce(function (sum, item) { return sum + item.qty; }, 0);
  }

  function cartIsPriced() {
    return cart.length > 0 && cart.every(function (item) { return bySlug[item.slug].price != null; });
  }

  function cartTotal() {
    return cart.reduce(function (sum, item) { return sum + (bySlug[item.slug].price || 0) * item.qty; }, 0);
  }

  function saveCart() {
    store.set("wada.cart", cart);
    updateBagCount();
  }

  function addToCart(slug, size, qty) {
    var key = slug + "|" + (size || "");
    var existing = cart.find(function (item) { return item.slug === slug && (item.size || "") === (size || ""); });
    if (existing) {
      existing.qty = Math.min(99, existing.qty + qty);
    } else {
      cart.push({ slug: slug, size: size || "", qty: Math.min(99, qty) });
    }
    saveCart();
    renderBag();
    toast("Added to your bag");
    openBag();
  }

  function changeQty(index, delta) {
    var item = cart[index];
    if (!item) return;
    item.qty += delta;
    if (item.qty <= 0) cart.splice(index, 1);
    saveCart();
    renderBag();
    renderCheckoutIfVisible();
  }

  function removeFromCart(index) {
    cart.splice(index, 1);
    saveCart();
    renderBag();
    renderCheckoutIfVisible();
  }

  function updateBagCount() {
    var count = cartCount();
    document.querySelectorAll("[data-bag-count]").forEach(function (el) {
      el.textContent = count;
      el.classList.toggle("is-empty", count === 0);
      el.classList.remove("is-bump");
      void el.offsetWidth;
      el.classList.add("is-bump");
    });
    document.querySelectorAll("[data-bag-count-inline]").forEach(function (el) {
      el.textContent = count ? "(" + count + ")" : "";
    });
  }

  /* ---------- toast ---------- */

  var toastTimer = 0;
  function toast(message) {
    var el = document.querySelector("[data-toast]");
    if (!el) return;
    el.textContent = message;
    el.classList.add("is-show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () { el.classList.remove("is-show"); }, 2400);
  }

  /* ---------- reveal on scroll ---------- */

  var revealObserver = ("IntersectionObserver" in window) ? new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-in");
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: "0px 0px -6% 0px" }) : null;

  function observeReveals(scope) {
    var nodes = (scope || document).querySelectorAll(".reveal:not(.is-in)");
    if (revealObserver) {
      nodes.forEach(function (node) { revealObserver.observe(node); });
    } else {
      nodes.forEach(function (node) { node.classList.add("is-in"); });
    }
  }

  // Hero copy fades in straight away (the scroll observer's negative bottom margin
  // would otherwise leave items sitting at the very bottom edge of the film hidden).
  function revealHero(home) {
    var nodes = home.querySelectorAll(".hero .reveal");
    function show() { nodes.forEach(function (node) { node.classList.add("is-in"); }); }
    if (reduceMotion) show();
    else requestAnimationFrame(function () { requestAnimationFrame(show); });
  }

  /* ---------- product card ---------- */

  function card(product, index) {
    var second = product.images[1] || product.images[0];
    return '<article class="card reveal" style="--d:' + ((index % 4) * 0.07).toFixed(2) + 's">' +
      '<div class="card__media">' +
        img(product.images[0], product.alt, CARD_SIZES) +
        img(second, "", CARD_SIZES, true) +
        (product.look ? '<span class="card__tag">' + lookLabel(product.look) + '</span>' : "") +
        '<a class="card__open" href="#/piece/' + product.slug + '" aria-label="View ' + esc(product.name) + '"></a>' +
        '<button class="card__quick" type="button" data-quick="' + product.slug + '">Quick view</button>' +
      '</div>' +
      '<h3 class="card__name"><a href="#/piece/' + product.slug + '">' + esc(product.name) + '</a></h3>' +
      '<p class="card__meta">' + priceText(product) + '</p>' +
    '</article>';
  }

  function grid(products) {
    if (!products.length) {
      return '<div class="product-grid" data-grid><p class="card__empty">Pieces are coming soon to this edit.</p></div>';
    }
    return '<div class="product-grid" data-grid>' + products.map(card).join("") + '</div>';
  }

  function filterProducts(category, look) {
    return PRODUCTS.filter(function (p) {
      if (category && p.category !== category) return false;
      if (look && p.look !== look) return false;
      return true;
    });
  }

  function lookCard(look, big) {
    var count = filterProducts(null, look.id).length;
    return '<article class="look-card reveal">' +
      '<a class="look-card__media" href="#/look/' + look.id + '" aria-label="' + esc(look.name) + '">' +
        img(look.image, "Model wearing " + look.name + " — " + look.line, big ? "(max-width: 960px) 100vw, 46vw" : "(max-width: 560px) 46vw, 23vw") +
      '</a>' +
      '<p class="look-card__name">' + esc(look.name) + '</p>' +
      '<p class="look-card__line">' + esc(look.line) + '</p>' +
      (big ? '<p class="look-card__model">Model ' + esc(look.model) + ' · ' + count + ' ' + (count === 1 ? "piece" : "pieces") + '</p>' : "") +
      '<a class="link-u look-card__link" href="#/look/' + look.id + '">Shop the look ' + icon("arrow-right") + '</a>' +
    '</article>';
  }

  /* ---------- home sections filled from the catalogue ---------- */

  function renderHome() {
    var homeGrid = document.querySelector('[data-grid="home"]');
    if (homeGrid) {
      homeGrid.innerHTML = PRODUCTS.filter(function (p) { return p.featured; }).slice(0, 8).map(card).join("");
    }
    var looks = document.querySelector("[data-looks]");
    if (looks) {
      looks.innerHTML = DATA.looks.map(function (look) { return lookCard(look, false); }).join("");
    }
    var insta = document.querySelector("[data-insta]");
    if (insta) {
      insta.innerHTML = INSTA_IMAGES.map(function (name) {
        return '<a href="' + instagramUrl() + '" target="_blank" rel="noopener" aria-label="Wada Universe on Instagram">' + img(name, "Wada Universe on Instagram", "(max-width: 560px) 50vw, 16vw", true) + '</a>';
      }).join("");
    }
  }

  /* ---------- router ---------- */

  var positions = {};
  var currentHash = null;
  var forwardNavigation = false;

  function parseHash() {
    var raw = window.location.hash.replace(/^#\/?/, "");
    return raw.split("/").filter(Boolean).map(function (part) {
      try { return decodeURIComponent(part); } catch (err) { return part; }
    });
  }

  function setActiveNav(name, sub) {
    document.querySelectorAll("[data-nav]").forEach(function (link) {
      var active = (name === "looks" && link.dataset.nav === "looks") ||
        (name === "shop" && link.dataset.nav === "shop" && sub !== "men") ||
        (name === "shop" && sub === "men" && link.dataset.nav === "men") ||
        (name === "concept" && link.dataset.nav === "concept");
      if (active) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }

  function route() {
    if (window.location.hash && window.location.hash.indexOf("#/") !== 0) return; // in-page anchor such as #main
    var newHash = window.location.hash || "#/";
    if (currentHash !== null) positions[currentHash] = window.scrollY;
    var isBack = !forwardNavigation && positions[newHash] != null;
    currentHash = newHash;
    forwardNavigation = false;

    closeBag();
    closeQuick();
    closeMenu();

    var parts = parseHash();
    var name = parts[0] || "";
    var home = document.getElementById("home");
    var page = document.getElementById("page");
    var isHome = !name || !["shop", "look", "piece", "looks", "concept", "care", "checkout", "order"].includes(name);

    home.hidden = !isHome;
    page.hidden = isHome;
    document.body.classList.toggle("route-home", isHome);
    setActiveNav(isHome ? "" : name, parts[1]);

    if (isHome) {
      revealHero(home);
      observeReveals(home);
      setupVideos(home);
    } else {
      page.innerHTML = renderPage(parts);
      afterRender(page);
      observeReveals(page);
    }

    jumpTo(isBack ? positions[newHash] : 0);
    updateHeaderState();
  }

  function jumpTo(y) {
    var root = document.documentElement;
    var previous = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    window.scrollTo(0, y || 0);
    root.style.scrollBehavior = previous;
  }

  function renderPage(parts) {
    var name = parts[0];
    var sub = parts[1];
    if (name === "shop") return shopPage(CATEGORIES[sub] ? sub : null, null);
    if (name === "look") return shopPage(null, parseInt(sub, 10) || null);
    if (name === "looks") return looksPage();
    if (name === "piece") {
      var product = bySlug[sub];
      return product ? piecePage(product) : '<div class="container"><div class="page-head"><h1 class="display">Piece not found.</h1></div><a class="btn" href="#/shop">Back to the collection</a></div>';
    }
    if (name === "concept") return storyPage();
    if (name === "care") return carePage();
    if (name === "checkout") return checkoutPage();
    if (name === "order") return orderPage(sub);
    return "";
  }

  function afterRender(scope) {
    setupVideos(scope);
  }

  /* ---------- pages ---------- */

  function chips(category, look) {
    function chip(href, label, active) {
      return '<a class="chip' + (active ? " is-active" : "") + '" href="' + href + '"' + (active ? ' aria-current="page"' : "") + '>' + label + '</a>';
    }
    return '<div class="chips" aria-label="Filter pieces">' +
      chip("#/shop", "All", !category && !look) +
      chip("#/shop/women", "Women", category === "women") +
      chip("#/shop/men", "Men", category === "men") +
      chip("#/shop/accessories", "Accessories", category === "accessories") +
      DATA.looks.map(function (item) { return chip("#/look/" + item.id, item.name, look === item.id); }).join("") +
    '</div>';
  }

  function shopPage(category, look) {
    var products = filterProducts(category, look);
    var lookData = look ? DATA.looks.find(function (item) { return item.id === look; }) : null;
    var title = lookData ? lookData.name : category ? CATEGORIES[category] : "The collection";
    var line = lookData ? lookData.line : category === "women" ? "Beaded, head to toe." :
      category === "men" ? "Beads, tailored." : category === "accessories" ? "The finishing strand." : "Every piece, in one place.";
    return '<div class="container">' +
      '<header class="page-head"><div><p class="eyebrow">Shop</p><h1 class="display">' + esc(title) + ' <em>' + esc(line) + '</em></h1></div>' +
      '<p class="page-head__count">' + products.length + ' ' + (products.length === 1 ? "piece" : "pieces") + '</p></header>' +
      chips(category, look) +
      grid(products) +
    '</div>';
  }

  function looksPage() {
    return '<div class="container">' +
      '<header class="page-head"><div><p class="eyebrow">Shop by look</p><h1 class="display">Four looks, <em>one universe.</em></h1></div></header>' +
      '<div class="looks-page">' + DATA.looks.map(function (look) { return lookCard(look, true); }).join("") + '</div>' +
    '</div>';
  }

  function piecePage(product) {
    var sizes = CONFIG.shop.sizes || [];
    var thumbs = product.images.map(function (name, index) {
      return '<button class="piece__thumb' + (index === 0 ? " is-active" : "") + '" type="button" data-thumb="' + index + '" aria-label="Photo ' + (index + 1) + '">' +
        img(name, "", "140px", true) + '</button>';
    }).join("");
    if (product.video) {
      thumbs += '<button class="piece__thumb" type="button" data-thumb="video" aria-label="Watch the film">' +
        '<img src="assets/img/' + product.video + '-video-poster.jpg" alt="" aria-hidden="true" loading="lazy" decoding="async"></button>';
    }
    var related = PRODUCTS.filter(function (p) { return p.slug !== product.slug && (p.look === product.look || p.category === product.category); }).slice(0, 4);

    return '<div class="container">' +
      '<nav class="breadcrumb" aria-label="Breadcrumb"><a href="#/">Home</a><span aria-hidden="true">/</span><a href="#/shop">Shop</a><span aria-hidden="true">/</span><span aria-current="page">' + esc(product.name) + '</span></nav>' +
      '<article class="piece">' +
        '<div class="piece__gallery">' +
          '<div class="piece__main" data-main>' + img(product.images[0], product.alt, "(max-width: 960px) 100vw, 56vw") + '</div>' +
          '<div class="piece__thumbs" data-thumbs>' + thumbs + '</div>' +
        '</div>' +
        '<div class="piece__info">' +
          '<p class="eyebrow">' + esc(CATEGORIES[product.category]) + (product.look ? " · " + lookLabel(product.look) : "") + '</p>' +
          '<h1 class="piece__name">' + esc(product.name) + '</h1>' +
          '<p class="piece__price">' + priceText(product) + '</p>' +
          '<p class="lede piece__desc">' + esc(product.description) + '</p>' +
          '<ul class="piece__details">' + product.details.map(function (d) { return '<li>' + esc(d) + '</li>'; }).join("") + '</ul>' +
          sizeSelector(sizes) +
          '<div class="piece__buy">' +
            '<div class="piece__option piece__option--qty"><span>Quantity</span>' + stepper() + '</div>' +
            '<button class="btn btn--solid btn--block" type="button" data-add="' + product.slug + '">Add to bag</button>' +
          '</div>' +
          enquireProduct(product) +
        '</div>' +
      '</article>' +
      (related.length ? '<section class="piece__related"><h2 class="display">Complete <em>the look.</em></h2>' + grid(related) + '</section>' : "") +
    '</div>';
  }

  function sizeSelector(sizes) {
    if (!sizes.length) return "";
    return '<div class="piece__option"><span>Size</span>' +
      '<div class="sizes" role="group" aria-label="Size" data-size-group>' +
        sizes.map(function (size) { return '<button class="size" type="button" data-size="' + esc(size) + '">' + esc(size) + '</button>'; }).join("") +
      '</div><p class="size-hint" data-size-hint hidden>Please choose a size</p></div>';
  }

  function stepper() {
    return '<div class="stepper" data-stepper>' +
      '<button type="button" data-step="-1" aria-label="Decrease quantity">' + icon("minus") + '</button>' +
      '<output data-qty aria-live="polite">1</output>' +
      '<button type="button" data-step="1" aria-label="Increase quantity">' + icon("plus") + '</button>' +
    '</div>';
  }

  function enquireProduct(product) {
    var text = "Hello Wada Universe, I would like to enquire about the " + product.name + ".";
    var links = [];
    links.push('<a href="' + instagramMessageUrl() + '" target="_blank" rel="noopener">Instagram</a>');
    if (CONFIG.brand.email) links.push('<a href="mailto:' + CONFIG.brand.email + "?subject=" + encodeURIComponent("Enquiry — " + product.name) + "&body=" + encodeURIComponent(text) + '">Email</a>');
    if (CONFIG.brand.whatsapp) links.push('<a href="https://wa.me/' + CONFIG.brand.whatsapp + "?text=" + encodeURIComponent(text) + '" target="_blank" rel="noopener">WhatsApp</a>');
    return '<div class="piece__enquire"><span>Enquire</span>' + links.join("") + '</div>';
  }

  function storyPage() {
    return '<div class="container"><div class="story">' +
      '<p class="eyebrow">Our story</p>' +
      '<h1 class="story__lead">Where tradition <em>meets creativity.</em></h1>' +
      '<div class="story__cols">' +
        '<div><p>“Welcome to the WADA Universe. A universe of creativity. A foundation of faith. A journey led by God.”</p></div>' +
        '<div><p>“This collection is inspired by the rich culture of the Oromo people, known for their beautiful beadwork, unique styling, and meaningful accessories.”</p>' +
        '<p>“In Oromo tradition, beads are more than decoration — they represent identity, social status, and personal expression through color and pattern. I wanted to bring these traditional elements into a modern fashion space by reinterpreting them in a contemporary way.”</p></div>' +
      '</div>' +
      '<div class="story__images">' +
        '<figure>' + img("look2-10", "Model in a beaded collar top and bead-fringe trousers", "(max-width: 960px) 100vw, 50vw") + '</figure>' +
        '<figure>' + img("look3-06", "Portrait of a model in a blue and green beaded headband", "(max-width: 960px) 50vw, 25vw") + '</figure>' +
        '<figure>' + img("look4-02", "Model in a red beaded cowl top and black wide-leg trousers", "(max-width: 960px) 50vw, 25vw") + '</figure>' +
      '</div>' +
      '<blockquote class="story__quote"><p>“A new universe is taking shape.”</p><cite>Wada Universe</cite></blockquote>' +
      '<p class="credit" style="margin-top:28px">Photography ' + esc(DATA.photography) + ' · Made in Ethiopia</p>' +
      '<div style="margin-top:40px"><a class="btn" href="#/shop">Explore the collection</a></div>' +
    '</div></div>';
  }

  function carePage() {
    var contact = ['<p>For sizing, orders and anything else, write to us on <a href="' + instagramUrl() + '" target="_blank" rel="noopener">Instagram @' + esc(CONFIG.brand.instagram) + '</a>'];
    if (CONFIG.brand.email) contact.push(' or by <a href="mailto:' + CONFIG.brand.email + '">email</a>');
    if (CONFIG.brand.whatsapp) contact.push(' or on <a href="https://wa.me/' + CONFIG.brand.whatsapp + '" target="_blank" rel="noopener">WhatsApp</a>');
    contact.push(".</p>");
    var sections = "";
    if (CONFIG.care.shipping) sections += '<h2>Shipping &amp; delivery</h2><p>' + esc(CONFIG.care.shipping) + '</p>';
    if (CONFIG.care.returns) sections += '<h2>Returns</h2><p>' + esc(CONFIG.care.returns) + '</p>';
    if (CONFIG.care.sizing) sections += '<h2>Sizing</h2><p>' + esc(CONFIG.care.sizing) + '</p>';
    return '<div class="container"><div class="care">' +
      '<p class="eyebrow">Client care</p><h1 class="display" style="margin-top:14px">We are <em>here for you.</em></h1>' +
      '<div style="margin-top:30px">' + contact.join("") + '</div>' +
      (sections || '<h2>Orders &amp; delivery</h2><p>When you send an order request, we reply personally to confirm availability, price and delivery before anything is paid.</p>') +
    '</div></div>';
  }

  /* ---------- checkout ---------- */

  function checkoutPage() {
    if (!cart.length) {
      return '<div class="container"><div class="bag__empty"><p>Your bag is empty.</p><a class="btn" href="#/shop" style="margin-top:26px">Explore the collection</a></div></div>';
    }
    var priced = cartIsPriced();
    return '<div class="container"><div class="checkout">' +
      '<div>' +
        '<p class="eyebrow">Checkout</p>' +
        '<h1 class="display" style="margin-top:14px">' + (priced ? "Almost <em>yours.</em>" : "Request <em>your order.</em>") + '</h1>' +
        '<p class="lede checkout__intro">Tell us where to send your pieces. We confirm availability, price and delivery with you personally before anything is paid.</p>' +
        '<form data-checkout novalidate>' +
          '<div class="form-section"><span>Contact</span>' +
            field("name", "Full name", "text", true) +
            field("email", "Email", "email", true) +
            field("phone", "Phone (optional)", "tel", false) +
          '</div>' +
          '<div class="form-section"><span>Delivery</span>' +
            field("country", "Country", "text", true) +
            '<div class="field-row">' + field("city", "City", "text", true) + field("postcode", "Postcode (optional)", "text", false) + '</div>' +
            field("address", "Address", "textarea", true) +
          '</div>' +
          '<div class="form-section"><span>Notes</span>' +
            field("note", "Anything we should know — measurements, dates, gift wrapping", "textarea", false) +
          '</div>' +
          (CONFIG.shop.checkoutNote ? '<p class="summary__note">' + esc(CONFIG.shop.checkoutNote) + '</p>' : "") +
          '<button class="btn btn--solid" type="submit" style="margin-top:34px">Prepare my order request</button>' +
        '</form>' +
      '</div>' +
      '<aside class="summary" aria-label="Order summary"><h2>Your order</h2>' + summaryItems() +
        (priced ? '<div class="summary__total"><span>Subtotal</span><strong>' + money(cartTotal()) + '</strong></div>' : "") +
        '<p class="summary__note">' + (priced ? "Delivery is confirmed with you before payment." : "Prices are confirmed with you before payment.") + '</p>' +
      '</aside>' +
    '</div></div>';
  }

  function field(name, label, type, required) {
    var control = type === "textarea"
      ? '<textarea id="f-' + name + '" name="' + name + '" rows="' + (name === "address" ? "2" : "3") + '"' + (required ? " required" : "") + '></textarea>'
      : '<input id="f-' + name + '" name="' + name + '" type="' + type + '" autocomplete="' + ({ name: "name", email: "email", phone: "tel", country: "country-name", city: "address-level2", postcode: "postal-code", address: "street-address" }[name] || "off") + '"' + (required ? " required" : "") + '>';
    return '<div class="field" data-field="' + name + '"><label for="f-' + name + '">' + label + '</label>' + control + '<span class="field__error" data-error hidden></span></div>';
  }

  function summaryItems() {
    return cart.map(function (item) {
      var product = bySlug[item.slug];
      return '<div class="summary__item">' + img(product.images[0], "", "64px", true) +
        '<div><h3>' + esc(product.name) + '</h3><p>' + (item.size ? "Size " + esc(item.size) + " · " : "") + item.qty + " × " + priceText(product) + '</p></div>' +
        '</div>';
    }).join("");
  }

  function renderCheckoutIfVisible() {
    var form = document.querySelector("[data-checkout]");
    if (!form) return;
    var typed = {};
    Array.prototype.forEach.call(form.elements, function (control) {
      if (control.name) typed[control.name] = control.value;
    });
    var page = document.getElementById("page");
    page.innerHTML = checkoutPage();
    var fresh = page.querySelector("[data-checkout]");
    if (fresh) {
      Array.prototype.forEach.call(fresh.elements, function (control) {
        if (control.name && typed[control.name]) control.value = typed[control.name];
      });
    }
    observeReveals(page);
  }

  function readField(form, name) {
    var input = form.elements[name];
    return input ? input.value.trim() : "";
  }

  function submitCheckout(form) {
    var valid = true;
    var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(readField(form, "email"));
    ["name", "email", "country", "city", "address"].forEach(function (name) {
      var wrapper = form.querySelector('[data-field="' + name + '"]');
      var input = form.elements[name];
      var error = wrapper.querySelector("[data-error]");
      var problem = !input.value.trim() ? "This field is needed." : (name === "email" && !emailOk) ? "Please enter a valid email address." : "";
      wrapper.classList.toggle("is-invalid", !!problem);
      error.hidden = !problem;
      error.textContent = problem;
      if (problem) valid = false;
    });
    if (!valid) {
      var firstInvalid = form.querySelector(".is-invalid input, .is-invalid textarea");
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    var order = {
      ref: "WU-" + Math.random().toString(36).slice(2, 8).toUpperCase(),
      createdAt: new Date().toISOString(),
      items: cart.map(function (item) {
        var product = bySlug[item.slug];
        return { slug: item.slug, name: product.name, size: item.size, qty: item.qty, price: product.price };
      }),
      customer: {
        name: readField(form, "name"),
        email: readField(form, "email"),
        phone: readField(form, "phone"),
        country: readField(form, "country"),
        city: readField(form, "city"),
        postcode: readField(form, "postcode"),
        address: readField(form, "address"),
        note: readField(form, "note")
      }
    };
    var orders = store.get("wada.orders", []);
    orders.push(order);
    store.set("wada.orders", orders);
    cart = [];
    saveCart();
    renderBag();
    window.location.hash = "#/order/" + order.ref;
  }

  function orderText(order) {
    var priced = order.items.every(function (item) { return item.price != null; });
    var lines = ["WADA UNIVERSE — Order request " + order.ref, ""];
    order.items.forEach(function (item, index) {
      lines.push((index + 1) + ". " + item.qty + " × " + item.name + (item.size ? " (Size " + item.size + ")" : "") + " — " +
        (item.price != null ? money(item.price) : CONFIG.shop.priceOnRequest));
    });
    if (priced) lines.push("", "Subtotal: " + money(order.items.reduce(function (sum, item) { return sum + item.price * item.qty; }, 0)));
    var c = order.customer;
    lines.push("", "Name: " + c.name, "Email: " + c.email);
    if (c.phone) lines.push("Phone: " + c.phone);
    lines.push("Deliver to: " + c.address + ", " + c.city + (c.postcode ? ", " + c.postcode : "") + ", " + c.country);
    if (c.note) lines.push("Notes: " + c.note);
    return lines.join("\n");
  }

  function orderChannels(order) {
    var text = orderText(order);
    var list = [];
    if (CONFIG.brand.whatsapp) {
      list.push({ id: "whatsapp", label: "Send on WhatsApp", note: "Opens WhatsApp with your order", href: "https://wa.me/" + CONFIG.brand.whatsapp + "?text=" + encodeURIComponent(text) });
    }
    if (CONFIG.brand.email) {
      list.push({ id: "email", label: "Send by email", note: "Opens your email app", href: "mailto:" + CONFIG.brand.email + "?subject=" + encodeURIComponent("Order request " + order.ref) + "&body=" + encodeURIComponent(text) });
    }
    list.push({ id: "instagram", label: "Send by Instagram message", note: "Copies your order, then opens a message to @" + CONFIG.brand.instagram, href: instagramMessageUrl(), copyFirst: true });
    return { text: text, list: list };
  }

  function orderPage(ref) {
    var order = store.get("wada.orders", []).find(function (item) { return item.ref === ref; });
    if (!order) {
      return '<div class="container"><div class="page-head"><h1 class="display">Order not found.</h1></div><a class="btn" href="#/shop">Back to the collection</a></div>';
    }
    var channels = orderChannels(order);
    var firstName = order.customer.name.split(" ")[0] || "thank you";
    return '<div class="container"><div class="order-ready">' +
      '<p class="eyebrow">Order request</p>' +
      '<h1 class="display order-ready__title">Thank you, <em>' + esc(firstName) + '.</em></h1>' +
      '<p class="order-ready__ref">Reference ' + esc(order.ref) + '</p>' +
      '<p>Your order request is ready. Send it to us through one of the options below. We reply personally to confirm availability, price and delivery before anything is paid.</p>' +
      '<div class="order-ready__channels">' +
        channels.list.map(function (channel) {
          return '<a class="btn" href="' + channel.href + '" target="_blank" rel="noopener" data-channel="' + channel.id + '">' +
            '<span>' + channel.label + '</span><small>' + esc(channel.note) + '</small></a>';
        }).join("") +
        '<button class="btn" type="button" data-copy-order="' + esc(order.ref) + '"><span>Copy order details</span><small>For any other channel</small></button>' +
      '</div>' +
      '<pre class="order-ready__details">' + esc(channels.text) + '</pre>' +
      '<div style="margin-top:30px"><a class="link-u" href="#/shop">Continue shopping ' + icon("arrow-right") + '</a></div>' +
    '</div></div>';
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve, reject) {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      try { document.execCommand("copy") ? resolve() : reject(new Error("copy failed")); }
      catch (err) { reject(err); }
      document.body.removeChild(area);
    });
  }

  /* ---------- bag drawer ---------- */

  var lastFocused = null;

  function renderBag() {
    var body = document.querySelector("[data-bag-body]");
    if (!body) return;
    if (!cart.length) {
      body.innerHTML = '<div class="bag__empty"><p>Your bag is empty.</p><a class="btn" href="#/shop">Explore the collection</a></div>';
      return;
    }
    var priced = cartIsPriced();
    body.innerHTML = cart.map(function (item, index) {
      var product = bySlug[item.slug];
      return '<div class="bag-item">' +
        '<a href="#/piece/' + product.slug + '" aria-hidden="true" tabindex="-1">' + img(product.images[0], "", "76px", true) + '</a>' +
        '<div><h3><a href="#/piece/' + product.slug + '">' + esc(product.name) + '</a></h3>' +
          '<p class="bag-item__meta">' + (item.size ? "Size " + esc(item.size) + " · " : "") + priceText(product) + '</p>' +
          '<div class="bag-item__actions">' +
            '<div class="stepper" data-stepper data-cart-index="' + index + '">' +
              '<button type="button" data-step="-1" aria-label="Decrease quantity of ' + esc(product.name) + '">' + icon("minus") + '</button>' +
              '<output aria-label="Quantity">' + item.qty + '</output>' +
              '<button type="button" data-step="1" aria-label="Increase quantity of ' + esc(product.name) + '">' + icon("plus") + '</button>' +
            '</div>' +
            '<button class="bag-item__remove" type="button" data-remove="' + index + '">Remove</button>' +
          '</div>' +
        '</div>' +
      '</div>';
    }).join("") +
    '<div class="bag__foot">' +
      (priced ? '<div class="bag__total"><span>Subtotal</span><span>' + money(cartTotal()) + '</span></div>' : "") +
      '<p class="bag__note">' + (priced ? "Delivery is confirmed with you before payment." : "Prices are confirmed with you before payment.") + '</p>' +
      '<button class="btn btn--solid btn--block" type="button" data-action="checkout">' + (priced ? "Checkout" : "Request these pieces") + '</button>' +
    '</div>';
  }

  function openBag() {
    var bag = document.getElementById("bag");
    var overlay = document.querySelector("[data-overlay]");
    if (!bag || !bag.hidden) return;
    lastFocused = document.activeElement;
    renderBag();
    bag.hidden = false;
    overlay.hidden = false;
    document.body.classList.add("is-locked");
    var close = bag.querySelector('[data-action="close-bag"]');
    if (close) close.focus();
  }

  function closeBag() {
    var bag = document.getElementById("bag");
    var overlay = document.querySelector("[data-overlay]");
    if (!bag || bag.hidden) return;
    bag.hidden = true;
    overlay.hidden = true;
    document.body.classList.remove("is-locked");
    if (lastFocused && document.contains(lastFocused)) lastFocused.focus();
    lastFocused = null;
  }

  /* ---------- quick view ---------- */

  function openQuick(slug) {
    var product = bySlug[slug];
    var quick = document.getElementById("quick");
    if (!product || !quick) return;
    lastFocused = document.activeElement;
    var sizes = CONFIG.shop.sizes || [];
    quick.innerHTML = '<div class="quick__panel">' +
      '<div class="quick__media" data-quick-media>' + img(product.images[0], product.alt, "(max-width: 960px) 100vw, 50vw") + '</div>' +
      '<div class="quick__info">' +
        '<button class="round-btn quick__close" type="button" data-action="close-quick" aria-label="Close quick view">' + icon("close") + '</button>' +
        '<p class="eyebrow">' + esc(CATEGORIES[product.category]) + (product.look ? " · " + lookLabel(product.look) : "") + '</p>' +
        '<h2 class="piece__name" style="margin-top:14px">' + esc(product.name) + '</h2>' +
        '<p class="piece__price">' + priceText(product) + '</p>' +
        '<p class="lede piece__desc">' + esc(product.description) + '</p>' +
        sizeSelector(sizes) +
        '<div class="piece__buy">' +
          '<div class="piece__option piece__option--qty"><span>Quantity</span>' + stepper() + '</div>' +
          '<button class="btn btn--solid btn--block" type="button" data-add="' + product.slug + '">Add to bag</button>' +
        '</div>' +
        '<a class="link-u quick__full" href="#/piece/' + product.slug + '">View full details ' + icon("arrow-right") + '</a>' +
      '</div>' +
    '</div>';
    quick.hidden = false;
    document.body.classList.add("is-locked");
    var close = quick.querySelector('[data-action="close-quick"]');
    if (close) close.focus();
  }

  function closeQuick() {
    var quick = document.getElementById("quick");
    if (!quick || quick.hidden) return;
    quick.hidden = true;
    quick.innerHTML = "";
    document.body.classList.remove("is-locked");
    if (lastFocused && document.contains(lastFocused)) lastFocused.focus();
    lastFocused = null;
  }

  /* ---------- mobile menu ---------- */

  function closeMenu() {
    var menu = document.getElementById("mobileMenu");
    var toggle = document.querySelector('[data-action="toggle-menu"]');
    if (!menu || menu.hidden) return;
    menu.hidden = true;
    document.body.classList.remove("is-locked");
    document.body.classList.remove("menu-open");
    if (toggle) {
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Open menu");
    }
  }

  function toggleMenu() {
    var menu = document.getElementById("mobileMenu");
    var toggle = document.querySelector('[data-action="toggle-menu"]');
    var opening = menu.hidden;
    if (opening) {
      menu.hidden = false;
      document.body.classList.add("is-locked");
      document.body.classList.add("menu-open");
    } else {
      closeMenu();
      return;
    }
    toggle.setAttribute("aria-expanded", "true");
    toggle.setAttribute("aria-label", "Close menu");
  }

  /* ---------- video ---------- */

  function canAutoplay(video) {
    return !reduceMotion && !saveData && video.canPlayType && video.canPlayType("video/mp4") !== "";
  }

  function setupVideos(scope) {
    (scope || document).querySelectorAll("video").forEach(function (video) {
      if (video.dataset.ready) return;
      video.dataset.ready = "1";
      if (!("IntersectionObserver" in window) || !canAutoplay(video)) return;
      var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var attempt = video.play();
            if (attempt && attempt.catch) attempt.catch(function () { /* autoplay refused; the poster stays */ });
          } else {
            video.pause();
          }
        });
      }, { threshold: 0.2 });
      observer.observe(video);
      video.addEventListener("play", function () { syncHeroToggle(video); });
      video.addEventListener("pause", function () { syncHeroToggle(video); });
    });
  }

  function syncHeroToggle(video) {
    var button = document.querySelector('[data-action="toggle-hero"]');
    if (!button || video !== document.querySelector("[data-hero-video]")) return;
    var paused = video.paused;
    button.classList.toggle("is-paused", paused);
    button.setAttribute("aria-pressed", paused ? "true" : "false");
    button.setAttribute("aria-label", paused ? "Play film" : "Pause film");
  }

  /* ---------- header state ---------- */

  function updateHeaderState() {
    var header = document.querySelector("[data-header]");
    if (!header) return;
    var scrolled = window.scrollY > 8;
    header.classList.toggle("is-scrolled", scrolled);
    header.classList.remove("is-over-hero");
  }

  // Keeps the home hero exactly one viewport tall below the announcement bar.
  function measureAnnouncement() {
    var bar = document.querySelector(".announcement");
    if (!bar) return;
    document.documentElement.style.setProperty("--announce-h", bar.offsetHeight + "px");
  }

  /* ---------- footer details ---------- */

  function renderFooter() {
    document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = String(new Date().getFullYear()); });
    var social = document.querySelector("[data-social]");
    if (social) {
      var handles = [CONFIG.brand.instagram].concat(CONFIG.brand.instagramSecond ? [CONFIG.brand.instagramSecond] : []);
      social.innerHTML = handles.map(function (handle) {
        return '<a href="https://www.instagram.com/' + encodeURIComponent(handle) + '/" target="_blank" rel="noopener">' + icon("instagram") + '@' + esc(handle) + '</a>';
      }).join("");
    }
    var contact = document.querySelector("[data-footer-contact]");
    if (contact && CONFIG.brand.email) contact.innerHTML = '<a href="mailto:' + CONFIG.brand.email + '">Email us</a>';
    var instagramLink = document.querySelector('.site-header__actions .icon-link');
    if (instagramLink) instagramLink.href = instagramUrl();
    var menuIg = document.querySelector(".mobile-menu__ig");
    if (menuIg) {
      menuIg.href = instagramUrl();
      menuIg.textContent = "Instagram — @" + CONFIG.brand.instagram;
    }
    if (CONFIG.newsletter.endpoint) {
      var about = document.querySelector(".site-footer__about");
      about.insertAdjacentHTML("beforeend", '<form class="newsletter" action="' + esc(CONFIG.newsletter.endpoint) + '" method="post"><h3>Join the universe</h3><div class="newsletter__row"><label class="sr-only" for="newsletterEmail">Email address</label><input id="newsletterEmail" type="email" name="email" placeholder="Your email address" required><button type="submit">Subscribe</button></div></form>');
    }
  }

  /* ---------- events ---------- */

  function bindEvents() {
    // Links inside the store navigate forward: scroll to the top of the new view.
    document.addEventListener("click", function (event) {
      var link = event.target.closest('a[href^="#/"]');
      if (link) forwardNavigation = true;
    });

    document.addEventListener("click", function (event) {
      var target = event.target;

      var action = target.closest("[data-action]");
      if (action && !target.closest("[data-stepper]")) {
        var name = action.dataset.action;
        if (name === "open-bag") { event.preventDefault(); openBag(); return; }
          if (name === "close-bag") { closeBag(); return; }
          if (name === "close-quick") { closeQuick(); return; }
          if (name === "toggle-menu") { toggleMenu(); return; }
          if (name === "toggle-hero") {
            var heroVideo = document.querySelector("[data-hero-video]");
            if (heroVideo) {
              if (heroVideo.paused) heroVideo.play().catch(function () {});
              else heroVideo.pause();
              syncHeroToggle(heroVideo);
            }
            return;
          }
          if (name === "checkout") { forwardNavigation = true; window.location.hash = "#/checkout"; return; }
        if (name === "runway-prev" || name === "runway-next") {
          var track = document.querySelector("[data-runway]");
          if (track) track.scrollBy({ left: (name === "runway-next" ? 1 : -1) * track.clientWidth * 0.8, behavior: reduceMotion ? "auto" : "smooth" });
          return;
        }
      }

      var quickButton = target.closest("[data-quick]");
      if (quickButton) { openQuick(quickButton.dataset.quick); return; }

      var addButton = target.closest("[data-add]");
      if (addButton) {
        var scope = addButton.closest(".quick__info") || addButton.closest(".piece__info") || document;
        var group = scope.querySelector("[data-size-group]");
        var size = group ? (group.dataset.value || "") : "";
        if (group && !size) {
          var hint = scope.querySelector("[data-size-hint]");
          if (hint) hint.hidden = false;
          var firstSize = group.querySelector(".size");
          if (firstSize) firstSize.focus();
          return;
        }
        var qtyOutput = scope.querySelector("[data-qty]");
        closeQuick();
        addToCart(addButton.dataset.add, size, qtyOutput ? Math.max(1, parseInt(qtyOutput.textContent, 10) || 1) : 1);
        return;
      }

      var sizeButton = target.closest(".size");
      if (sizeButton) {
        var sizes = sizeButton.closest("[data-size-group]");
        sizes.querySelectorAll(".size").forEach(function (button) { button.classList.remove("is-active"); });
        sizeButton.classList.add("is-active");
        sizes.dataset.value = sizeButton.dataset.size;
        var sizeHint = sizes.closest(".piece__option").querySelector("[data-size-hint]");
        if (sizeHint) sizeHint.hidden = true;
        return;
      }

      var step = target.closest("[data-step]");
      if (step) {
        var stepperEl = step.closest("[data-stepper]");
        if (stepperEl.dataset.cartIndex != null) {
          changeQty(parseInt(stepperEl.dataset.cartIndex, 10), parseInt(step.dataset.step, 10));
        } else {
          var output = stepperEl.querySelector("[data-qty]");
          output.textContent = String(Math.min(99, Math.max(1, (parseInt(output.textContent, 10) || 1) + parseInt(step.dataset.step, 10))));
        }
        return;
      }

      var removeButton = target.closest("[data-remove]");
      if (removeButton) { removeFromCart(parseInt(removeButton.dataset.remove, 10)); return; }

      var thumb = target.closest("[data-thumb]");
      if (thumb) {
        var main = thumb.closest(".piece__gallery").querySelector("[data-main]");
        var product = bySlug[parseHash()[1]];
        thumb.parentElement.querySelectorAll(".piece__thumb").forEach(function (button) { button.classList.remove("is-active"); });
        thumb.classList.add("is-active");
        if (thumb.dataset.thumb === "video" && product && product.video) {
          main.innerHTML = '<video controls muted loop playsinline autoplay poster="assets/img/' + product.video + '-video-poster.jpg"><source src="assets/video/' + product.video + '.mp4" type="video/mp4"></video>';
        } else {
          var image = product.images[parseInt(thumb.dataset.thumb, 10)];
          main.innerHTML = img(image, product.alt, "(max-width: 960px) 100vw, 56vw");
        }
        return;
      }

      var copyButton = target.closest("[data-copy-order]");
      if (copyButton) {
        var order = store.get("wada.orders", []).find(function (item) { return item.ref === copyButton.dataset.copyOrder; });
        if (order) copyText(orderText(order)).then(function () { toast("Order details copied"); }, function () { toast("Could not copy — select the text below instead"); });
        return;
      }

      var channel = target.closest("[data-channel]");
      if (channel && channel.dataset.channel === "instagram") {
        var orderForIg = store.get("wada.orders", []).find(function (item) { return item.ref === parseHash()[1]; });
        if (orderForIg) copyText(orderText(orderForIg)).then(function () { toast("Order copied — paste it into the message"); }, function () {});
      }
    });

    document.addEventListener("submit", function (event) {
      var form = event.target.closest("[data-checkout]");
      if (!form) return;
      event.preventDefault();
      submitCheckout(form);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") { closeQuick(); closeBag(); closeMenu(); }
      if (event.key === "Tab") trapFocus(event);
    });

    window.addEventListener("hashchange", route);
    window.addEventListener("scroll", updateHeaderState, { passive: true });
    window.addEventListener("resize", function () { measureAnnouncement(); updateHeaderState(); });
    window.addEventListener("load", measureAnnouncement);
  }

  function trapFocus(event) {
    var container = !document.getElementById("quick").hidden ? document.getElementById("quick")
      : !document.getElementById("bag").hidden ? document.getElementById("bag")
      : !document.getElementById("mobileMenu").hidden ? document.getElementById("mobileMenu") : null;
    if (!container) return;
    var focusable = container.querySelectorAll('a[href], button:not([disabled]), input, textarea, [tabindex]:not([tabindex="-1"])');
    if (!focusable.length) return;
    var first = focusable[0];
    var last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }

  /* ---------- start ---------- */

  function init() {
    renderHome();
    renderBag();
    updateBagCount();
    renderFooter();
    bindEvents();
    measureAnnouncement();
    if (window.ResizeObserver) {
      var bar = document.querySelector(".announcement");
      if (bar) new ResizeObserver(measureAnnouncement).observe(bar);
    }
    setupVideos(document);
    route();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
