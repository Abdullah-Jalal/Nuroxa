// seed.js
// Seeding script to populate the local MongoDB database with sample watches

const { MongoClient } = require('mongodb');

const uri = "mongodb://127.0.0.1:27017/nuroxa";
const dbName = "nuroxa";

const sampleProducts = [
  {
    name: "Arctic White Ceramic Chronograph",
    slug: "arctic-white-ceramic-chronograph",
    description: "Elevate your everyday style with this pristine Arctic White timepiece. Crafted from premium ceramic, it offers a seamless blend of strength and purity.",
    images: "/products/product1.png",
    colors: ["#ffffff", "#e0e0e0"],
    price: 249,
    estimatedPrice: 329,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: "Military Olive Tactical Commander",
    slug: "military-olive-tactical-commander",
    description: "Designed for the bold and adventurous, this striking olive green military-inspired watch commands attention. It features a robust matte olive case and dial built for maximum durability.",
    images: "/products/product2.png",
    colors: ["#3d5236", "#111111"],
    price: 279,
    estimatedPrice: 359,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: "Heritage Bronze Leather Chrono",
    slug: "heritage-bronze-leather-chrono",
    description: "Experience timeless luxury with this classic heritage chronograph featuring a rich brown dial and warm bronze-gold accents. Complete with a hand-stitched genuine leather strap.",
    images: "/products/product3.png",
    colors: ["#8c6239", "#3d2314"],
    price: 319,
    estimatedPrice: 420,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: "Imperial Gold Pearl Edition",
    slug: "imperial-gold-pearl-edition",
    description: "Make a bold statement of opulence with this fully metallic classic gold timepiece. Showcasing a unique mother-of-pearl textured dial and a luxury gold plated link bracelet.",
    images: "/products/product4.png",
    colors: ["#ffd700", "#111111"],
    price: 399,
    estimatedPrice: 520,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: "Stealth Black Night Glow",
    slug: "stealth-black-night-glow",
    description: "Embrace the darkness with this sleek stealth black sports watch, designed for ultimate performance and nighttime visibility. The luminous hands and hour markers glow in dark environments.",
    images: "/products/product5.png",
    colors: ["#111111", "#00ff00"],
    price: 289,
    estimatedPrice: 379,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: "Oceanic Blue Rose Gold",
    slug: "oceanic-blue-rose-gold",
    description: "Dive into deep sophistication with this striking oceanic blue timepiece featuring elegant rose gold detailing. The dynamic blue bezel and dial combine elegantly for a marine-inspired look.",
    images: "/products/product6.png",
    colors: ["#0f2c59", "#b8860b"],
    price: 349,
    estimatedPrice: 459,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: "Crimson Red Velocity Sport",
    slug: "crimson-red-velocity-sport",
    description: "Ignite your passion for speed and sports with this vibrant crimson red dynamic timepiece. Featuring a comfortable, sweat-resistant sport strap and active chronograph functions.",
    images: "/products/product7.png",
    colors: ["#d32f2f", "#111111"],
    price: 199,
    estimatedPrice: 269,
    createdAt: new Date(),
    updatedAt: new Date()
  },
  {
    name: "Obsidian Minimalist Glow",
    slug: "obsidian-minimalist-glow",
    description: "Discover the beauty of simplicity with this ultra-sleek obsidian black minimalist watch. Featuring an understated, clean dial with modern pink-accented markers.",
    images: "/products/product8.png",
    colors: ["#1c1c1f", "#e91e63"],
    price: 229,
    estimatedPrice: 299,
    createdAt: new Date(),
    updatedAt: new Date()
  }
];

