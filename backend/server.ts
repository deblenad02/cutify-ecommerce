import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Logger
app.use("*", logger(console.log));

// CORS
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE"],
  })
);

// Health check
app.get("/health", (c) => c.json({ status: "ok" }));

// Get all products
app.get("/products", async (c) => {
  try {
    const products = await kv.getByPrefix("product:");
    return c.json({ products });
  } catch (error) {
    return c.json({ error: "Failed to fetch products" }, 500);
  }
});

// Initialize sample cute products
app.post("/init-products", async (c) => {
  try {
    const existing = await kv.getByPrefix("product:");
    if (existing.length > 0) return c.json({ message: "Products already exist" });

    const sampleProducts = [
  {
    name: "Kawaii Cloud LED Night Light",
    description: "Adorable cloud-shaped LED light with color-changing modes. Perfect for cozy vibes!",
    price: 24.99,
    category: "LED Lights",
    image: "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=800",
    stock: 50,
    featured: true
  },
  {
    name: "Plush Bunny Soft Toy",
    description: "Super soft and huggable bunny plush toy. Brings back childhood memories!",
    price: 18.99,
    category: "Soft Toys",
    image: "https://images.unsplash.com/photo-1530325553241-4f6e7690cf36?w=800",
    stock: 75,
    featured: true
  },
  {
    name: "Cat Ear Headphones",
    description: "Wireless headphones with cute cat ears and LED lights. Purr-fect for music lovers!",
    price: 39.99,
    category: "Headphones",
    image: "https://images.unsplash.com/photo-1545127398-14699f92334b?w=800",
    stock: 30,
    featured: true
  },
  {
    name: "Rainbow Unicorn Keychain",
    description: "Sparkly unicorn keychain with rainbow mane. A tiny magical companion!",
    price: 8.99,
    category: "Keychains",
    image: "https://images.unsplash.com/photo-1595246140625-573b715d11dc?w=800",
    stock: 100,
    featured: false
  },
  {
    name: "Penguin Plushie",
    description: "Chubby penguin plush with the softest belly. Super cute and huggable!",
    price: 22.99,
    category: "Soft Toys",
    image: "https://images.unsplash.com/photo-1551244072-5d12893278ab?w=800",
    stock: 60,
    featured: true
  },
  {
    name: "Cute Phone Case - Pastel Rainbow",
    description: "Protect your phone with a pastel rainbow case that screams cuteness.",
    price: 12.99,
    category: "Phone Cases",
    image: "https://images.unsplash.com/photo-1606813908957-23b80c3a2e52?w=800",
    stock: 80,
    featured: true
  },
  {
    name: "Mini Teddy Keychain",
    description: "Tiny teddy bear keychain to carry everywhere. A pocket-sized friend!",
    price: 5.99,
    category: "Keychains",
    image: "https://images.unsplash.com/photo-1600180758890-78f3c02f1da6?w=800",
    stock: 120,
    featured: false
  },
  {
    name: "Pastel LED Bunny Lamp",
    description: "Soft pastel LED lamp in bunny shape, perfect for bedrooms.",
    price: 29.99,
    category: "LED Lights",
    image: "https://images.unsplash.com/photo-1618169914496-2746f9f4522a?w=800",
    stock: 40,
    featured: true
  },
  {
    name: "Mini Plush Cat",
    description: "Cute mini plush cat to decorate your desk or shelf.",
    price: 14.99,
    category: "Soft Toys",
    image: "https://images.unsplash.com/photo-1612197520382-0b1d08d80c37?w=800",
    stock: 60,
    featured: true
  }
];

    for (const product of sampleProducts) {
      const id = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
      await kv.set(`product:${id}`, { ...product, id, createdAt: new Date().toISOString() });
    }

    return c.json({ message: "Sample products initialized" });
  } catch (error) {
    console.log(`Error initializing products: ${error}`);
    return c.json({ error: "Failed to initialize products" }, 500);
  }
});

// Start the server
console.log("🚀 Cutify backend server is running on http://localhost:8000");
Deno.serve(app.fetch);
