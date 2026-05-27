import React, { useState, useEffect } from "react";
import { Dish, Order, SalesStats, OrderStatus } from "../types";
import { LanguageType, translations } from "../translations";
import { resolveDishImage } from "../assets";
import { 
  Coins, 
  Smartphone, 
  ChefHat, 
  CheckSquare, 
  TrendingUp, 
  Settings, 
  RotateCcw, 
  Lock, 
  Unlock, 
  AlertTriangle, 
  Save, 
  Clock, 
  ArrowRight,
  Package,
  X,
  Check
} from "lucide-react";

interface AdminPanelProps {
  dishes: Dish[];
  orders: Order[];
  language: LanguageType;
  onRefreshData: () => void;
  onUpdateMenu: () => void;
}

export default function AdminPanel({ dishes, orders, language, onRefreshData, onUpdateMenu }: AdminPanelProps) {
  const t = translations[language];

  // ----------------------
  // COMPONENT STATE
  // ----------------------
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);
  const [passcode, setPasscode] = useState("");
  const [passcodeError, setPasscodeError] = useState(false);
  const [activeTab, setActiveTab] = useState<"awaiting" | "kitchen" | "completed" | "stats" | "menu">("awaiting");
  const [stats, setStats] = useState<SalesStats>({ totalCash: 0, totalPaypay: 0, dishCount: {} });
  
  // Menu Editor state
  const [editingDish, setEditingDish] = useState<Dish | null>(null);
  const [editForm, setEditForm] = useState({
    nameEn: "",
    nameJa: "",
    descEn: "",
    descJa: "",
    price: 0,
    imageUrl: ""
  });
  const [isSavingMenu, setIsSavingMenu] = useState(false);

  // Load metrics
  const fetchStats = async () => {
    try {
      const res = await fetch("/api/stats");
      const data = await res.json();
      setStats(data);
    } catch (err) {
      console.error("Failed to fetch statistics:", err);
    }
  };

  useEffect(() => {
    if (isAdminUnlocked) {
      fetchStats();
    }
  }, [isAdminUnlocked, orders]);

  // ----------------------
  // ADMIN UNLOCK
  // ----------------------
  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode === "admin" || passcode === "ADMIN" || passcode === "3A" || passcode === "") {
      setIsAdminUnlocked(true);
      setPasscodeError(false);
    } else {
      setPasscodeError(true);
    }
  };

  // ----------------------
  // ORDER ACTIONS
  // ----------------------
  const updateOrderStatus = async (orderId: string, nextStatus: OrderStatus) => {
    try {
      const res = await fetch(`/api/orders/${orderId}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: nextStatus })
      });
      const data = await res.json();
      if (data.success) {
        onRefreshData(); // Propagate to parent to refresh arrays
      } else {
        alert("Failed to update status.");
      }
    } catch (error) {
      console.error("API error updating status:", error);
    }
  };

  // Reset database confirmation
  const handleResetOrders = async () => {
    if (!window.confirm(t.resetWarning)) return;

    try {
      const res = await fetch("/api/admin/reset-orders", {
        method: "POST"
      });
      const data = await res.json();
      if (data.success) {
        alert(t.ordersResetToast);
        onRefreshData();
      }
    } catch (err) {
      console.error("Failed to clear database orders:", err);
    }
  };

  // ----------------------
  // MENU EDITOR ACTIONS
  // ----------------------
  const openEditForm = (dish: Dish) => {
    setEditingDish(dish);
    setEditForm({
      nameEn: dish.nameEn,
      nameJa: dish.nameJa,
      descEn: dish.descEn,
      descJa: dish.descJa,
      price: dish.price,
      imageUrl: dish.imageUrl
    });
  };

  const handleSaveMenuChanges = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDish || isSavingMenu) return;

    setIsSavingMenu(true);
    try {
      const res = await fetch("/api/menu/update", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingDish.id,
          ...editForm
        })
      });
      const data = await res.json();
      if (data.success) {
        alert(t.menuSavedToast);
        setEditingDish(null);
        onUpdateMenu(); // Propagate to pull newly customized menu
      } else {
        alert("Failed to save dish settings.");
      }
    } catch (err) {
      console.error("API failed to save dish update:", err);
      alert("Failed to contact backend server.");
    } finally {
      setIsSavingMenu(false);
    }
  };

  // ----------------------
  // SUB-LIST GROUPS
  // ----------------------
  const awaitingPaymentOrders = orders.filter((o) => o.status === "unpaid");
  
  const kitchenOrders = orders.filter((o) => o.status === "preparing" || o.status === "ready");
  
  const completedOrders = orders
    .filter((o) => o.status === "completed")
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  // Count items for statistics
  const totalSalesCount = Object.values(stats.dishCount).reduce((a: number, b: number) => a + b, 0) as number;

  // ----------------------
  // LOCK SCREEN RENDER
  // ----------------------
  if (!isAdminUnlocked) {
    return (
      <div className="max-w-md mx-auto py-12" id="admin-lockscreen">
        <div className="bg-white rounded-3xl border border-gray-200 p-8 shadow-md text-center space-y-6">
          <div className="w-16 h-16 bg-amber-50 rounded-full flex items-center justify-center mx-auto text-amber-500 animate-pulse">
            <Lock className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h2 className="text-xl font-black text-gray-900">{t.adminTitle}</h2>
            <p className="text-xs text-gray-400 font-sans leading-relaxed">
              {language === "ja" 
                ? "光が丘高校 文化祭 模擬店スタッフ専用の売上＆調理管理画面です。" 
                : "Operational space reserved only for class festival stall managers."}
            </p>
          </div>

          <form onSubmit={handleUnlock} className="space-y-4">
            <div className="space-y-1 text-left">
              <label className="text-xs font-bold text-gray-400 uppercase tracking-wider block">
                {t.adminPasscodePrompt}
              </label>
              <input
                type="text"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Enter password..."
                className={`w-full bg-gray-50 border rounded-2xl py-3 px-4 text-center font-mono text-base tracking-widest focus:outline-hidden focus:ring-2 ${
                  passcodeError ? "border-red-500 focus:ring-red-100" : "border-gray-200 focus:ring-matsuri-red/10"
                }`}
                autoFocus
              />
              <span className="text-[10px] text-gray-400 block text-center mt-1">
                {language === "ja" ? "💡 ヒント: パスワードなし、または 'admin' で入れます" : "💡 Hint: Leave blank or enter 'admin' to unlock"}
              </span>
            </div>

            <button
              type="submit"
              className="w-full bg-matsuri-navy text-white rounded-2xl py-3 font-bold text-sm hover:bg-black transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Unlock className="w-4 h-4" />
              <span>{language === "ja" ? "ログインする" : "Unlock Console"}</span>
            </button>
          </form>
        </div>
      </div>
    );
  }

  // ----------------------
  // UNLOCKED VIEW RENDER
  // ----------------------
  return (
    <div className="bg-white rounded-3xl border border-gray-200 shadow-xl overflow-hidden" id="admin-unlocked-console">
      {/* Admin Title Header Banner */}
      <div className="bg-matsuri-navy text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <h2 className="font-extrabold text-2xl tracking-tight leading-none">
              🏮 {t.adminTitle}
            </h2>
            <span className="bg-matsuri-gold text-matsuri-navy text-[10px] uppercase font-bold tracking-widest px-2 py-0.5 rounded-full">
              STAFF MODE
            </span>
          </div>
          <p className="text-xs text-slate-300 font-sans">{t.adminSlogan}</p>
        </div>

        {/* Action controls */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={fetchStats}
            className="p-2.5 text-slate-300 hover:text-white hover:bg-white/10 rounded-xl transition-all cursor-pointer"
            title="Refresh metrics"
          >
            <RotateCcw className="w-5 h-5" />
          </button>
          <button
            onClick={() => setIsAdminUnlocked(false)}
            className="bg-white/10 hover:bg-white/20 text-white rounded-xl py-2 px-3 flex items-center gap-2 text-xs font-bold transition-all cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5" />
            <span>{language === "ja" ? "ロックする" : "Lock Console"}</span>
          </button>
        </div>
      </div>

      {/* Tabs list navigation */}
      <div className="border-b border-gray-100 flex overflow-x-auto bg-gray-50/50 pr-4" id="admin-tabs">
        {[
          { id: "awaiting", label: t.unpaidOrdersTab, icon: Coins, count: awaitingPaymentOrders.length, color: "text-amber-500 bg-amber-50 border-amber-200" },
          { id: "kitchen", label: t.kitchenQueueTab, icon: ChefHat, count: kitchenOrders.length, color: "text-indigo-500 bg-indigo-50 border-indigo-200" },
          { id: "completed", label: t.completedTab, icon: CheckSquare, count: completedOrders.length, color: "text-emerald-500 bg-emerald-50 border-emerald-200" },
          { id: "stats", label: t.salesStatsTab, icon: TrendingUp },
          { id: "menu", label: t.editMenuTab, icon: Settings },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`py-4 px-5 font-bold text-xs sm:text-sm border-b-2 flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap outline-hidden ${
                isActive
                  ? "border-matsuri-red text-matsuri-red bg-white font-black"
                  : "border-transparent text-gray-500 hover:text-gray-900"
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
              {tab.count !== undefined && tab.count > 0 && (
                <span className="bg-matsuri-red text-white text-[10px] font-mono font-bold w-4.5 h-4.5 rounded-full flex items-center justify-center">
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* TABS CONTAINER WORKSPACE */}
      <div className="p-6 sm:p-8" id="admin-workspace">
        
        {/* TAB 1: Awaiting Payment Confirmations */}
        {activeTab === "awaiting" && (
          <div className="space-y-6" id="awaiting-payments-pane">
            <div className="flex items-center justify-between">
              <h3 className="font-sans font-black text-lg text-gray-900">{t.unpaidOrdersTab}</h3>
              <span className="text-xs text-gray-400 font-mono font-bold">
                {awaitingPaymentOrders.length} pending
              </span>
            </div>

            {awaitingPaymentOrders.length === 0 ? (
              <div className="border border-dashed border-gray-200 rounded-3xl py-12 text-center text-gray-400 space-y-2">
                <Coins className="w-10 h-10 mx-auto text-gray-200 stroke-1" />
                <p className="text-sm italic">{t.noOrdersAwaiting}</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {awaitingPaymentOrders.map((order) => (
                  <div
                    key={order.id}
                    className="border border-gray-200 rounded-3xl p-5 bg-white space-y-4 shadow-xs hover:border-gray-300 transition-colors"
                    id={`admin-awaiting-card-${order.orderNumber}`}
                  >
                    {/* Header */}
                    <div className="flex items-center justify-between border-b border-gray-50 pb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-black font-mono text-matsuri-navy leading-none">
                          #{order.orderNumber}
                        </span>
                        <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full flex items-center gap-1 ${
                          order.paymentMethod === "paypay" ? "bg-amber-100 text-amber-800" : "bg-teal-100 text-teal-800"
                        }`}>
                          {order.paymentMethod === "paypay" ? <Smartphone className="w-2.5 h-2.5" /> : <Coins className="w-2.5 h-2.5" />}
                          {order.paymentMethod === "paypay" ? t.paypay : t.cash}
                        </span>
                      </div>
                      <span className="text-[10px] text-gray-400 font-mono">
                        {new Date(order.createdAt).toLocaleTimeString()}
                      </span>
                    </div>

                    {/* Items List */}
                    <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
                      {order.items.map((item, idx) => {
                        const matchedDish = dishes.find((d) => d.id === item.dishId);
                        const name = matchedDish ? (language === "ja" ? matchedDish.nameJa : matchedDish.nameEn) : item.dishId;
                        return (
                          <div key={idx} className="flex justify-between items-center text-xs">
                            <span className="font-extrabold text-gray-800">
                              {name} <span className="font-mono text-[10px] text-gray-400">x{item.quantity}</span>
                            </span>
                            <span className="font-mono font-medium text-gray-500">
                              ¥{item.priceAtOrder * item.quantity}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Total & Action row */}
                    <div className="border-t border-gray-50 pt-3 flex items-center justify-between gap-4">
                      <div>
                        <span className="text-[9px] text-gray-400 uppercase font-black block">{t.total}</span>
                        <span className="text-lg font-black font-mono text-matsuri-red">¥{order.totalAmount}</span>
                      </div>
                      
                      <button
                        onClick={() => updateOrderStatus(order.id, "preparing")}
                        className="flex-1 bg-green-600 hover:bg-green-700 text-white rounded-2xl py-2 px-3 text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{t.confirmPaymentBtn}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Kitchen Queue Control */}
        {activeTab === "kitchen" && (
          <div className="space-y-6" id="kitchen-pane">
            <div className="flex items-center justify-between">
              <h3 className="font-sans font-black text-lg text-gray-900">{t.kitchenQueueTab}</h3>
              <span className="text-xs bg-indigo-100 text-indigo-800 font-mono font-bold px-2.5 py-0.5 rounded-full">
                {kitchenOrders.length} actively processed
              </span>
            </div>

            {kitchenOrders.length === 0 ? (
              <div className="border border-dashed border-gray-200 rounded-3xl py-12 text-center text-gray-400 space-y-2">
                <ChefHat className="w-10 h-10 mx-auto text-gray-200 stroke-1 animate-bounce" />
                <p className="text-sm italic">{t.noCookingOrders}</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {kitchenOrders.map((order) => (
                  <div
                    key={order.id}
                    className={`border rounded-3xl p-5 bg-white space-y-4 shadow-xs relative overflow-hidden transition-all ${
                      order.status === "ready" 
                        ? "border-emerald-300 bg-emerald-50/10 shadow-emerald-100/50" 
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                    id={`kitchen-card-${order.orderNumber}`}
                  >
                    {/* Status accent bars */}
                    <div className={`absolute top-0 inset-x-0 h-1.5 ${
                      order.status === "ready" ? "bg-emerald-500" : "bg-amber-500"
                    }`} />

                    {/* Header */}
                    <div className="flex items-center justify-between border-b border-gray-50 pb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-black font-mono text-matsuri-navy leading-none">
                          #{order.orderNumber}
                        </span>
                        <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-sm ${
                          order.status === "ready" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800 animate-pulse"
                        }`}>
                          {order.status === "ready" ? t.statusReady : t.statusPreparing}
                        </span>
                      </div>
                      <span className="text-[10px] text-gray-400 font-mono">
                        {new Date(order.createdAt).toLocaleTimeString()}
                      </span>
                    </div>

                    {/* Order items */}
                    <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
                      {order.items.map((item, idx) => {
                        const matchedDish = dishes.find((d) => d.id === item.dishId);
                        const name = matchedDish ? (language === "ja" ? matchedDish.nameJa : matchedDish.nameEn) : item.dishId;
                        return (
                          <div key={idx} className="flex justify-between items-center text-xs">
                            <span className="font-extrabold text-gray-800">
                              {name} <span className="font-mono text-[10px] text-gray-400">x{item.quantity}</span>
                            </span>
                            <span className="font-mono text-gray-400">
                              ¥{item.priceAtOrder * item.quantity}
                            </span>
                          </div>
                        );
                      })}
                    </div>

                    {/* Action footer */}
                    <div className="border-t border-gray-100 pt-3 flex items-center justify-between gap-4">
                      <div className="font-mono text-xs">
                        <span className="text-[9px] text-gray-400 block uppercase font-bold">{t.paymentMethodShort}</span>
                        <span className="font-bold text-gray-700 capitalize">{order.paymentMethod}</span>
                      </div>

                      {order.status === "preparing" ? (
                        <button
                          onClick={() => updateOrderStatus(order.id, "ready")}
                          className="flex-1 bg-amber-500 hover:bg-amber-600 text-white rounded-2xl py-2 px-3 text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <Clock className="w-3.5 h-3.5" />
                          <span>{t.markReadyBtn}</span>
                        </button>
                      ) : (
                        <button
                          onClick={() => updateOrderStatus(order.id, "completed")}
                          className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white rounded-2xl py-2 px-3 text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer animate-pulse"
                        >
                          <CheckSquare className="w-3.5 h-3.5" />
                          <span>{t.markCompleteBtn}</span>
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: Completed Orders History Journal */}
        {activeTab === "completed" && (
          <div className="space-y-6" id="completed-log-pane">
            <h3 className="font-sans font-black text-lg text-gray-900 border-b border-gray-100 pb-2">{t.completedTab}</h3>

            {completedOrders.length === 0 ? (
              <div className="border border-dashed border-gray-200 rounded-3xl py-12 text-center text-gray-400 space-y-2">
                <CheckSquare className="w-10 h-10 mx-auto text-gray-200 stroke-1" />
                <p className="text-sm italic">{t.noCompletedOrders}</p>
              </div>
            ) : (
              <div className="border border-gray-200 rounded-3xl overflow-hidden shadow-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="bg-gray-50 border-b border-gray-200 font-bold text-gray-700">
                      <tr>
                        <th className="py-3 px-4 font-mono">#ID</th>
                        <th className="py-3 px-4">{language === "ja" ? "メニュー内訳" : "Dish breakdown"}</th>
                        <th className="py-3 px-4">{t.paymentMethodLabel}</th>
                        <th className="py-3 px-4 text-right">{t.total}</th>
                        <th className="py-3 px-4 text-center">{language === "ja" ? "完了日時" : "Completed Time"}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 text-gray-600">
                      {completedOrders.map((order) => {
                        const itemsString = order.items
                          .map((item) => {
                            const matchedDish = dishes.find((d) => d.id === item.dishId);
                            const name = matchedDish ? (language === "ja" ? matchedDish.nameJa : matchedDish.nameEn) : item.dishId;
                            return `${name} (x${item.quantity})`;
                          })
                          .join(", ");

                        return (
                          <tr key={order.id} className="hover:bg-gray-50/50" id={`completed-row-${order.orderNumber}`}>
                            <td className="py-3 px-4 font-mono font-black text-matsuri-navy text-sm">
                              #{order.orderNumber}
                            </td>
                            <td className="py-3 px-4 font-medium font-sans text-gray-800 max-w-xs truncate" title={itemsString}>
                              {itemsString}
                            </td>
                            <td className="py-3 px-4">
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${
                                order.paymentMethod === "paypay" ? "bg-amber-100/50 text-amber-800" : "bg-teal-100/50 text-teal-800"
                              }`}>
                                {order.paymentMethod}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right font-mono font-bold text-gray-900 text-sm">
                              ¥{order.totalAmount}
                            </td>
                            <td className="py-3 px-4 text-center font-mono text-[11px] text-gray-400">
                              {new Date(order.createdAt).toLocaleTimeString()}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: Financial Metrics & KPI Stats */}
        {activeTab === "stats" && (
          <div className="space-y-8" id="financial-metrics-pane">
            <h3 className="font-sans font-black text-lg text-gray-900 border-b border-gray-100 pb-2">{t.salesStatsTab}</h3>

            {/* Cash vs PayPay Card Split grids */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Gross Card */}
              <div className="bg-linear-to-br from-matsuri-navy via-[#1e293b] to-black rounded-3xl p-6 text-white shadow-md relative overflow-hidden group">
                <div className="absolute top-2 right-2 opacity-5 scale-150 rotate-12">
                  <TrendingUp className="w-20 h-20" />
                </div>
                <span className="text-slate-300 font-semibold tracking-wide text-xs block">
                  {t.salesTotal}
                </span>
                <span className="text-3xl font-black font-mono mt-1.5 block tracking-tighter" id="metric-gross-revenue">
                  ¥{stats.totalCash + stats.totalPaypay}
                </span>
                <div className="text-[10px] text-slate-400 mt-2 flex items-center gap-1.5">
                  <Package className="w-3.5 h-3.5 text-matsuri-gold" />
                  <span>{language === "ja" ? `総販売アイテム数: ${totalSalesCount} 個` : `Total items: ${totalSalesCount}`}</span>
                </div>
              </div>

              {/* Cash Sales Card */}
              <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-sm relative overflow-hidden flex flex-col justify-between h-36">
                <div>
                  <div className="flex items-center gap-2">
                    <div className="p-1 px-2.5 bg-teal-50 text-teal-600 rounded-lg text-xs font-mono font-bold">
                      CASH
                    </div>
                  </div>
                  <span className="text-gray-400 font-medium text-xs block mt-1.5">{t.cashSales}</span>
                </div>
                <div className="flex justify-between items-end border-t border-gray-50 pt-3">
                  <span className="text-2xl font-black font-mono text-teal-700" id="metric-cash-total">
                    ¥{stats.totalCash}
                  </span>
                  <span className="text-[10px] text-gray-400 font-mono">
                    {stats.totalCash + stats.totalPaypay === 0 
                      ? "0%" 
                      : `${Math.round((stats.totalCash / (stats.totalCash + stats.totalPaypay)) * 100)}%`}
                  </span>
                </div>
              </div>

              {/* PayPay Sales Card */}
              <div className="bg-white rounded-3xl p-6 border border-gray-200 shadow-sm relative overflow-hidden flex flex-col justify-between h-36">
                <div>
                  <div className="flex items-center gap-2">
                    <div className="p-1 px-2.5 bg-amber-50 text-amber-600 rounded-lg text-xs font-mono font-bold">
                      PAYPAY
                    </div>
                  </div>
                  <span className="text-gray-400 font-medium text-xs block mt-1.5">{t.paypaySales}</span>
                </div>
                <div className="flex justify-between items-end border-t border-gray-50 pt-3">
                  <span className="text-2xl font-black font-mono text-amber-600" id="metric-paypay-total">
                    ¥{stats.totalPaypay}
                  </span>
                  <span className="text-[10px] text-gray-400 font-mono">
                    {stats.totalCash + stats.totalPaypay === 0 
                      ? "0%" 
                      : `${Math.round((stats.totalPaypay / (stats.totalCash + stats.totalPaypay)) * 100)}%`}
                  </span>
                </div>
              </div>
            </div>

            {/* List with Food images breaking down percentages */}
            <div className="space-y-4">
              <h4 className="font-bold text-sm text-gray-800 uppercase tracking-wider">{t.itemsSoldLabel}</h4>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {dishes.map((dish) => {
                  const itemsSold = (stats.dishCount[dish.id] || 0) as number;
                  const name = language === "ja" ? dish.nameJa : dish.nameEn;
                  const percentage = (totalSalesCount as number) === 0 ? 0 : Math.round((itemsSold / (totalSalesCount as number)) * 100);

                  return (
                    <div key={dish.id} className="bg-gray-50 border border-gray-150 rounded-2xl p-4 flex items-center gap-4">
                      {/* Dish Avatar */}
                      <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-200 border border-gray-200 relative shrink-0">
                        <img
                          src={resolveDishImage(dish.imageUrl)}
                          alt={name}
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      </div>

                      {/* Info & bars */}
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start mb-1.5">
                          <span className="font-bold text-sm text-gray-800 truncate block">
                            {name}
                          </span>
                          <span className="font-mono text-xs font-extrabold text-matsuri-navy shrink-0 ml-2">
                            {itemsSold} {language === "ja" ? "個" : "pcs"}
                          </span>
                        </div>
                        
                        {/* Progress bar */}
                        <div className="w-full bg-gray-200 h-2 rounded-full overflow-hidden">
                          <div
                            className="bg-matsuri-red h-full rounded-full transition-all duration-500"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        <span className="font-mono text-[10px] text-gray-400 mt-1 block text-right">
                          {percentage}% of gross weight
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Emergency Global RESET controls */}
            <div className="border-t border-gray-100 pt-6">
              <div className="bg-red-50 rounded-2xl p-5 border border-red-200 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-red-100 rounded-xl text-red-600 shrink-0">
                    <AlertTriangle className="w-5 h-5 animate-pulse" />
                  </div>
                  <div className="space-y-0.5 text-center sm:text-left">
                    <h4 className="font-bold text-red-900 text-sm">
                      {language === "ja" ? "売上集計および注文状態のリセット" : "Reset Operational Database"}
                    </h4>
                    <p className="text-[11px] text-red-700 leading-relaxed max-w-lg">
                      {language === "ja" 
                        ? "現在の注文リスト、販売数量、売上データを完全に初期化します。イベント終了後や翌日の切り替え時に実行してください。この操作は取り消せません。"
                        : "Completely wipes out active sales logs, cooking indexes, and order history, resetting financial graphs, counters, and statistics back to 0."}
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleResetOrders}
                  className="bg-red-600 hover:bg-red-700 text-white rounded-2xl px-4 py-2.5 text-xs font-bold shrink-0 transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{t.resetDatabaseBtn}</span>
                </button>
              </div>
            </div>

          </div>
        )}

        {/* TAB 5: Edit Menu Properties & Descriptions */}
        {activeTab === "menu" && (
          <div className="space-y-6" id="menu-editor-pane">
            <h3 className="font-sans font-black text-lg text-gray-900 border-b border-gray-100 pb-2">{t.editMenuTab}</h3>
            
            {/* List of current editable dishes */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {dishes.map((dish) => {
                const name = language === "ja" ? dish.nameJa : dish.nameEn;
                const pathImage = resolveDishImage(dish.imageUrl);

                return (
                  <div 
                    key={dish.id} 
                    className="border border-gray-200 rounded-3xl p-4 flex items-center gap-4 hover:border-gray-350 transition-colors bg-white relative group"
                    id={`editable-dish-${dish.id}`}
                  >
                    <div className="w-20 h-20 bg-gray-100 rounded-2xl overflow-hidden border shrink-0">
                      <img
                        src={pathImage}
                        alt={name}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-sm text-gray-900 truncate">
                        {dish.nameJa}
                      </h4>
                      <p className="text-xs text-gray-400 font-mono truncate">
                        {dish.nameEn}
                      </p>
                      <span className="font-mono text-xs font-bold text-matsuri-red bg-red-50 border border-red-100 px-2 py-0.5 mt-1 inline-block rounded-md">
                        ¥{dish.price}
                      </span>
                    </div>

                    <button
                      onClick={() => openEditForm(dish)}
                      className="bg-matsuri-navy hover:bg-black text-white text-[11px] font-sans font-bold py-1.5 px-3 rounded-full cursor-pointer transition-colors shadow-xs"
                    >
                      {t.editMenuTab.split(" ")[0] /* Edit */}
                    </button>
                  </div>
                );
              })}
            </div>

            {/* POPUP FULL FORM FOR EDITING SELECTED MATCH */}
            {editingDish && (
              <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto animate-fadeIn" id="form-edit-modal-backdrop">
                <div className="bg-white rounded-3xl w-full max-w-xl p-6 sm:p-8 space-y-6 relative border border-gray-100 shadow-2xl my-8">
                  {/* Close btn */}
                  <button
                    onClick={() => setEditingDish(null)}
                    className="absolute top-4 right-4 text-gray-400 hover:text-gray-900 p-2 rounded-xl bg-gray-50"
                  >
                    <X className="w-5 h-5" />
                  </button>

                  <div className="space-y-1">
                    <h3 className="font-sans font-black text-lg text-gray-900">{t.editItemTitle}</h3>
                    <p className="text-xs text-gray-400 font-mono uppercase tracking-wide">
                      Modifying record: {editingDish.id}
                    </p>
                  </div>

                  {/* Form */}
                  <form onSubmit={handleSaveMenuChanges} className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Name EN */}
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-500 uppercase">{t.nameLabelEn}</label>
                        <input
                          type="text"
                          required
                          value={editForm.nameEn}
                          onChange={(e) => setEditForm({ ...editForm, nameEn: e.target.value })}
                          className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-2 px-3.5 text-xs text-gray-800 focus:outline-hidden focus:ring-2 focus:ring-matsuri-red/10 focus:border-matsuri-red"
                        />
                      </div>

                      {/* Name JA */}
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-500 uppercase">{t.nameLabelJa}</label>
                        <input
                          type="text"
                          required
                          value={editForm.nameJa}
                          onChange={(e) => setEditForm({ ...editForm, nameJa: e.target.value })}
                          className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-2 px-3.5 text-[13px] text-gray-800 focus:outline-hidden focus:ring-2 focus:ring-matsuri-red/10 focus:border-matsuri-red"
                        />
                      </div>
                    </div>

                    {/* Desc EN */}
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-500 uppercase">{t.descLabelEn}</label>
                      <textarea
                        required
                        rows={2}
                        value={editForm.descEn}
                        onChange={(e) => setEditForm({ ...editForm, descEn: e.target.value })}
                        className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-2 px-3.5 text-xs text-gray-800 focus:outline-hidden"
                      />
                    </div>

                    {/* Desc JA */}
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-500 uppercase">{t.descLabelJa}</label>
                      <textarea
                        required
                        rows={2}
                        value={editForm.descJa}
                        onChange={(e) => setEditForm({ ...editForm, descJa: e.target.value })}
                        className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-2 px-3.5 text-xs text-gray-800 focus:outline-hidden"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {/* Price */}
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-500 uppercase">{t.priceLabel}</label>
                        <input
                          type="number"
                          required
                          min={0}
                          value={editForm.price}
                          onChange={(e) => setEditForm({ ...editForm, price: Number(e.target.value) })}
                          className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-2 px-3.5 font-mono text-sm font-bold text-gray-800 focus:outline-hidden"
                        />
                      </div>

                      {/* Image Source */}
                      <div className="space-y-1">
                        <label className="text-xs font-bold text-gray-500 uppercase">
                          {t.imageUrlLabel}
                        </label>
                        <input
                          type="text"
                          required
                          value={editForm.imageUrl}
                          onChange={(e) => setEditForm({ ...editForm, imageUrl: e.target.value })}
                          className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-2 px-3.5 font-mono text-xs text-gray-600 focus:outline-hidden"
                        />
                        <span className="text-[9px] text-gray-400 block px-1 leading-tight">
                          Keep as <strong className="text-gray-600">default-{editingDish.id}</strong> to use our generated high-res food illustration, or paste any third-party image link.
                        </span>
                      </div>
                    </div>

                    {/* Controls */}
                    <div className="border-t border-gray-100 pt-4 flex gap-3 justify-end">
                      <button
                        type="button"
                        onClick={() => setEditingDish(null)}
                        className="bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 px-5 rounded-2xl text-xs font-bold cursor-pointer"
                      >
                        Cancel
                      </button>

                      <button
                        type="submit"
                        disabled={isSavingMenu}
                        className="bg-matsuri-red hover:bg-matsuri-red-dark text-white py-3 px-6 rounded-2xl text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      >
                        {isSavingMenu ? (
                          <div className="w-3.5 h-3.5 border-2 border-white/35 border-t-white rounded-full animate-spin" />
                        ) : (
                          <>
                            <Save className="w-3.5 h-3.5" />
                            <span>{t.saveChanges}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

          </div>
        )}

      </div>
    </div>
  );
}
