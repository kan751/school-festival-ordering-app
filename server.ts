import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { Dish, Order, OrderStatus } from "./src/types";

const app = express();
const PORT = 3000;
const DB_PATH = path.join(process.cwd(), "data.json");

// Express JSON body parsing configuration (higher limit just in case of base64 menu images)
app.use(express.json({ limit: "10mb" }));

// DB read/write helper functions
function getDb() {
  try {
    if (fs.existsSync(DB_PATH)) {
      const raw = fs.readFileSync(DB_PATH, "utf-8");
      return JSON.parse(raw);
    }
  } catch (err) {
    console.error("Error reading database file:", err);
  }
  // Fallback defaults
  return { orderCounter: 100, menu: [], orders: [] };
}

function writeDb(data: any) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error("Error writing database file:", err);
  }
}

// Ensure database file is initialized properly
if (!fs.existsSync(DB_PATH)) {
  const defaultDb = {
    orderCounter: 100,
    menu: [
      {
        id: "takoyaki",
        nameEn: "Special Takoyaki",
        nameJa: "秘伝のたこ焼き",
        descEn: "Hot octopus-filled balls, crispy outside and creamy inside, topped with special sauce and bonito flakes.",
        descJa: "外はカリッと中はお出汁が効いてトロトロ！特製ソースとマヨネーズ、たっぷりのかつお節で仕上げました。",
        price: 500,
        imageUrl: "default-takoyaki"
      },
      {
        id: "yakisoba",
        nameEn: "Classic Yakisoba",
        nameJa: "屋台の極上焼きそば",
        descEn: "Savory stir-fried noodles with crisp cabbage, pork slices, and our chef's signature sauce.",
        descJa: "お祭りの大定番！豚肉とキャベツがたっぷり入った、甘辛い特製ソースが香ばしい極上ソース焼きそば。",
        price: 600,
        imageUrl: "default-yakisoba"
      },
      {
        id: "kakigori",
        nameEn: "Fluffy Shaved Ice (Strawberry)",
        nameJa: "ふわふわいちごかき氷",
        descEn: "Finely shaved fluffy ice drenched in premium strawberry syrup and condensed milk topping.",
        descJa: "まるで雪のようにふわふわ食感の氷に、濃厚いちごシロップと甘い練乳を贅沢にダブルがけした一品。",
        price: 350,
        imageUrl: "default-kakigori"
      },
      {
        id: "taiyaki",
        nameEn: "Crispy Taiyaki (Red Bean)",
        nameJa: "焼きたてたい焼き (つぶあん)",
        descEn: "Traditional fish-shaped pancake waffle filled with sweet Azuki red bean paste.",
        descJa: "頭からしっぽまであんこがぎっしり詰まった、お祭りの食べ歩きにぴったりのあったかたい焼き。",
        price: 200,
        imageUrl: "default-taiyaki"
      }
    ],
    orders: []
  };
  writeDb(defaultDb);
}

// ----------------------
// API ROUTES
// ----------------------

// 1. Get current menu
app.get("/api/menu", (req, res) => {
  const db = getDb();
  res.json(db.menu);
});

// 2. Update a menu item
app.post("/api/menu/update", (req, res) => {
  const { id, nameEn, nameJa, descEn, descJa, price, imageUrl } = req.body;
  if (!id) {
    return res.status(400).json({ error: "Dish ID is required to update menu" });
  }

  const db = getDb();
  const dishIndex = db.menu.findIndex((item: any) => item.id === id);
  if (dishIndex === -1) {
    return res.status(404).json({ error: "Dish not found" });
  }

  // Update properties if provided in request
  const currentDish = db.menu[dishIndex];
  db.menu[dishIndex] = {
    ...currentDish,
    nameEn: nameEn !== undefined ? nameEn : currentDish.nameEn,
    nameJa: nameJa !== undefined ? nameJa : currentDish.nameJa,
    descEn: descEn !== undefined ? descEn : currentDish.descEn,
    descJa: descJa !== undefined ? descJa : currentDish.descJa,
    price: price !== undefined ? Number(price) : currentDish.price,
    imageUrl: imageUrl !== undefined ? imageUrl : currentDish.imageUrl,
  };

  writeDb(db);
  res.json({ success: true, updatedDish: db.menu[dishIndex] });
});

