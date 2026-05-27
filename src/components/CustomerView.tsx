import { useState, useEffect } from "react";
import { Dish, Order, PaymentMethod, OrderItem } from "../types";
import { LanguageType, translations } from "../translations";
import { resolveDishImage } from "../assets";
import { 
  ShoppingBag, 
  Trash2, 
  Plus, 
  Minus, 
  Coins, 
  Smartphone, 
  Check, 
  Clock, 
  Utensils, 
  CheckCircle2, 
  Sparkles,
  ArrowRight
} from "lucide-react";

interface CustomerViewProps {
  dishes: Dish[];
  language: LanguageType;
  onOrderPlaced: (newOrder: Order) => void;
  orders: Order[]; // Passed down to poll status updates for my orders
}

export default function CustomerView({ dishes, language, onOrderPlaced, orders }: CustomerViewProps) {
  const t = translations[language];

  // ----------------------
  // COMPONENT STATE
  // ----------------------
  const [cart, setCart] = useState<Record<string, number>>({});
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [recentOrder, setRecentOrder] = useState<Order | null>(null);
  const [myOrderIds, setMyOrderIds] = useState<string[]>([]);

  // Load user order history from localStorage on mount
  useEffect(() => {
    const savedIds = localStorage.getItem("matsuri_order_ids");
    if (savedIds) {
      try {
        setMyOrderIds(JSON.parse(savedIds));
      } catch (e) {
        console.error("Failed to parse local storage order IDs:", e);
      }
    }
  }, []);

  // Update cart state when items are added/removed
  const addToCart = (dishId: string) => {
    setCart((prev) => ({
      ...prev,
      [dishId]: (prev[dishId] || 0) + 1,
    }));
  };

  const removeFromCart = (dishId: string) => {
    setCart((prev) => {
      const copy = { ...prev };
      if (!copy[dishId]) return prev;
      if (copy[dishId] <= 1) {
        delete copy[dishId];
      } else {
        copy[dishId] -= 1;
      }
      return copy;
    });
  };

  const clearCartItem = (dishId: string) => {
    setCart((prev) => {
      const copy = { ...prev };
      delete copy[dishId];
      return copy;
    });
  };

  // Compute stats helper
  const cartItemsCount = Object.values(cart).reduce((a: number, b: number) => a + b, 0);
  const cartTotal = Object.entries(cart).reduce((sum: number, [dishId, qty]: [string, any]) => {
    const dish = dishes.find((d) => d.id === dishId);
    return sum + (dish ? dish.price : 0) * (qty as number);
  }, 0);

  // ----------------------
  // PLACE ORDER HANDLER
  // ----------------------
  const handleCheckout = async () => {
    if (cartItemsCount === 0 || isSubmitting) return;

    setIsSubmitting(true);
    const orderItems: OrderItem[] = Object.entries(cart).map(([dishId, qty]: [string, any]) => {
      const dish = dishes.find((d) => d.id === dishId);
      return {
        dishId,
        quantity: qty as number,
        priceAtOrder: dish ? dish.price : 0,
      };
    });

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: orderItems,
          paymentMethod,
        }),
      });

      const data = await response.json();
      if (data.success && data.order) {
        const orderPlacedObj: Order = data.order;
        
        // Save order ID to localStorage
        const updatedIds = [...myOrderIds, orderPlacedObj.id];
        localStorage.setItem("matsuri_order_ids", JSON.stringify(updatedIds));
        setMyOrderIds(updatedIds);

        // Flash screen as order placed
        setRecentOrder(orderPlacedObj);
        onOrderPlaced(orderPlacedObj);
        
        // Reset customer order sheet
        setCart({});
      } else {
        alert("Failed to submit order. Please try again.");
      }
    } catch (err) {
      console.error("Order API request failed:", err);
      alert("Network error: Could not reach food stall server.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Find users current active orders from memory backend to get live statuses
  const trackableOrders = orders
    .filter((o) => myOrderIds.includes(o.id))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  // Return status color mappings
  const getStatusBgColor = (status: string) => {
    switch (status) {
      case "unpaid": return "bg-gray-100 text-gray-700 border-gray-300";
      case "preparing": return "bg-amber-100 text-amber-800 border-amber-300 animate-pulse";
      case "ready": return "bg-emerald-100 text-emerald-800 border-emerald-300 font-bold";
      case "completed": return "bg-neutral-100 text-neutral-500 border-neutral-200 line-through";
      default: return "bg-gray-100 text-gray-700";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "unpaid": return t.statusUnpaid;
      case "preparing": return t.statusPreparing;
      case "ready": return t.statusReady;
      case "completed": return t.statusCompleted;
      default: return "";
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="customer-view-grid">
      
      {/* LEFT COLUMN: Exactly the 4 dishes layout */}
      <div className="lg:col-span-8 space-y-6" id="customer-dishes-panel">
        <h2 className="text-2xl font-black text-matsuri-navy flex items-center gap-2 border-b-2 border-matsuri-red/10 pb-2">
          <Utensils className="w-6 h-6 text-matsuri-red" />
          <span>{language === "ja" ? "お品書き (メニュー)" : "Stall Food Offerings"}</span>
          <span className="text-xs bg-matsuri-red/10 text-matsuri-red font-bold px-2 py-0.5 rounded-full ml-auto">
            {language === "ja" ? "全 4 品" : "4 Special Dishes"}
          </span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          {dishes.map((dish) => {
            const name = language === "ja" ? dish.nameJa : dish.nameEn;
            const description = language === "ja" ? dish.descJa : dish.descEn;
            const itemQtyInCart = cart[dish.id] || 0;

            return (
              <div 
                key={dish.id} 
                className="bg-white rounded-3xl border border-gray-200 shadow-sm overflow-hidden flex flex-col hover:shadow-md transition-shadow duration-200 group relative"
                id={`customer-dish-card-${dish.id}`}
              >
                {/* Visual Indicators */}
                {itemQtyInCart > 0 && (
                  <div className="absolute top-3 right-3 bg-matsuri-red text-white w-8 h-8 rounded-full flex items-center justify-center font-bold font-mono text-sm shadow-md animate-bounce">
                    {itemQtyInCart}
                  </div>
                )}

                {/* Dish Photo Box */}
                <div className="h-48 bg-gray-100 overflow-hidden relative">
                  <img
                    src={resolveDishImage(dish.imageUrl)}
                    alt={name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute bottom-0 inset-x-0 bg-linear-to-t from-black/60 via-black/20 to-transparent p-4 flex items-end justify-between">
                    <span className="font-mono text-xl font-black text-matsuri-gold drop-shadow-md">
                      ¥{dish.price}
                    </span>
                  </div>
                </div>

                {/* Text Context */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <h3 className="font-extrabold text-lg text-gray-900 group-hover:text-matsuri-red transition-colors duration-150">
                      {name}
                    </h3>
                    <p className="text-gray-500 text-xs mt-1 font-sans leading-relaxed">
                      {description}
                    </p>
                  </div>

                  {/* Operational Steppers */}
                  <div className="flex gap-2">
                    {itemQtyInCart > 0 ? (
                      <div className="flex items-center w-full bg-gray-50 border border-gray-200 rounded-full overflow-hidden p-1">
                        <button
                          onClick={() => removeFromCart(dish.id)}
                          className="w-10 h-10 rounded-full bg-white text-gray-600 hover:text-matsuri-red flex items-center justify-center hover:bg-gray-100 transition-colors cursor-pointer"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="flex-1 text-center font-extrabold font-mono text-gray-800">
                          {itemQtyInCart}
                        </span>
                        <button
                          onClick={() => addToCart(dish.id)}
                          className="w-10 h-10 rounded-full bg-white text-gray-600 hover:text-green-600 flex items-center justify-center hover:bg-gray-100 transition-colors cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => addToCart(dish.id)}
                        className="w-full bg-matsuri-red hover:bg-matsuri-red-dark text-white rounded-full py-3 px-4 font-bold text-sm tracking-tight flex items-center justify-center gap-2 hover:shadow-sm active:translate-y-[1px] transition-all cursor-pointer"
                      >
                        <ShoppingBag className="w-4 h-4" />
                        <span>{t.addToCart}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* RIGHT COLUMN: Real-time Cart and Checkout */}
      <div className="lg:col-span-4 space-y-6" id="customer-cart-panel">
        
        {/* SHOPPING CART COMPONENT */}
        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-6" id="client-basket">
          <div className="flex items-center justify-between border-b border-gray-100 pb-3">
            <h2 className="text-lg font-black text-gray-900 flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-matsuri-red animate-pulse" />
              <span>{t.cart}</span>
            </h2>
            <span className="bg-matsuri-red text-white text-xs font-mono font-bold px-2 rounded-full h-5 flex items-center justify-center">
              {cartItemsCount}
            </span>
          </div>

          {cartItemsCount === 0 ? (
            <div className="py-8 text-center text-gray-400 font-sans text-xs space-y-2">
              <ShoppingBag className="w-8 h-8 mx-auto text-gray-200" />
              <p>{t.cartEmpty}</p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Product list */}
              <div className="divide-y divide-gray-100 max-h-56 overflow-y-auto pr-1">
                {Object.entries(cart).map(([dishId, qty]: [string, any]) => {
                  const dish = dishes.find((d) => d.id === dishId);
                  if (!dish) return null;
                  const name = language === "ja" ? dish.nameJa : dish.nameEn;

                  return (
                    <div key={dishId} className="py-3 flex items-center justify-between gap-2" id={`cart-row-${dishId}`}>
                      <div className="flex-1 min-w-0">
                        <span className="font-extrabold text-sm text-gray-800 truncate block">
                          {name}
                        </span>
                        <span className="font-mono text-xs text-gray-400">
                          ¥{dish.price} x {qty}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 font-mono">
                        <span className="font-bold text-gray-800 text-sm">
                          ¥{dish.price * (qty as number)}
                        </span>
                        <button
                          onClick={() => clearCartItem(dishId)}
                          className="p-1 px-2 text-gray-400 hover:text-matsuri-red rounded-lg hover:bg-gray-50 flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Aggregation */}
              <div className="border-t border-gray-100 pt-4 space-y-4">
                <div className="flex justify-between items-end">
                  <span className="text-gray-500 font-sans font-medium text-sm">{t.total}:</span>
                  <span className="text-2xl font-black font-mono tracking-tight text-matsuri-red">
                    ¥{cartTotal}
                  </span>
                </div>

                {/* Secure Payment Mode Selector */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500 tracking-wide uppercase block">
                    {t.selectPayment}
                  </label>
                  <div className="grid grid-cols-2 gap-3" id="payment-selector">
                    {/* Cash Select Option */}
                    <button
                      onClick={() => setPaymentMethod("cash")}
                      className={`p-3 rounded-2xl border text-left flex flex-col justify-between h-20 transition-all cursor-pointer ${
                        paymentMethod === "cash"
                          ? "border-matsuri-red bg-red-50/20 text-matsuri-navy shadow-inner"
                          : "border-gray-200 hover:border-gray-300 bg-white text-gray-600"
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <Coins className={`w-5 h-5 ${paymentMethod === "cash" ? "text-matsuri-red" : "text-gray-400"}`} />
                        {paymentMethod === "cash" && <div className="w-2 h-2 bg-matsuri-red rounded-full" />}
                      </div>
                      <div>
                        <span className="text-xs font-extrabold block">{t.cash}</span>
                        <span className="text-[10px] text-gray-400 block">{t.cashSub}</span>
                      </div>
                    </button>

                    {/* PayPay Select Option */}
                    <button
                      onClick={() => setPaymentMethod("paypay")}
                      className={`p-3 rounded-2xl border text-left flex flex-col justify-between h-20 transition-all cursor-pointer ${
                        paymentMethod === "paypay"
                          ? "border-amber-500 bg-amber-50/20 text-matsuri-navy shadow-inner"
                          : "border-gray-200 hover:border-gray-300 bg-white text-gray-600"
                      }`}
                    >
                      <div className="flex items-center justify-between w-full">
                        <Smartphone className={`w-5 h-5 ${paymentMethod === "paypay" ? "text-amber-500" : "text-gray-400"}`} />
                        {paymentMethod === "paypay" && <div className="w-2 h-2 bg-amber-500 rounded-full" />}
                      </div>
                      <div>
                        <span className="text-xs font-extrabold block">{t.paypay}</span>
                        <span className="text-[10px] text-gray-400 block">{t.paypaySub}</span>
                      </div>
                    </button>
                  </div>
                </div>

                {/* PayPay Scan instructions if active */}
                {paymentMethod === "paypay" && (
                  <div className="bg-amber-50 rounded-2xl p-4 border border-amber-200 flex flex-col items-center text-center space-y-3 animate-fadeIn">
                    <span className="text-[10px] font-bold uppercase bg-amber-200 text-amber-800 px-2 py-0.5 rounded-full">
                      PayPay Scan Board
                    </span>
                    <div className="bg-white p-2.5 rounded-xl shadow-xs border border-gray-100">
                      {/* Beautiful Minimal Mockup QR code */}
                      <svg className="w-24 h-24 text-amber-900" viewBox="0 0 100 100" fill="currentColor">
                        <rect x="0" y="0" width="30" height="30" />
                        <rect x="5" y="5" width="20" height="20" fill="white" />
                        <rect x="10" y="10" width="10" height="10" />
                        
                        <rect x="70" y="0" width="30" height="30" />
                        <rect x="75" y="5" width="20" height="20" fill="white" />
                        <rect x="80" y="10" width="10" height="10" />

                        <rect x="0" y="70" width="30" height="30" />
                        <rect x="5" y="75" width="20" height="20" fill="white" />
                        <rect x="10" y="80" width="10" height="10" />

                        <rect x="35" y="5" width="10" height="15" />
                        <rect x="50" y="15" width="15" height="10" />
                        <rect x="35" y="35" width="20" height="10" />
                        <rect x="65" y="35" width="15" height="30" />
                        <rect x="35" y="50" width="15" height="15" />
                        <rect x="5" y="35" width="15" height="10" />
                        <rect x="15" y="55" width="10" height="10" />
                        <rect x="35" y="75" width="25" height="10" />
                        <rect x="65" y="75" width="15" height="20" />
                        <rect x="85" y="35" width="10" height="20" />
                        <rect x="50" y="55" width="10" height="35" />
                      </svg>
                    </div>
                    <p className="text-[10px] text-amber-800 font-sans leading-relaxed">
                      {t.paypayScanPrompt}
                    </p>
                  </div>
                )}

                {/* Master Order Placement Button */}
                <button
                  onClick={handleCheckout}
                  disabled={isSubmitting}
                  className="w-full bg-matsuri-navy text-white rounded-2xl py-4 font-bold text-base hover:bg-black transition-colors flex items-center justify-center gap-2 shadow-md cursor-pointer disabled:opacity-50"
                  id="checkout-confirm-button"
                >
                  {isSubmitting ? (
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  ) : (
                    <>
                      <span>{t.placeOrder}</span>
                      <ArrowRight className="w-5 h-5" />
                    </>
                  )}
                </button>
                <span className="text-[10px] text-center text-gray-400 block -mt-1">{t.placeOrderSub}</span>
              </div>
            </div>
          )}
        </div>

        {/* RECENTLY SUBMITTED POPUP INLINE MODAL */}
        {recentOrder && (
          <div className="bg-emerald-500 border border-emerald-600 rounded-3xl p-6 text-white text-center space-y-4 shadow-lg relative overflow-hidden animate-bounce-short" id="success-receipt-card">
            <div className="absolute top-0 right-0 w-16 h-16 bg-white/10 rounded-bl-full flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-emerald-100" />
            </div>
            <div className="w-12 h-12 bg-white text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-md">
              <Check className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-extrabold text-lg">{t.orderSuccess}</h3>
              <p className="text-xs text-emerald-100 font-sans mt-0.5">{t.pleaseCollect}</p>
            </div>
            <div className="bg-white/10 rounded-2xl p-4 border border-white/20">
              <span className="text-xs uppercase tracking-widest text-emerald-100 block font-bold">
                {t.yourOrderNumber}
              </span>
              <span className="text-4xl font-black font-mono tracking-tighter text-white block mt-1 drop-shadow-sm">
                #{recentOrder.orderNumber}
              </span>
              <div className="text-[10px] text-emerald-100 mt-2 font-mono flex justify-center gap-4">
                <span>{paymentMethod === "cash" ? t.cash : t.paypay}</span>
                <span>¥{recentOrder.totalAmount}</span>
              </div>
            </div>
            <button
              onClick={() => setRecentOrder(null)}
              className="w-full bg-white hover:bg-emerald-50 text-emerald-700 py-2.5 rounded-xl font-bold text-xs transition-colors cursor-pointer"
            >
              {t.backToHome}
            </button>
          </div>
        )}

        {/* CUSTOMER'S HISTORIC SESSIONS STATUS POLLING */}
        <div className="bg-white rounded-3xl p-6 border border-gray-100 shadow-sm space-y-4" id="historical-status-watcher">
          <h2 className="text-sm font-black text-gray-900 flex items-center gap-2 border-b border-gray-50 pb-2">
            <Clock className="w-4 h-4 text-matsuri-navy" />
            <span>{t.historyTitle}</span>
          </h2>

          {trackableOrders.length === 0 ? (
            <p className="text-[11px] text-gray-400 text-center py-4 font-sans italic">
              {language === "ja" ? "注文履歴はまだありません。" : "No orders active from this browser yet."}
            </p>
          ) : (
            <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
              {trackableOrders.map((ordered) => (
                <div 
                  key={ordered.id} 
                  className="bg-gray-50 rounded-2xl p-3 border border-gray-100 flex items-center justify-between"
                  id={`history-row-${ordered.orderNumber}`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm font-black font-mono text-gray-800">
                        #{ordered.orderNumber}
                      </span>
                      <span className="text-[10px] font-sans text-gray-400 capitalize bg-white border border-gray-200 px-1.5 py-0.2 rounded-full">
                        {ordered.paymentMethod}
                      </span>
                    </div>
                    <span className="text-[10px] font-sans text-gray-500 block">
                      {ordered.items.length} {language === "ja" ? "点" : "item(s)"} • ¥{ordered.totalAmount}
                    </span>
                  </div>

                  <span className={`text-[10px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-full border ${getStatusBgColor(ordered.status)}`}>
                    {getStatusText(ordered.status)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
