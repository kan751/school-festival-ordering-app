import { useState, useEffect } from "react";
import { Dish, Order } from "./types";
import { LanguageType, translations } from "./translations";
import CustomerView from "./components/CustomerView";
import QueueProgress from "./components/QueueProgress";
import AdminPanel from "./components/AdminPanel";
import { Globe, Languages, LogIn, Monitor, ShoppingBag, Store } from "lucide-react";

export default function App() {
  // ----------------------
  // REACT STATE & SYNC ENGINE
  // ----------------------
  const [language, setLanguage] = useState<LanguageType>(() => {
    const saved = localStorage.getItem("matsuri_lang");
    if (saved === "en" || saved === "ja") return saved;
    // Autodetect browser locale preferred
    return navigator.language.startsWith("ja") ? "ja" : "en";
  });

  const [activeTab, setActiveTab] = useState<"customer" | "queue" | "admin">("customer");
  const [dishes, setDishes] = useState<Dish[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [dataLoaded, setDataLoaded] = useState(false);
  const [errorLoading, setErrorLoading] = useState(false);

  // Sync translation dictionary
  const t = translations[language];

  // Language changer handler
  const handleLanguageChange = (lang: LanguageType) => {
    setLanguage(lang);
    localStorage.setItem("matsuri_lang", lang);
  };

  // 1. Fetch menu dishes
  const loadMenu = async () => {
    try {
      const res = await fetch("/api/menu");
      const data = await res.json();
      setDishes(data);
      setErrorLoading(false);
    } catch (e) {
      console.error("Failed to fetch menu list from database:", e);
      setErrorLoading(true);
    }
  };

  // 2. Fetch cooking & calling queue orders
  const loadOrders = async () => {
    try {
      const res = await fetch("/api/orders");
      const data = await res.json();
      setOrders(data);
    } catch (e) {
      console.error("Failed to sync orders data:", e);
    }
  };

  // Single trigger initializer
  const initApp = async () => {
    await loadMenu();
    await loadOrders();
    setDataLoaded(true);
  };

  useEffect(() => {
    initApp();

    // Set up continuous 3-second poll interval to simulate instant WebSockets
    // (Ensures order placements, payments, and calling screen transitions are instant across tabs!)
    const interval = setInterval(() => {
      loadOrders();
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen flex flex-col justify-between bg-matsuri-paper" id="app-viewport">
      
      {/* 1. TOPMOST FESTIVAL HEADBANNER & NOREN STYLING */}
      <header className="relative w-full select-none" id="matsuri-noren-header">
        {/* Soft, natural boundary indicator line instead of loud red roof */}
        <div className="bg-matsuri-gold h-2 flex items-center justify-around overflow-hidden relative border-b border-[#ede9e1]">
          <div className="absolute inset-0 bg-linear-to-r from-matsuri-red-dark via-matsuri-gold to-matsuri-red-dark opacity-10" />
        </div>

        {/* Custom Natural Canopy/Header Container */}
        <div className="bg-white border-b border-[#ede9e1] text-matsuri-navy px-6 py-8 shadow-xs relative overflow-hidden">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-6 relative z-10">
            {/* Logo, Banner & Title headings */}
            <div className="text-center sm:text-left space-y-1">
              <div className="flex items-center justify-center sm:justify-start gap-3">
                <span className="text-4xl">🏮</span>
                <div>
                  <h1 className="font-serif font-bold text-3xl sm:text-4xl tracking-tight text-matsuri-red-dark">
                    {t.appTitle}
                  </h1>
                  <p className="text-xs sm:text-sm font-sans text-gray-550 italic font-medium">
                    {t.appSubtitle} (Kiosk #01)
                  </p>
                </div>
              </div>
            </div>

            {/* Language & Security controls section */}
            <div className="flex flex-wrap items-center justify-center gap-3">
              {/* Language Selector layout */}
              <div className="bg-matsuri-paper rounded-full p-1.5 flex items-center border border-gray-200 shadow-xs">
                <div className="text-gray-500 p-1 mr-1">
                  <Languages className="w-4 h-4 text-matsuri-gold" />
                </div>
                <button
                  onClick={() => handleLanguageChange("en")}
                  className={`px-3 py-1 text-xs font-black rounded-full transition-all cursor-pointer ${
                    language === "en"
                      ? "bg-matsuri-gold text-white shadow-xs"
                      : "text-gray-500 hover:text-gray-900"
                  }`}
                >
                  EN
                </button>
                <span className="mx-1 text-gray-300">|</span>
                <button
                  onClick={() => handleLanguageChange("ja")}
                  className={`px-3 py-1 text-xs font-black rounded-full transition-all cursor-pointer ${
                    language === "ja"
                      ? "bg-matsuri-gold text-white shadow-xs"
                      : "text-gray-500 hover:text-gray-900"
                  }`}
                >
                  JP
                </button>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* 2. TAB VIEW MODE SELECTORS BAR */}
      <nav className="max-w-xl mx-auto w-full px-4 -mt-1 relative z-20" id="view-mode-selector-tabs">
        <div className="bg-white border border-[#ede9e1] p-1.5 rounded-[24px] shadow-sm grid grid-cols-3 gap-1">
          {/* 🏮 View Option 1: Customer Food ordering tab */}
          <button
            onClick={() => setActiveTab("customer")}
            className={`py-3 rounded-[18px] flex flex-col sm:flex-row items-center justify-center gap-1.5 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              activeTab === "customer"
                ? "bg-matsuri-red-dark text-white shadow-sm"
                : "text-gray-500 hover:text-gray-900 hover:bg-matsuri-paper"
            }`}
          >
            <Store className="w-4 h-4" />
            <span>{t.customerView}</span>
          </button>

          {/* 📊 View Option 2: Big calling Queue display */}
          <button
            onClick={() => setActiveTab("queue")}
            className={`py-3 rounded-[18px] flex flex-col sm:flex-row items-center justify-center gap-1.5 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              activeTab === "queue"
                ? "bg-matsuri-red-dark text-white shadow-sm"
                : "text-gray-500 hover:text-gray-900 hover:bg-matsuri-paper"
            }`}
          >
            <Monitor className="w-4 h-4" />
            <span>{language === "ja" ? "呼出状況 Board" : "Live Queue Board"}</span>
          </button>

          {/* 🔑 View Option 3: Staff operator command center */}
          <button
            onClick={() => setActiveTab("admin")}
            className={`py-3 rounded-[18px] flex flex-col sm:flex-row items-center justify-center gap-1.5 text-xs sm:text-sm font-bold transition-all cursor-pointer ${
              activeTab === "admin"
                ? "bg-matsuri-red-dark text-white shadow-sm"
                : "text-gray-500 hover:text-gray-900 hover:bg-matsuri-paper"
            }`}
          >
            <LogIn className="w-4 h-4" />
            <span>{language === "ja" ? "模擬店 管理" : "Operator Admin"}</span>
          </button>
        </div>
      </nav>

      {/* 3. CORE CONTENT PANEL CONTAINER */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 py-8 md:py-10" id="main-festival-canvas">
        {!dataLoaded ? (
          <div className="flex flex-col items-center justify-center h-64 space-y-4">
            <div className="w-10 h-10 border-4 border-matsuri-red/20 border-t-matsuri-red rounded-full animate-spin" />
            <p className="text-xs text-gray-400 font-mono">🏮 {language === "ja" ? "模擬店データ読み込み中..." : "Initializing matsuri registry..."}</p>
          </div>
        ) : errorLoading ? (
          <div className="max-w-md mx-auto bg-red-50 border border-red-200 rounded-2xl p-6 text-center space-y-3">
            <span className="text-3xl">⚠️</span>
            <h4 className="font-bold text-red-900 text-sm">{language === "ja" ? "通信に失敗しました" : "Server Connection Interrupted"}</h4>
            <p className="text-xs text-red-650 leading-relaxed font-sans">
              {language === "ja" 
                ? "データベースまたはExpressサーバーを取得できません。開発サーバーが稼働しているかご確認ください。"
                : "Failed to fetch menu registers. Ensure that the Node container dev server is running properly."}
            </p>
            <button
              onClick={initApp}
              className="bg-matsuri-red text-white font-bold text-xs py-2 px-4 rounded-xl hover:bg-matsuri-red-dark transition-colors cursor-pointer"
            >
              {language === "ja" ? "再接続を試みる" : "Retry Connection"}
            </button>
          </div>
        ) : (
          <div className="space-y-10" id="active-piston-viewport">
            {/* Standalone Display Tab Views */}
            {activeTab === "customer" && (
              <>
                {/* Embedded dynamic queue tracking header helper inside the Customer screen so they don't have to navigate */}
                <div className="bg-linear-to-r from-amber-500/5 via-matsuri-gold/5 to-amber-500/5 rounded-2xl border border-matsuri-gold/15 p-4 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <span className="text-xl animate-bounce">📢</span>
                    <div>
                      <span className="font-extrabold text-xs text-amber-900 uppercase tracking-wide block">
                        {language === "ja" ? "お呼び出し中" : "Active Pickups"}
                      </span>
                      <p className="text-[10px] text-amber-700/80 font-sans">
                        {language === "ja" ? "出来上がりました！お受け取り口へお越しください" : "Your fresh food is ready for cooking collection"}
                      </p>
                    </div>
                  </div>
                  {/* Ready order numbers */}
                  <div className="flex flex-wrap gap-1.5 justify-end">
                    {orders.filter(o => o.status === "ready").length === 0 ? (
                      <span className="text-xs bg-white text-gray-400 font-sans italic px-3 py-1 rounded-lg border border-gray-150">
                        {language === "ja" ? "現在お渡し対象なし" : "None active"}
                      </span>
                    ) : (
                      orders
                        .filter(o => o.status === "ready")
                        .slice(0, 5)
                        .map(order => (
                          <span 
                            key={order.id} 
                            className="bg-emerald-500 text-white font-mono font-black text-sm px-2.5 py-1 rounded-lg shadow-xs animate-pulse"
                          >
                            #{order.orderNumber}
                          </span>
                        ))
                    )}
                  </div>
                </div>

                <CustomerView 
                  dishes={dishes} 
                  language={language} 
                  orders={orders}
                  onOrderPlaced={() => {
                    loadOrders(); // Direct refresh queue statuses
                  }} 
                />
              </>
            )}

            {activeTab === "queue" && (
              <QueueProgress orders={orders} language={language} />
            )}

            {activeTab === "admin" && (
              <AdminPanel 
                dishes={dishes} 
                orders={orders} 
                language={language} 
                onRefreshData={loadOrders}
                onUpdateMenu={() => {
                  loadMenu(); // Pull freshly customized details
                  loadOrders();
                }} 
              />
            )}
          </div>
        )}
      </main>

      {/* 4. FOOTER CREDITS */}
      <footer className="bg-matsuri-navy text-slate-400 py-6 px-4 text-center border-t border-slate-800" id="festival-foot-bar">
        <div className="max-w-7xl mx-auto space-y-1">
          <p className="text-xs font-sans tracking-wide">
            © {new Date().getFullYear()} Hikarigaoka High School Cultural Festival (光が丘高校 文化祭模擬店) • Class 3-A Food Hub
          </p>
          <p className="text-[10px] text-slate-500 font-mono">
            Full-Stack React + Express Backend System (100% Client-Admin Synced)
          </p>
        </div>
      </footer>

    </div>
  );
}
