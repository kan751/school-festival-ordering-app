var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express = __toESM(require("express"), 1);
var import_path = __toESM(require("path"), 1);
var import_fs = __toESM(require("fs"), 1);
var import_vite = require("vite");
var app = (0, import_express.default)();
var PORT = 3e3;
var DB_PATH = import_path.default.join(process.cwd(), "data.json");
app.use(import_express.default.json({ limit: "10mb" }));
function getDb() {
  try {
    if (import_fs.default.existsSync(DB_PATH)) {
      const raw = import_fs.default.readFileSync(DB_PATH, "utf-8");
      return JSON.parse(raw);
    }
  } catch (err) {
    console.error("Error reading database file:", err);
  }
  return { orderCounter: 100, menu: [], orders: [] };
}
function writeDb(data) {
  try {
    import_fs.default.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error("Error writing database file:", err);
  }
}
if (!import_fs.default.existsSync(DB_PATH)) {
  const defaultDb = {
    orderCounter: 100,
    menu: [
      {
        id: "takoyaki",
        nameEn: "Special Takoyaki",
        nameJa: "\u79D8\u4F1D\u306E\u305F\u3053\u713C\u304D",
        descEn: "Hot octopus-filled balls, crispy outside and creamy inside, topped with special sauce and bonito flakes.",
        descJa: "\u5916\u306F\u30AB\u30EA\u30C3\u3068\u4E2D\u306F\u304A\u51FA\u6C41\u304C\u52B9\u3044\u3066\u30C8\u30ED\u30C8\u30ED\uFF01\u7279\u88FD\u30BD\u30FC\u30B9\u3068\u30DE\u30E8\u30CD\u30FC\u30BA\u3001\u305F\u3063\u3077\u308A\u306E\u304B\u3064\u304A\u7BC0\u3067\u4ED5\u4E0A\u3052\u307E\u3057\u305F\u3002",
        price: 500,
        imageUrl: "default-takoyaki"
      },
      {
        id: "yakisoba",
        nameEn: "Classic Yakisoba",
        nameJa: "\u5C4B\u53F0\u306E\u6975\u4E0A\u713C\u304D\u305D\u3070",
        descEn: "Savory stir-fried noodles with crisp cabbage, pork slices, and our chef's signature sauce.",
        descJa: "\u304A\u796D\u308A\u306E\u5927\u5B9A\u756A\uFF01\u8C5A\u8089\u3068\u30AD\u30E3\u30D9\u30C4\u304C\u305F\u3063\u3077\u308A\u5165\u3063\u305F\u3001\u7518\u8F9B\u3044\u7279\u88FD\u30BD\u30FC\u30B9\u304C\u9999\u3070\u3057\u3044\u6975\u4E0A\u30BD\u30FC\u30B9\u713C\u304D\u305D\u3070\u3002",
        price: 600,
        imageUrl: "default-yakisoba"
      },
      {
        id: "kakigori",
        nameEn: "Fluffy Shaved Ice (Strawberry)",
        nameJa: "\u3075\u308F\u3075\u308F\u3044\u3061\u3054\u304B\u304D\u6C37",
        descEn: "Finely shaved fluffy ice drenched in premium strawberry syrup and condensed milk topping.",
        descJa: "\u307E\u308B\u3067\u96EA\u306E\u3088\u3046\u306B\u3075\u308F\u3075\u308F\u98DF\u611F\u306E\u6C37\u306B\u3001\u6FC3\u539A\u3044\u3061\u3054\u30B7\u30ED\u30C3\u30D7\u3068\u7518\u3044\u7DF4\u4E73\u3092\u8D05\u6CA2\u306B\u30C0\u30D6\u30EB\u304C\u3051\u3057\u305F\u4E00\u54C1\u3002",
        price: 350,
        imageUrl: "default-kakigori"
      },
      {
        id: "taiyaki",
        nameEn: "Crispy Taiyaki (Red Bean)",
        nameJa: "\u713C\u304D\u305F\u3066\u305F\u3044\u713C\u304D (\u3064\u3076\u3042\u3093)",
        descEn: "Traditional fish-shaped pancake waffle filled with sweet Azuki red bean paste.",
        descJa: "\u982D\u304B\u3089\u3057\u3063\u307D\u307E\u3067\u3042\u3093\u3053\u304C\u304E\u3063\u3057\u308A\u8A70\u307E\u3063\u305F\u3001\u304A\u796D\u308A\u306E\u98DF\u3079\u6B69\u304D\u306B\u3074\u3063\u305F\u308A\u306E\u3042\u3063\u305F\u304B\u305F\u3044\u713C\u304D\u3002",
        price: 200,
        imageUrl: "default-taiyaki"
      }
    ],
    orders: []
  };
  writeDb(defaultDb);
}
app.get("/api/menu", (req, res) => {
  const db = getDb();
  res.json(db.menu);
});
app.post("/api/menu/update", (req, res) => {
  const { id, nameEn, nameJa, descEn, descJa, price, imageUrl } = req.body;
  if (!id) {
    return res.status(400).json({ error: "Dish ID is required to update menu" });
  }
  const db = getDb();
  const dishIndex = db.menu.findIndex((item) => item.id === id);
  if (dishIndex === -1) {
    return res.status(404).json({ error: "Dish not found" });
  }
  const currentDish = db.menu[dishIndex];
  db.menu[dishIndex] = {
    ...currentDish,
    nameEn: nameEn !== void 0 ? nameEn : currentDish.nameEn,
    nameJa: nameJa !== void 0 ? nameJa : currentDish.nameJa,
    descEn: descEn !== void 0 ? descEn : currentDish.descEn,
    descJa: descJa !== void 0 ? descJa : currentDish.descJa,
    price: price !== void 0 ? Number(price) : currentDish.price,
    imageUrl: imageUrl !== void 0 ? imageUrl : currentDish.imageUrl
  };
  writeDb(db);
  res.json({ success: true, updatedDish: db.menu[dishIndex] });
});
app.get("/api/orders", (req, res) => {
  const db = getDb();
  res.json(db.orders);
});
app.post("/api/orders", (req, res) => {
  const { items, paymentMethod } = req.body;
  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: "At least one dish item is required to place an order" });
  }
  if (!paymentMethod || paymentMethod !== "cash" && paymentMethod !== "paypay") {
    return res.status(400).json({ error: "Invalid payment method" });
  }
  const db = getDb();
  db.orderCounter += 1;
  const orderNumber = db.orderCounter;
  let totalAmount = 0;
  const verifiedItems = items.map((clientItem) => {
    const matchedDish = db.menu.find((d) => d.id === clientItem.dishId);
    const priceAtOrder = matchedDish ? matchedDish.price : clientItem.priceAtOrder;
    totalAmount += priceAtOrder * clientItem.quantity;
    return {
      dishId: clientItem.dishId,
      quantity: clientItem.quantity,
      priceAtOrder
    };
  });
  const newOrder = {
    id: `ord_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    orderNumber,
    items: verifiedItems,
    paymentMethod,
    status: "unpaid",
    // Initial state is always Unconfirmed (waiting for payment verification)
    totalAmount,
    createdAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  db.orders.push(newOrder);
  writeDb(db);
  res.status(201).json({ success: true, order: newOrder });
});
app.post("/api/orders/:id/status", (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  const validStatuses = ["unpaid", "preparing", "ready", "completed"];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: "Invalid status" });
  }
  const db = getDb();
  const orderIndex = db.orders.findIndex((o) => o.id === id);
  if (orderIndex === -1) {
    return res.status(404).json({ error: "Order not found" });
  }
  db.orders[orderIndex].status = status;
  writeDb(db);
  res.json({ success: true, order: db.orders[orderIndex] });
});
app.post("/api/admin/reset-orders", (req, res) => {
  const db = getDb();
  db.orders = [];
  db.orderCounter = 100;
  writeDb(db);
  res.json({ success: true, message: "Order records successfully reset." });
});
app.get("/api/stats", (req, res) => {
  const db = getDb();
  let totalCash = 0;
  let totalPaypay = 0;
  const dishCount = {};
  db.menu.forEach((dish) => {
    dishCount[dish.id] = 0;
  });
  db.orders.forEach((order) => {
    if (order.status !== "unpaid") {
      if (order.paymentMethod === "cash") {
        totalCash += order.totalAmount;
      } else if (order.paymentMethod === "paypay") {
        totalPaypay += order.totalAmount;
      }
      order.items.forEach((item) => {
        if (dishCount[item.dishId] === void 0) {
          dishCount[item.dishId] = 0;
        }
        dishCount[item.dishId] += item.quantity;
      });
    }
  });
  res.json({
    totalCash,
    totalPaypay,
    dishCount
  });
});
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path.default.join(process.cwd(), "dist");
    app.use(import_express.default.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(import_path.default.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Festival ordering server running on http://localhost:${PORT}`);
  });
}
startServer();
//# sourceMappingURL=server.cjs.map
