import pg from "pg";
import { createHash } from "crypto";

const { Pool } = pg;
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

function hash(pw: string) {
  return createHash("sha256").update(pw).digest("hex");
}

function rand(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

const PASSWORD = hash("password123");
const COUNTRIES = ["US", "GB", "CA", "AU", "DE", "FR", "AE", "SG"];

/* ── Product images by category ─────────────────────────────── */
const PRODUCT_DATA: {
  title: string;
  category_id: number;
  price: number;
  original_price: number;
  description: string;
  thumbnail_url: string;
  tags: string[];
}[] = [
  {
    title: "Samsung Galaxy S24 Ultra",
    category_id: 9,
    price: 899.99,
    original_price: 1099.99,
    description: "Latest Samsung flagship with 200MP camera and S Pen",
    thumbnail_url: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=400&q=80",
    tags: ["samsung", "android", "flagship"],
  },
  {
    title: 'Apple MacBook Pro 14"',
    category_id: 10,
    price: 1799.99,
    original_price: 1999.99,
    description: "M3 Pro chip, 18GB RAM, 512GB SSD — the fastest Mac laptop",
    thumbnail_url: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400&q=80",
    tags: ["apple", "laptop", "macbook"],
  },
  {
    title: "Sony WH-1000XM5 Headphones",
    category_id: 1,
    price: 279.99,
    original_price: 349.99,
    description: "Industry-leading noise cancellation with 30h battery",
    thumbnail_url: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&q=80",
    tags: ["sony", "headphones", "noise-cancelling"],
  },
  {
    title: "Nike Air Max 270",
    category_id: 2,
    price: 119.99,
    original_price: 150.0,
    description: "Iconic Air cushioning in a lifestyle sneaker",
    thumbnail_url: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&q=80",
    tags: ["nike", "sneakers", "shoes"],
  },
  {
    title: "Dyson V15 Detect Vacuum",
    category_id: 3,
    price: 649.99,
    original_price: 749.99,
    description: "Laser dust detection and powerful suction up to 60 min",
    thumbnail_url: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80",
    tags: ["dyson", "vacuum", "home"],
  },
  {
    title: "Canon EOS R6 Mark II",
    category_id: 11,
    price: 2299.99,
    original_price: 2499.99,
    description: "Full-frame mirrorless with 40fps burst and 4K video",
    thumbnail_url: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=400&q=80",
    tags: ["canon", "camera", "mirrorless"],
  },
  {
    title: "Adidas Ultraboost 23",
    category_id: 2,
    price: 159.99,
    original_price: 190.0,
    description: "Responsive Boost midsole for all-day comfort",
    thumbnail_url: "https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=400&q=80",
    tags: ["adidas", "running", "shoes"],
  },
  {
    title: 'LG 27" 4K UHD Monitor',
    category_id: 10,
    price: 429.99,
    original_price: 499.99,
    description: "IPS panel, 144Hz, USB-C, perfect for creatives",
    thumbnail_url: "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?w=400&q=80",
    tags: ["lg", "monitor", "4k"],
  },
  {
    title: "Levi's 501 Original Jeans",
    category_id: 12,
    price: 69.99,
    original_price: 89.99,
    description: "The original straight-fit jean since 1873",
    thumbnail_url: "https://images.unsplash.com/photo-1542272604-787c3835535d?w=400&q=80",
    tags: ["levis", "jeans", "denim"],
  },
  {
    title: "Instant Pot Duo 7-in-1",
    category_id: 3,
    price: 89.99,
    original_price: 119.99,
    description: "Pressure cooker, slow cooker, rice cooker, and more",
    thumbnail_url: "https://images.unsplash.com/photo-1585515320310-259814833e62?w=400&q=80",
    tags: ["kitchen", "cooking", "appliance"],
  },
  {
    title: 'iPad Pro 12.9" M2',
    category_id: 9,
    price: 1099.99,
    original_price: 1299.99,
    description: "M2 chip, Liquid Retina XDR display, Apple Pencil ready",
    thumbnail_url: "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400&q=80",
    tags: ["apple", "ipad", "tablet"],
  },
  {
    title: "Puma RS-X Sneakers",
    category_id: 2,
    price: 89.99,
    original_price: 110.0,
    description: "Bold chunky design inspired by 80s running shoes",
    thumbnail_url: "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=400&q=80",
    tags: ["puma", "sneakers", "fashion"],
  },
  {
    title: "IKEA KALLAX Shelf Unit",
    category_id: 14,
    price: 149.99,
    original_price: 179.99,
    description: "Versatile cube shelving in white — 4x2 configuration",
    thumbnail_url: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&q=80",
    tags: ["ikea", "furniture", "storage"],
  },
  {
    title: "The North Face Puffer Jacket",
    category_id: 2,
    price: 229.99,
    original_price: 299.99,
    description: "700-fill goose down insulation for extreme cold",
    thumbnail_url: "https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=400&q=80",
    tags: ["northface", "jacket", "outdoor"],
  },
  {
    title: "Anker 65W USB-C Charger",
    category_id: 1,
    price: 39.99,
    original_price: 54.99,
    description: "GaN II technology — charges laptop, phone, tablet at once",
    thumbnail_url: "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=400&q=80",
    tags: ["anker", "charger", "usb-c"],
  },
  {
    title: "Yoga Mat Premium Cork",
    category_id: 4,
    price: 59.99,
    original_price: 79.99,
    description: "Eco-friendly cork surface, 6mm thick, non-slip grip",
    thumbnail_url: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400&q=80",
    tags: ["yoga", "fitness", "eco"],
  },
  {
    title: "L'Oréal Revitalift Serum",
    category_id: 5,
    price: 29.99,
    original_price: 39.99,
    description: "Pure 1.5% hyaluronic acid for deep skin hydration",
    thumbnail_url: "https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=400&q=80",
    tags: ["loreal", "skincare", "serum"],
  },
  {
    title: "LEGO Technic Bugatti Chiron",
    category_id: 8,
    price: 349.99,
    original_price: 399.99,
    description: "3599 pieces — working gearbox and iconic W16 engine",
    thumbnail_url: "https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=400&q=80",
    tags: ["lego", "technic", "toys"],
  },
  {
    title: "Kindle Paperwhite 2023",
    category_id: 7,
    price: 139.99,
    original_price: 159.99,
    description: '6.8" glare-free display with adjustable warm light',
    thumbnail_url: "https://images.unsplash.com/photo-1553729459-efe14ef6055d?w=400&q=80",
    tags: ["kindle", "reading", "ebook"],
  },
  {
    title: "Nespresso Vertuo Next Coffee",
    category_id: 6,
    price: 149.99,
    original_price: 199.99,
    description: "Centrifusion technology brews 5 cup sizes at a touch",
    thumbnail_url: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=400&q=80",
    tags: ["nespresso", "coffee", "kitchen"],
  },
];

const SELLER_NAMES = [
  ["TechVault Pro", "Premium electronics and gadgets from top brands"],
  ["FashionForward Hub", "Trendy clothing and accessories for all styles"],
  ["HomeSmart Essentials", "Quality home appliances and décor"],
  ["SportsPeak Gear", "Professional sports equipment and activewear"],
  ["GlowUp Beauty Store", "Luxury skincare, makeup, and wellness products"],
  ["FreshGrove Organics", "Farm-fresh organic food and grocery items"],
  ["LearnWise Books", "Educational books, courses, and study materials"],
  ["KidZone Toys", "Safe and fun toys for all age groups"],
  ["MobileWorld Direct", "Phones, tablets, and mobile accessories"],
  ["DigitalDesk Hub", "Laptops, monitors, and office tech"],
  ["SnapShot Pro", "Cameras, lenses, and photography accessories"],
  ["UrbanThreads Co.", "Men's streetwear and casual fashion"],
  ["ElleParis Fashion", "Women's luxury fashion and designer wear"],
  ["CozyNest Furniture", "Modern furniture for every room"],
  ["PowerUp Accessories", "Cables, chargers, and power banks"],
  ["ActiveLife Sports", "Fitness equipment, yoga, and outdoor gear"],
  ["PureSkin Lab", "Dermatologist-tested skincare solutions"],
  ["BrickWorld LEGO Store", "LEGO sets for all ages and themes"],
  ["ReadRight Books", "Physical books, eReaders, and digital content"],
  ["BrewMasters Coffee", "Premium coffee, tea, and brewing equipment"],
];

const AFFILIATE_NAMES = [
  ["Emma Johnson", "instagram", "lifestyle_emma"],
  ["Luca Bianchi", "youtube", "techwithluca"],
  ["Priya Sharma", "tiktok", "priya_deals"],
  ["James O'Brien", "blog", "jamesobrien_reviews"],
  ["Yuki Tanaka", "instagram", "yukistyle_jp"],
  ["Fatima Al-Hassan", "youtube", "fatima_unboxed"],
  ["Carlos Rivera", "tiktok", "carlosfinds"],
  ["Sophie Müller", "blog", "sophieshops"],
  ["David Kim", "instagram", "davidtech_kr"],
  ["Aisha Patel", "youtube", "aishafashion"],
  ["Tom Nguyen", "tiktok", "tomnguyen_vn"],
  ["Isabella Costa", "instagram", "bella_deals"],
  ["Omar Farouq", "blog", "omarfinds"],
  ["Nina Larsson", "youtube", "nina_nordic"],
  ["Raj Malhotra", "tiktok", "rajdeals"],
  ["Chloe Dubois", "instagram", "chloe_paris_life"],
  ["Kwame Asante", "youtube", "kwamereviews"],
  ["Ana Popescu", "tiktok", "anapopescu_ro"],
  ["Felix Wagner", "blog", "felixwagner_de"],
  ["Mei Lin Chen", "instagram", "meilin_lifestyle"],
];

const BUYER_NAMES = [
  "Alice Thompson", "Bob Martinez", "Carol White", "Daniel Lee",
  "Elena Petrov", "Frank Okafor", "Grace Liu", "Henry Brown",
  "Irene Nakamura", "Jack Wilson", "Karen Gomez", "Leo Andersen",
  "Mia Kowalski", "Noah Reyes", "Olivia Dube", "Patrick Flynn",
  "Quinn Zhao", "Rachel Ivanova", "Samuel Owusu", "Tina Ferrara",
  "Uma Krishnan", "Victor Santos", "Wendy Park", "Xavier Diallo",
  "Yara Moreira", "Zack Hoffman", "Amy Chen", "Brian Osei",
  "Christine Vidal", "Derek Yamamoto",
];

async function run() {
  const client = await pool.connect();
  try {
    console.log("🌱 Seeding dummy data...\n");

    /* ── 1. Sellers (20) ──────────────────────────────────────── */
    console.log("👔 Creating 20 sellers...");
    const sellerIds: number[] = [];
    for (let i = 0; i < 20; i++) {
      const [name, biz] = SELLER_NAMES[i];
      const slug = name.toLowerCase().replace(/\s+/g, "").replace(/[^a-z0-9]/g, "");
      const email = `seller_${slug}@neksell.demo`;

      const existing = await client.query("SELECT id FROM users WHERE email=$1", [email]);
      if (existing.rows.length) {
        console.log(`  ⚠  ${email} already exists — skipping`);
        continue;
      }

      const userRes = await client.query(
        `INSERT INTO users (email, password_hash, name, role, status, country_code)
         VALUES ($1,$2,$3,'seller','active',$4) RETURNING id`,
        [email, PASSWORD, name, pick(COUNTRIES)]
      );
      const userId = userRes.rows[0].id;

      const sellerRes = await client.query(
        `INSERT INTO sellers
           (user_id, business_name, business_description, status, rating, review_count,
            total_sales, total_products, verified, membership_plan, country_code)
         VALUES ($1,$2,$3,'active',$4,$5,$6,$7,$8,$9,$10) RETURNING id`,
        [
          userId, biz[0] || name, biz,
          (3.5 + Math.random() * 1.5).toFixed(1),
          rand(10, 500),
          rand(50, 5000),
          rand(5, 120),
          Math.random() > 0.4,
          pick(["basic", "pro", "enterprise"]),
          pick(COUNTRIES),
        ]
      );
      sellerIds.push(sellerRes.rows[0].id);
    }
    console.log(`  ✓ ${sellerIds.length} sellers created\n`);

    /* ── 2. Affiliates (20) ───────────────────────────────────── */
    console.log("📣 Creating 20 affiliates...");
    let affiliateCount = 0;
    for (let i = 0; i < 20; i++) {
      const [fullName, method, handle] = AFFILIATE_NAMES[i];
      const email = `affiliate_${handle}@neksell.demo`;
      const code = `AFF${handle.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 8)}${rand(100, 999)}`;

      const existing = await client.query("SELECT id FROM users WHERE email=$1", [email]);
      if (existing.rows.length) {
        console.log(`  ⚠  ${email} already exists — skipping`);
        continue;
      }

      const userRes = await client.query(
        `INSERT INTO users (email, password_hash, name, role, status, country_code)
         VALUES ($1,$2,$3,'affiliate','active',$4) RETURNING id`,
        [email, PASSWORD, fullName, pick(COUNTRIES)]
      );
      const userId = userRes.rows[0].id;

      await client.query(
        `INSERT INTO affiliates
           (user_id, status, commission_rate, referral_code, promotion_method,
            total_earned, pending_balance, available_balance)
         VALUES ($1,'active',$2,$3,$4,$5,$6,$7)`,
        [
          userId,
          (5 + Math.random() * 10).toFixed(1),
          code,
          method,
          (Math.random() * 8000).toFixed(2),
          (Math.random() * 200).toFixed(2),
          (Math.random() * 500).toFixed(2),
        ]
      );
      affiliateCount++;
    }
    console.log(`  ✓ ${affiliateCount} affiliates created\n`);

    /* ── 3. Buyers (30) ───────────────────────────────────────── */
    console.log("🛍  Creating 30 buyers...");
    let buyerCount = 0;
    for (let i = 0; i < 30; i++) {
      const name = BUYER_NAMES[i];
      const slug = name.toLowerCase().replace(/\s+/g, "").replace(/[^a-z0-9]/g, "");
      const email = `buyer_${slug}@neksell.demo`;

      const existing = await client.query("SELECT id FROM users WHERE email=$1", [email]);
      if (existing.rows.length) {
        console.log(`  ⚠  ${email} already exists — skipping`);
        continue;
      }

      await client.query(
        `INSERT INTO users (email, password_hash, name, role, status, country_code)
         VALUES ($1,$2,$3,'buyer','active',$4)`,
        [email, PASSWORD, name, pick(COUNTRIES)]
      );
      buyerCount++;
    }
    console.log(`  ✓ ${buyerCount} buyers created\n`);

    /* ── 4. Featured products (20) ────────────────────────────── */
    if (sellerIds.length === 0) {
      // Fallback: grab any existing seller IDs
      const res = await client.query("SELECT id FROM sellers LIMIT 20");
      sellerIds.push(...res.rows.map((r: { id: number }) => r.id));
    }

    console.log("⭐ Creating 20 featured products...");
    let productCount = 0;
    for (let i = 0; i < PRODUCT_DATA.length; i++) {
      const p = PRODUCT_DATA[i];
      const sellerId = sellerIds[i % sellerIds.length];
      const sku = `SKU-FEAT-${String(i + 1).padStart(3, "0")}`;

      const existing = await client.query("SELECT id FROM products WHERE sku=$1", [sku]);
      if (existing.rows.length) {
        console.log(`  ⚠  Product ${p.title} already exists — skipping`);
        continue;
      }

      await client.query(
        `INSERT INTO products
           (seller_id, category_id, title, description, price, original_price,
            currency, sku, stock, thumbnail_url, images, tags,
            status, is_featured, sales_count, rating, review_count, country_code)
         VALUES ($1,$2,$3,$4,$5,$6,'USD',$7,$8,$9,$10,$11,'active',true,$12,$13,$14,$15)`,
        [
          sellerId,
          p.category_id,
          p.title,
          p.description,
          p.price,
          p.original_price,
          sku,
          rand(20, 500),
          p.thumbnail_url,
          `{${p.thumbnail_url}}`,
          `{${p.tags.join(",")}}`,
          rand(50, 5000),
          (3.5 + Math.random() * 1.5).toFixed(1),
          rand(5, 300),
          pick(COUNTRIES),
        ]
      );
      productCount++;
    }
    console.log(`  ✓ ${productCount} featured products created\n`);

    console.log("✅ Seed complete!");
    console.log("   All demo accounts use password: password123");
    console.log("   Sellers: seller_<name>@neksell.demo");
    console.log("   Affiliates: affiliate_<handle>@neksell.demo");
    console.log("   Buyers: buyer_<name>@neksell.demo");
  } finally {
    client.release();
    await pool.end();
  }
}

run().catch((err) => {
  console.error("❌ Seed failed:", err);
  process.exit(1);
});
