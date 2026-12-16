/* WADA UNIVERSE — shop settings
   Edit this file to change contact details, prices and wording. No code knowledge needed. */

window.WADA_CONFIG = {
  brand: {
    name: "Wada Universe",
    tagline: "Where tradition meets creativity.",
    instagram: "wada_universe",     // main Instagram handle (without @)
    instagramSecond: "wada_gaddisa", // second Instagram handle (without @), or "" to hide
    email: "",                       // example: "hello@wadauniverse.com" — used for orders and enquiries
    whatsapp: "",                    // number in international format, digits only, example: "251912345678"
  },

  shop: {
    // Currency used once a piece has a price. Examples: "USD", "ETB", "EUR", "GBP".
    currency: "USD",
    // Shown for every piece whose price is empty in js/catalog.js.
    priceOnRequest: "Price on request",
    // Sizes offered on every piece. Change or shorten this list to match your sizing.
    sizes: ["XS", "S", "M", "L", "XL"],
    // Optional note shown at checkout, for example about delivery or made-to-order timing.
    checkoutNote: "",
  },

  // Shown on the "Client care" page. Leave empty ("") and that paragraph is hidden.
  care: {
    shipping: "",
    returns: "",
    sizing: "",
  },

  // Newsletter sign-up needs a form service (for example Formspree).
  // Paste the form endpoint here to show the sign-up box in the footer.
  newsletter: {
    endpoint: "",
  },
};