const sampleWatches = [
  {
    sku: "NUX-ANALOG-009",
    name: "Arctic White Ceramic Chronograph",
    brand: "Nuroxa",
    type: "ANALOG",
    price: 249.0,
    stockQuantity: 35,
    specifications: {
      strap: "Pristine White Ceramic Link",
      dial: "Matte White Chronograph",
      crystal: "Anti-Reflective Sapphire"
    },
    imageUrl: "/products/product1.png",
    createdAt: new Date()
  },
  {
    sku: "NUX-ANALOG-010",
    name: "Military Olive Tactical Commander",
    brand: "Nuroxa",
    type: "ANALOG",
    price: 279.0,
    stockQuantity: 20,
    specifications: {
      strap: "Military Olive NATO Nylon",
      dial: "Matte Olive Tactical dial",
      crystal: "Scratch-Resistant Mineral"
    },
    imageUrl: "/products/product2.png",
    createdAt: new Date()
  },
  {
    sku: "NUX-ANALOG-011",
    name: "Heritage Bronze Leather Chrono",
    brand: "Nuroxa",
    type: "ANALOG",
    price: 319.0,
    stockQuantity: 25,
    specifications: {
      strap: "Cognac Brown Leather",
      dial: "Heritage Bronze Chronograph",
      crystal: "Domed Sapphire Glass"
    },
    imageUrl: "/products/product3.png",
    createdAt: new Date()
  },
  {
    sku: "NUX-ANALOG-012",
    name: "Imperial Gold Pearl Edition",
    brand: "Nuroxa",
    type: "ANALOG",
    price: 399.0,
    stockQuantity: 18,
    specifications: {
      strap: "18k Gold Plated Link",
      dial: "Mother-of-Pearl Textured Gold",
      crystal: "Flawless Sapphire Crystal"
    },
    imageUrl: "/products/product4.png",
    createdAt: new Date()
  },
  {
    sku: "NUX-ANALOG-013",
    name: "Stealth Black Night Glow",
    brand: "Nuroxa",
    type: "ANALOG",
    price: 289.0,
    stockQuantity: 40,
    specifications: {
      strap: "Stealth Black Titanium Link",
      dial: "Carbon Black with Luminous Indicators",
      crystal: "Sapphire with Anti-Reflective Coating"
    },
    imageUrl: "/products/product5.png",
    createdAt: new Date()
  },
  {
    sku: "NUX-ANALOG-014",
    name: "Oceanic Blue Rose Gold",
    brand: "Nuroxa",
    type: "ANALOG",
    price: 349.0,
    stockQuantity: 22,
    specifications: {
      strap: "Midnight Blue FKM Rubber",
      dial: "Oceanic Blue with Rose Gold Accents",
      crystal: "Flat Sapphire Glass"
    },
    imageUrl: "/products/product6.png",
    createdAt: new Date()
  },
  {
    sku: "NUX-ANALOG-015",
    name: "Crimson Red Velocity Sport",
    brand: "Nuroxa",
    type: "ANALOG",
    price: 199.0,
    stockQuantity: 50,
    specifications: {
      strap: "Crimson Red Textured Silicone",
      dial: "Sport Matte Black with Red Chrono Hands",
      crystal: "Hardened Mineral Glass"
    },
    imageUrl: "/products/product7.png",
    createdAt: new Date()
  },
  {
    sku: "NUX-ANALOG-016",
    name: "Obsidian Minimalist Glow",
    brand: "Nuroxa",
    type: "ANALOG",
    price: 229.0,
    stockQuantity: 30,
    specifications: {
      strap: "Obsidian Black Milanese Stainless Steel",
      dial: "Minimalist Matte Black with Accent Hands",
      crystal: "Scratch-Proof Mineral Glass"
    },
    imageUrl: "/products/product8.png",
    createdAt: new Date()
  }
];

async function main() {
  const client = new MongoClient(uri);

  try {
    await client.connect();
    console.log("Connected successfully to MongoDB server");

    const db = client.db(dbName);

    // 1. Seed legacy 'products' collection (for next.js client layout)
    const productsCollection = db.collection('products');
    await productsCollection.deleteMany({});
    const productResult = await productsCollection.insertMany(sampleProducts);
    console.log(`Successfully seeded ${productResult.insertedCount} products in 'products' collection.`);

    // 2. Seed 'watches' collection (for Spring Boot backend validation)
    const watchesCollection = db.collection('watches');
    await watchesCollection.deleteMany({});
    const watchResult = await watchesCollection.insertMany(sampleWatches);
    console.log(`Successfully seeded ${watchResult.insertedCount} watches in 'watches' collection.`);

    console.log("Database seeding completed!");
  } catch (err) {
    console.error("An error occurred during database seeding:", err);
  } finally {
    await client.close();
  }
}

main();
