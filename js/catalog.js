/* WADA UNIVERSE — the collection
   To add or change a piece, edit the list below.
   - price: leave as null to show "Price on request", or type a number, for example 450.
   - images: file names from the assets/img folder, without "-800" and without ".jpg".
   - category: "women", "men" or "accessories".  look: 1, 2, 3, 4 or null. */

window.WADA_CATALOG = {
  looks: [
    {
      id: 1,
      name: "Look 01",
      line: "Honoring culture through design and creativity.",
      image: "look1-08",
      model: "Mesay Zekariyas",
    },
    {
      id: 2,
      name: "Look 02",
      line: "Elevating tradition with meticulous craftsmanship.",
      image: "look2-09",
      model: "@sifen__tesfaye",
    },
    {
      id: 3,
      name: "Look 03",
      line: "Past, present, and creativity combined.",
      image: "look3-02",
      model: "@nancyakalewoled",
    },
    {
      id: 4,
      name: "Look 04",
      line: "A modern expression of cultural beauty.",
      image: "look4-02",
      model: "Mesay Zekariyas",
    },
  ],
  photography: "@bkretouch",

  products: [
    {
      slug: "beaded-cowl-top",
      name: "Beaded Cowl Top",
      category: "women",
      look: 4,
      price: null,
      images: ["look4-02", "look4-06", "runway-01"],
      alt: "Model wearing a draped red beaded cowl top with a black wrap skirt and wide-leg trousers",
      description:
        "A loose cowl of red beads that drapes from a beaded headwrap and pools at the waist. Worn here with the Beaded Chain Cape across the shoulders.",
      details: [
        "Red beadwork with a soft, draped fall",
        "Worn over a matching red bandeau",
        "Styled with the Beaded-Stripe Wide-Leg Trouser",
        "Made in Ethiopia",
      ],
      featured: true,
    },
    {
      slug: "beaded-collar-top",
      name: "Beaded Collar Top",
      category: "women",
      look: 2,
      price: null,
      images: ["look2-01", "look2-02", "look2-03"],
      alt: "Grey crop top with a deep V collar edged in silver and black beads",
      description:
        "A charcoal crop top cut with a deep V collar, edged in silver and black beads and finished with a beaded fringe hem.",
      details: [
        "Charcoal grey",
        "Deep V collar edged in beads",
        "Beaded fringe at the hem",
        "Made in Ethiopia",
      ],
      featured: true,
    },
    {
      slug: "one-shoulder-beaded-top",
      name: "One-Shoulder Beaded Top",
      category: "women",
      look: 3,
      price: null,
      images: ["look3-02", "look3-01", "look3-05"],
      alt: "Dark indigo one-shoulder top with a draped shoulder and a blue and green beaded belt",
      description:
        "A sculpted one-shoulder top in dark indigo denim, gathered at the waist with a wide beaded belt.",
      details: [
        "Dark indigo denim",
        "Single shoulder with a draped flap",
        "Beaded belt with a chevron pattern",
        "Made in Ethiopia",
      ],
      featured: true,
    },
    {
      slug: "beaded-fringe-veil",
      name: "Beaded Fringe Veil",
      category: "accessories",
      look: 1,
      price: null,
      images: ["look1-05", "look1-09", "look1-01"],
      alt: "Profile of a red beaded fringe veil falling from a beaded headwrap",
      description:
        "A veil of red beaded fringe that falls from a beaded headwrap to the collarbone and moves with every step.",
      details: [
        "Red beaded fringe",
        "Attached to a matching beaded headwrap",
        "Finished with a row of silver beads",
        "Made in Ethiopia",
      ],
      featured: true,
    },
    {
      slug: "beaded-chain-cape",
      name: "Beaded Chain Cape",
      category: "accessories",
      look: 4,
      price: null,
      images: ["look4-08", "look4-04", "look4-03", "look1-05"],
      alt: "Back view of layered silver bead strands draped across the shoulders",
      description:
        "Dozens of fine strands of silver beads fall from the shoulders in loose, layered curves. Worn as a cape down the back, or gathered into draped sleeves.",
      details: [
        "Silver and black beads",
        "Layered strands that drape across the back or arms",
        "Part of Looks 01 and 04",
        "Made in Ethiopia",
      ],
      featured: true,
    },
    {
      slug: "beaded-fringe-trouser",
      name: "Beaded Fringe Trouser",
      category: "women",
      look: 2,
      price: null,
      images: ["look2-03", "look2-07", "look2-08", "look2-04"],
      alt: "Two-tone grey wide-leg trousers with sweeping panels of black and white bead fringe",
      description:
        "Two-tone grey wide-leg trousers, split by sweeping panels of black-and-white bead fringe that sway with each step.",
      details: [
        "Two shades of grey",
        "Panels of black-and-white bead fringe",
        "Wide straight leg",
        "Made in Ethiopia",
      ],
      featured: true,
    },
    {
      slug: "beaded-panel-dress",
      name: "Beaded Panel Dress",
      category: "women",
      look: 1,
      price: null,
      images: ["look1-08", "look1-03", "look1-06", "look1-04"],
      alt: "Model in a black bandeau and long black skirt with a sweeping panel of red beadwork",
      description:
        "A black bandeau and floor-length skirt, crossed by a long panel of red beadwork that swags from the chest to the shin.",
      details: [
        "Black bandeau top and long skirt",
        "Red bead panel with soft swagged strands",
        "Styled with the Beaded Chain Cape and Beaded Fringe Veil",
        "Made in Ethiopia",
      ],
      featured: true,
    },
    {
      slug: "beaded-hem-jean",
      name: "Beaded-Hem Wide-Leg Jean",
      category: "women",
      look: 3,
      price: null,
      images: ["look3-02", "look3-04", "look3-03"],
      alt: "Navy wide-leg jeans layered over grey, edged with a blue, green and white beaded hem",
      description:
        "Wide-leg navy jeans layered over a grey underlayer, edged with a zigzag band of blue, green and white beads.",
      details: [
        "Navy denim with a grey underlayer",
        "Zigzag band of beadwork at the hem",
        "Beaded detail at the back pockets",
        "Made in Ethiopia",
      ],
      featured: false,
    },
    {
      slug: "beaded-belt",
      name: "Beaded Belt",
      category: "accessories",
      look: 3,
      price: null,
      images: ["look3-01", "look3-05", "look3-06"],
      alt: "Close view of a beaded belt in royal blue, green and white with long beaded fringe",
      description:
        "A wide belt patterned in royal blue, green and white beads, finished with a long fringe of white and blue beads.",
      details: [
        "Royal blue, green and white beads",
        "Chevron pattern",
        "Long beaded fringe",
        "Made in Ethiopia",
      ],
      featured: false,
    },
    {
      slug: "beaded-headband",
      name: "Beaded Headband",
      category: "accessories",
      look: 3,
      price: null,
      images: ["look3-01", "look3-06", "look3-05"],
      alt: "Model wearing a blue and green beaded headband with long beaded drops",
      description:
        "A beaded headband in green and royal blue, with long beaded drops framing the face.",
      details: [
        "Green and royal blue beads",
        "Long beaded drops",
        "Made in Ethiopia",
      ],
      featured: false,
    },
    {
      slug: "beaded-stripe-trouser",
      name: "Beaded-Stripe Wide-Leg Trouser",
      category: "women",
      look: 4,
      price: null,
      images: ["look4-02", "look4-06", "look1-03"],
      alt: "Black wide-leg trousers with a red beaded stripe, worn with a black wrap skirt",
      description:
        "Wide-leg black trousers, traced down each side with a fine line of red beads and topped with a wrapped skirt panel.",
      details: [
        "Black wide-leg silhouette",
        "Red bead stripe down the side",
        "Wrap skirt worn over the trouser",
        "Made in Ethiopia",
      ],
      featured: false,
    },
    {
      slug: "beaded-overshirt",
      name: "Beaded Placket Overshirt",
      category: "men",
      look: null,
      price: null,
      images: ["men-01", "men-02"],
      alt: "Man wearing an indigo overshirt with bead strands running down the front",
      description:
        "An indigo overshirt with strands of blue, green and white beads running down the placket and across the back.",
      details: [
        "Indigo",
        "Bead strands along the placket and shoulder",
        "Relaxed shirt-jacket cut",
        "Made in Ethiopia",
      ],
      featured: false,
    },
  ],
};