// 3. Get all orders
app.get("/api/orders", (req, res) => {
  const db = getDb();
  res.json(db.orders);
});

// 4. Place a new order
app.post("/api/orders", (req, res) => {
  const { items, paymentMethod } = req.body;
  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: "At least one dish item is required to place an order" });
  }
  if (!paymentMethod || (paymentMethod !== "cash" && paymentMethod !== "paypay")) {
    return res.status(400).json({ error: "Invalid payment method" });
  }

  const db = getDb();
  
  // Increment counter and generate a unique order number for current session
  db.orderCounter += 1;
  const orderNumber = db.orderCounter;

  // Compute total amount and validate against current active prices
  let totalAmount = 0;
  const verifiedItems = items.map((clientItem: any) => {
    const matchedDish = db.menu.find((d: any) => d.id === clientItem.dishId);
    const priceAtOrder = matchedDish ? matchedDish.price : clientItem.priceAtOrder;
    totalAmount += priceAtOrder * clientItem.quantity;
    return {
      dishId: clientItem.dishId,
      quantity: clientItem.quantity,
      priceAtOrder,
    };
  });

  const newOrder: Order = {
    id: `ord_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    orderNumber,
    items: verifiedItems,
    paymentMethod,
    status: "unpaid", // Initial state is always Unconfirmed (waiting for payment verification)
    totalAmount,
    createdAt: new Date().toISOString(),
  };

  db.orders.push(newOrder);
  writeDb(db);

  res.status(201).json({ success: true, order: newOrder });
});

// 5. Update an order's status
app.post("/api/orders/:id/status", (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  
  const validStatuses: OrderStatus[] = ["unpaid", "preparing", "ready", "completed"];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: "Invalid status" });
  }

  const db = getDb();
  const orderIndex = db.orders.findIndex((o: any) => o.id === id);
  if (orderIndex === -1) {
    return res.status(404).json({ error: "Order not found" });
  }

  db.orders[orderIndex].status = status;
  writeDb(db);

  res.json({ success: true, order: db.orders[orderIndex] });
});

// 6. Delete all orders (Reset data stats for a clean interface)
app.post("/api/admin/reset-orders", (req, res) => {
  const db = getDb();
  db.orders = [];
  db.orderCounter = 100;
  writeDb(db);
  res.json({ success: true, message: "Order records successfully reset." });
});

// 7. Pull aggregated metrics (dishes sold count & payment stats)
app.get("/api/stats", (req, res) => {
  const db = getDb();
  let totalCash = 0;
  let totalPaypay = 0;
  const dishCount: Record<string, number> = {};

  // Initialize count index for current dishes
  db.menu.forEach((dish: any) => {
    dishCount[dish.id] = 0;
  });

  // Calculate stats strictly based on completed and cooking (preparing/ready) orders
  // (We skip 'unpaid' since they have not had payment confirmed by the sales counter)
  db.orders.forEach((order: Order) => {
    if (order.status !== "unpaid") {
      if (order.paymentMethod === "cash") {
        totalCash += order.totalAmount;
      } else if (order.paymentMethod === "paypay") {
        totalPaypay += order.totalAmount;
      }

      order.items.forEach((item) => {
        if (dishCount[item.dishId] === undefined) {
          dishCount[item.dishId] = 0;
        }
        dishCount[item.dishId] += item.quantity;
      });
    }
  });

  res.json({
    totalCash,
    totalPaypay,
    dishCount,
  });
});

// ----------------------
// VITE OR STATIC BUILD MIDDLEWARE
// ----------------------

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Production serving
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req: express.Request, res: express.Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Festival ordering server running on http://localhost:${PORT}`);
  });
}

startServer();
