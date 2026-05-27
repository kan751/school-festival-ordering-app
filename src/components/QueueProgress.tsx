import { Order } from "../types";
import { LanguageType, translations } from "../translations";
import { Flame, CheckCircle, Volume2 } from "lucide-react";
import { useEffect, useState } from "react";

interface QueueProgressProps {
  orders: Order[];
  language: LanguageType;
}

export default function QueueProgress({ orders, language }: QueueProgressProps) {
  const t = translations[language];

  // Group active orders by status
  const preparingOrders = orders.filter((o) => o.status === "preparing");
  const readyOrders = orders.filter((o) => o.status === "ready");

  const [lastReadyCount, setLastReadyCount] = useState(readyOrders.length);

  // Play a soft bell sound when a new order becomes ready (user experience highlight!)
  useEffect(() => {
    if (readyOrders.length > lastReadyCount) {
      try {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        // Play an elegant Japanese school festival chime (Ding-Dong)
        const playTone = (freq: number, start: number, duration: number) => {
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, start);
          gain.gain.setValueAtTime(0.1, start);
          gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(start);
          osc.stop(start + duration);
        };
        const now = audioCtx.currentTime;
        playTone(523.25, now, 0.4); // C5
        playTone(659.25, now + 0.15, 0.6); // E5
      } catch (e) {
        console.log("Audio play blocked or unsupported:", e);
      }
    }
    setLastReadyCount(readyOrders.length);
  }, [readyOrders.length, lastReadyCount]);

  return (
    <div className="bg-white rounded-3xl border-4 border-matsuri-navy/10 overflow-hidden shadow-xl" id="queue-progress-container">
      {/* Header Bar */}
      <div className="bg-matsuri-navy text-white px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-4 h-4 bg-red-500 rounded-full animate-ping" />
          <h2 className="font-extrabold text-xl tracking-tight sm:text-2xl font-sans">
            {t.queueStatusTitle}
          </h2>
        </div>
        <span className="font-mono text-sm uppercase px-3 py-1 bg-white/10 rounded-full tracking-wider text-matsuri-gold hidden sm:inline-block">
          {t.queueHeader}
        </span>
      </div>

      {/* Main Board */}
      <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-matsuri-navy/10 min-h-[280px]">
        
        {/* Preparing (Cooking) Panel */}
        <div className="p-6 bg-amber-50/20" id="queue-preparing-section">
          <div className="flex items-center gap-2 mb-4">
            <div className="p-2 bg-amber-100 text-amber-600 rounded-xl">
              <Flame className="w-5 h-5 animate-bounce" />
            </div>
            <h3 className="font-bold text-lg text-amber-900">{t.nowPreparing}</h3>
            <span className="bg-amber-200/50 text-amber-800 font-mono font-bold text-xs px-2.5 py-0.5 rounded-full ml-auto">
              {preparingOrders.length}
            </span>
          </div>

          {preparingOrders.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-gray-400">
              <Flame className="w-8 h-8 text-gray-300 mb-2 stroke-1" />
              <p className="text-sm font-sans italic">{t.noCookingOrders}</p>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
              {preparingOrders.map((order) => (
                <div
                  key={order.id}
                  className="bg-amber-100 border border-amber-300 rounded-2xl p-3 flex flex-col items-center justify-center shadow-sm relative overflow-hidden group"
                  id={`queue-item-prep-${order.orderNumber}`}
                >
                  <div className="absolute top-0 right-0 w-2.5 h-2.5 bg-amber-500 rounded-bl-lg" />
                  <span className="text-xs uppercase font-mono tracking-wider text-amber-700 font-bold">
                    #{t.orderNumberShort}
                  </span>
                  <span className="text-2xl font-black font-mono text-amber-900 tracking-tighter">
                    {order.orderNumber}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Ready for Pickup Panel */}
        <div className="p-6 bg-emerald-50/20" id="queue-ready-section">
          <div className="flex items-center gap-2 mb-4">
            <div className="p-2 bg-emerald-100 text-emerald-600 rounded-xl animate-pulse-slow">
              <CheckCircle className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-lg text-emerald-950">{t.nowReady}</h3>
            <span className="bg-emerald-200 text-emerald-800 font-mono font-bold text-xs px-2.5 py-0.5 rounded-full ml-auto">
              {readyOrders.length}
            </span>
          </div>

          {readyOrders.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-gray-400">
              <CheckCircle className="w-8 h-8 text-gray-300 mb-2 stroke-1" />
              <p className="text-sm font-sans italic">{t.noOrdersAwaiting}</p>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
              {readyOrders.map((order) => (
                <div
                  key={order.id}
                  className="bg-emerald-500 border-2 border-emerald-600 text-white rounded-2xl p-3 flex flex-col items-center justify-center shadow-md animate-pulse relative overflow-hidden"
                  id={`queue-item-ready-${order.orderNumber}`}
                >
                  <div className="absolute -top-1 -right-1 bg-white text-emerald-600 rounded-full p-0.5 shadow-sm">
                    <Volume2 className="w-3.5 h-3.5" />
                  </div>
                  <span className="text-[10px] uppercase font-mono tracking-wider text-emerald-100 font-bold">
                    #{t.orderNumberShort}
                  </span>
                  <span className="text-2xl font-black font-mono tracking-tighter text-white">
                    {order.orderNumber}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

      {/* Footer Broadcaster Banner */}
      {readyOrders.length > 0 && (
        <div className="bg-matsuri-gold-light border-t border-matsuri-gold/30 px-6 py-3 flex items-center justify-center gap-2 text-center text-amber-900 font-medium text-sm">
          <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping mr-1" />
          <span>🚀 {t.pleaseCollect}</span>
        </div>
      )}
    </div>
  );
}
