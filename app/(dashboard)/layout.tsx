"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Send, ChevronDown, ChevronUp, Minus } from "lucide-react";

const AVATAR_IMG =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuCAsUr8BzYzxUkFXcTVx7xJ_TZvVyxcC5kAKtEXwsAQliROr9vxTdilhUPsq1URD0opmff0WsodMQpj_QCIixwpySXnTlOcdpkSDlSHQ9DRZjE556Y4VJuKqJhIOWKtEzMd1BaUTtgdWrNCEAkEVkvN9oELGBkUvofOV0jGTD1wMqsRsFEVOlWO0tqCGqH1E4poYrtP0R82aYGEGsLhW52BJxtwIj1iwrbf2KUXrMd0ty7LinKZkscN7OycwYDI5veA6ucG_UuPyg";

type Brand = "FLEX" | "Gainer";

interface ChatMessage {
  role: "user" | "assistant";
  content: string;
}

const NAV_ITEMS = [
  { label: "素材工作台", icon: "dashboard", href: "/" },
  { label: "文案创作库", icon: "edit_note", href: "/copy-library" },
  { label: "资产云盘", icon: "cloud_queue", href: "/assets" },
  { label: "Meta 投流分析", icon: "analytics", href: "/meta-ads" },
];

const MOBILE_NAV = [
  { icon: "category", label: "Assets", href: "/" },
  { icon: "description", label: "Copy", href: "/copy-library" },
  { icon: "folder", label: "Cloud", href: "/assets" },
  { icon: "trending_up", label: "Ads", href: "/meta-ads" },
];

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [activeBrand, setActiveBrand] = useState<Brand>("FLEX");

  // MiniMax Chat
  const [chatOpen, setChatOpen] = useState(false);
  const [chatMinimized, setChatMinimized] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);

  const handleChatSend = async () => {
    if (!chatInput.trim() || chatLoading) return;
    const userMsg = chatInput.trim();
    setChatInput("");
    setChatMessages((prev) => [...prev, { role: "user", content: userMsg }]);
    setChatLoading(true);

    let storedKey: string | undefined;
    try {
      storedKey = localStorage.getItem("minimax_api_key") || undefined;
    } catch { /* noop */ }

    try {
      const res = await fetch("/api/minimax", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brand: activeBrand,
          platform: "IG",
          sloganText: "",
          subtitleText: "",
          competitorHeadline: "",
          competitorBody: "",
          userMessage: userMsg,
          _apiKey: storedKey,
        }),
      });
      const data = await res.json();
      const reply = data.caption || data.error || "No response received.";
      setChatMessages((prev) => [
        ...prev,
        { role: "assistant", content: reply },
      ]);
    } catch {
      setChatMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Connection error. Please try again." },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <div className="h-screen flex flex-col overflow-hidden">
      {/* ===== Top Nav Bar ===== */}
      <header className="fixed top-0 left-0 right-0 z-50 h-14 bg-[#131313]/80 backdrop-blur-xl flex justify-between items-center px-4 md:px-8 text-white font-['Inter'] tracking-tight text-sm border-b border-[#474747]/10">
        <div className="flex items-center gap-6 md:gap-12">
          <div className="text-lg md:text-xl font-bold tracking-tighter">
            Digital Atelier
          </div>
          <div className="hidden md:flex bg-surface-container-lowest p-1 rounded-full border border-outline-variant/10">
            {(["FLEX", "Gainer"] as Brand[]).map((brand) => (
              <button
                key={brand}
                onClick={() => setActiveBrand(brand)}
                className={`px-4 py-1.5 rounded-full text-xs transition-all active:scale-95 ${
                  activeBrand === brand
                    ? "bg-white text-black font-bold"
                    : "text-on-surface-variant hover:text-white"
                }`}
              >
                {brand === "FLEX" ? "FLEX Luxury" : "Gainer Fashion"}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-1 md:gap-2">
          <span className="material-symbols-outlined p-2 hover:bg-[#1f1f1f] rounded-full transition-all cursor-pointer active:scale-95 text-lg">
            notifications
          </span>
          <span className="material-symbols-outlined p-2 hover:bg-[#1f1f1f] rounded-full transition-all cursor-pointer active:scale-95 text-lg">
            settings
          </span>
          <div className="w-8 h-8 rounded-full bg-surface-container overflow-hidden border border-outline-variant/20 ml-1">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              alt="User Profile"
              className="w-full h-full object-cover"
              src={AVATAR_IMG}
            />
          </div>
        </div>
      </header>

      {/* ===== Side Nav Bar (Desktop) ===== */}
      <aside className="hidden md:flex flex-col pt-[4.5rem] pb-8 h-screen w-60 fixed left-0 top-0 z-40 bg-[#131313] border-r border-[#474747]/15 shadow-2xl shadow-black/50 font-['Inter'] text-sm tracking-wide">
        <div className="px-6 mb-8">
          <h1 className="text-base font-black text-white tracking-tighter">
            Workbench
          </h1>
          <p className="text-[10px] text-on-surface-variant uppercase tracking-[0.2em] opacity-60">
            Marketing OS
          </p>
        </div>
        <nav className="flex-1">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`mx-3 py-2.5 px-5 mb-1.5 flex items-center gap-3 transition-all cursor-pointer rounded-full text-[13px] ${
                  isActive
                    ? "bg-gradient-to-br from-white to-[#d4d4d4] text-black font-bold"
                    : "text-[#c6c6c6] hover:bg-[#1b1b1b] hover:text-white"
                }`}
              >
                <span className="material-symbols-outlined text-xl">
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="px-3 mt-auto">
          <Link
            href="/settings"
            className={`py-2.5 px-5 flex items-center gap-3 transition-all cursor-pointer rounded-full text-[13px] ${
              pathname === "/settings"
                ? "bg-gradient-to-br from-white to-[#d4d4d4] text-black font-bold"
                : "text-[#c6c6c6] hover:bg-[#1b1b1b] hover:text-white"
            }`}
          >
            <span className="material-symbols-outlined text-xl">settings</span>
            <span>设置</span>
          </Link>
        </div>
      </aside>

      {/* ===== Page Content ===== */}
      <main className="flex-1 md:ml-60 mt-14 h-[calc(100vh-3.5rem)] overflow-hidden">
        {children}
      </main>

      {/* ===== Floating MiniMax Chat (Collapsible) ===== */}
      <div className="fixed bottom-4 right-4 z-[60] hidden md:block">
        {!chatOpen ? (
          <button
            onClick={() => {
              setChatOpen(true);
              setChatMinimized(false);
            }}
            className="w-12 h-12 rounded-full bg-gradient-to-tr from-white to-[#d4d4d4] text-black flex items-center justify-center shadow-2xl hover:scale-105 transition-transform active:scale-95"
          >
            <span
              className="material-symbols-outlined text-xl"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              auto_awesome
            </span>
          </button>
        ) : (
          <div
            className={`glass-panel border border-outline-variant/20 rounded-2xl shadow-2xl overflow-hidden transition-all ${
              chatMinimized ? "w-72 h-12" : "w-80 max-h-[480px]"
            }`}
          >
            {/* Chat header */}
            <div
              onClick={() => chatMinimized && setChatMinimized(false)}
              className="flex items-center justify-between px-4 py-3 cursor-pointer"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-primary to-tertiary flex items-center justify-center text-black shrink-0">
                  <span
                    className="material-symbols-outlined text-base"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    auto_awesome
                  </span>
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] font-black tracking-widest uppercase text-white leading-none">
                    MiniMax Assistant
                  </p>
                  <p className="text-[9px] text-on-surface-variant leading-none mt-0.5">
                    {chatLoading
                      ? "Thinking..."
                      : `${activeBrand} · Online`}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setChatMinimized(!chatMinimized);
                  }}
                  className="p-1 hover:bg-white/10 rounded"
                >
                  {chatMinimized ? (
                    <ChevronUp className="w-3.5 h-3.5 text-on-surface-variant" />
                  ) : (
                    <Minus className="w-3.5 h-3.5 text-on-surface-variant" />
                  )}
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    setChatOpen(false);
                  }}
                  className="p-1 hover:bg-white/10 rounded"
                >
                  <ChevronDown className="w-3.5 h-3.5 text-on-surface-variant" />
                </button>
              </div>
            </div>

            {/* Chat body */}
            {!chatMinimized && (
              <>
                <div className="px-4 pb-3 max-h-[320px] overflow-y-auto no-scrollbar space-y-3">
                  {chatMessages.length === 0 && (
                    <div className="bg-black/40 rounded-lg p-3 text-[11px] text-on-surface-variant leading-relaxed">
                      告诉 MiniMax 助手你想怎么修改排版或文案（支持 MiniMax
                      引擎）...
                    </div>
                  )}
                  {chatMessages.map((msg, i) => (
                    <div
                      key={i}
                      className={`rounded-lg p-3 text-[11px] leading-relaxed ${
                        msg.role === "user"
                          ? "bg-surface-container-high text-white ml-6"
                          : "bg-black/40 text-on-surface-variant mr-6"
                      }`}
                    >
                      {msg.content}
                    </div>
                  ))}
                  {chatLoading && (
                    <div className="bg-black/40 rounded-lg p-3 text-[11px] text-on-surface-variant mr-6 animate-pulse">
                      Thinking...
                    </div>
                  )}
                </div>
                <div className="p-3 pt-0">
                  <div className="relative">
                    <input
                      className="w-full bg-surface-container-lowest border border-outline-variant/20 rounded-full py-2.5 pl-4 pr-10 text-[11px] outline-none focus:border-white/40 transition-colors text-white"
                      placeholder="告诉 MiniMax 你想修改什么..."
                      type="text"
                      value={chatInput}
                      onChange={(e) => setChatInput(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleChatSend()}
                    />
                    <button
                      onClick={handleChatSend}
                      disabled={chatLoading}
                      className="absolute right-3 top-1/2 -translate-y-1/2 disabled:opacity-40"
                    >
                      <Send className="w-4 h-4 text-on-surface-variant hover:text-white transition-colors" />
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        )}
      </div>

      {/* ===== Bottom Nav Bar (Mobile) ===== */}
      <nav className="fixed bottom-0 left-0 w-full flex justify-around items-center px-4 pb-6 pt-3 md:hidden bg-[#131313]/90 backdrop-blur-2xl border-t border-[#474747]/15 shadow-[0_-10px_40px_rgba(0,0,0,0.5)] z-50">
        {MOBILE_NAV.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center justify-center p-2 active:scale-90 transition-all cursor-pointer ${
                isActive
                  ? "bg-[#2a2a2a] text-white rounded-2xl px-4"
                  : "text-[#c6c6c6]"
              }`}
            >
              <span className="material-symbols-outlined text-xl">
                {item.icon}
              </span>
              <span className="font-['Inter'] text-[9px] uppercase tracking-[0.1em] mt-0.5">
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
