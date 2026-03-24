"use client";

import { useState, useEffect } from "react";
import { Check, Eye, EyeOff, ExternalLink } from "lucide-react";

const API_KEY_STORAGE = "minimax_api_key";

export default function SettingsPage() {
  const [apiKey, setApiKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [saved, setSaved] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{
    ok: boolean;
    msg: string;
  } | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem(API_KEY_STORAGE);
    if (stored) setApiKey(stored);
  }, []);

  const handleSave = () => {
    if (apiKey.trim()) {
      localStorage.setItem(API_KEY_STORAGE, apiKey.trim());
    } else {
      localStorage.removeItem(API_KEY_STORAGE);
    }
    setSaved(true);
    setTestResult(null);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    try {
      const res = await fetch("/api/minimax", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brand: "FLEX",
          platform: "IG",
          sloganText: "Test",
          subtitleText: "",
          competitorHeadline: "",
          competitorBody: "",
          userMessage: "Say hello in one sentence.",
          _apiKey: apiKey.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (data.demo) {
        setTestResult({
          ok: false,
          msg: "Demo 模式 — 未检测到有效 API Key。请填入你的 MiniMax API Key 后保存。",
        });
      } else if (data.error) {
        setTestResult({ ok: false, msg: `API 错误: ${data.error}` });
      } else {
        setTestResult({ ok: true, msg: "连接成功！MiniMax API 正常工作。" });
      }
    } catch {
      setTestResult({ ok: false, msg: "网络错误，无法连接 API。" });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="h-full overflow-y-auto no-scrollbar">
      <div className="max-w-2xl mx-auto p-6 lg:p-10 space-y-10">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight mb-1">
            设置
          </h1>
          <p className="text-sm text-on-surface-variant">
            管理 API 密钥、品牌配置和应用偏好。
          </p>
        </div>

        {/* MiniMax API Key */}
        <section className="space-y-4">
          <div className="flex items-center gap-3">
            <span
              className="material-symbols-outlined text-xl text-white"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              key
            </span>
            <div>
              <h2 className="text-sm font-bold text-white">
                MiniMax API Key
              </h2>
              <p className="text-[11px] text-on-surface-variant">
                用于 AI 文案生成和多模态分析引擎
              </p>
            </div>
          </div>

          <div className="bg-surface-container-lowest border border-outline-variant/15 rounded-xl p-5 space-y-4">
            <div>
              <label className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant/60 block mb-2">
                API Key
              </label>
              <div className="relative">
                <input
                  type={showKey ? "text" : "password"}
                  value={apiKey}
                  onChange={(e) => {
                    setApiKey(e.target.value);
                    setSaved(false);
                    setTestResult(null);
                  }}
                  placeholder="eyJhbGciOiJSUzI1NiIs..."
                  className="w-full bg-surface-container-low border border-outline-variant/20 rounded-lg px-4 py-3 pr-12 text-sm text-on-surface font-mono outline-none focus:border-white/40 focus:ring-1 focus:ring-white/20 transition-all"
                />
                <button
                  onClick={() => setShowKey(!showKey)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant hover:text-white transition-colors"
                >
                  {showKey ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={handleSave}
                className={`px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-widest transition-all active:scale-95 flex items-center gap-2 ${
                  saved
                    ? "bg-green-500 text-white"
                    : "bg-white text-black hover:bg-white/90"
                }`}
              >
                {saved ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    已保存
                  </>
                ) : (
                  "保存 Key"
                )}
              </button>
              <button
                onClick={handleTest}
                disabled={testing}
                className="px-5 py-2.5 rounded-full border border-outline-variant/30 text-xs font-bold uppercase tracking-widest hover:bg-white hover:text-black transition-all active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {testing ? "测试中..." : "测试连接"}
              </button>
            </div>

            {testResult && (
              <div
                className={`rounded-lg px-4 py-3 text-xs ${
                  testResult.ok
                    ? "bg-green-500/10 border border-green-500/30 text-green-400"
                    : "bg-red-500/10 border border-red-500/30 text-red-400"
                }`}
              >
                {testResult.ok ? "✅" : "⚠️"} {testResult.msg}
              </div>
            )}

            <a
              href="https://platform.minimaxi.com/user-center/basic-information/interface-key"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-[11px] text-on-surface-variant hover:text-white transition-colors"
            >
              <ExternalLink className="w-3 h-3" />
              前往 MiniMax 平台获取 API Key
            </a>
          </div>
        </section>

        {/* API Endpoint */}
        <section className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-xl text-on-surface-variant">
              api
            </span>
            <div>
              <h2 className="text-sm font-bold text-white">API 端点</h2>
              <p className="text-[11px] text-on-surface-variant">
                MiniMax 聊天补全接口地址
              </p>
            </div>
          </div>
          <div className="bg-surface-container-lowest border border-outline-variant/15 rounded-xl p-5">
            <code className="text-xs text-on-surface-variant font-mono break-all">
              https://api.minimax.chat/v1/text/chatcompletion_v2
            </code>
            <p className="text-[10px] text-on-surface-variant/40 mt-2">
              默认端点，通过 .env.local 中的 MINIMAX_API_URL 可覆盖。
            </p>
          </div>
        </section>

        {/* Brand Config Placeholder */}
        <section className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-xl text-on-surface-variant">
              palette
            </span>
            <div>
              <h2 className="text-sm font-bold text-white">品牌配置</h2>
              <p className="text-[11px] text-on-surface-variant">
                FLEX Luxury / Gainer Fashion 品牌参数
              </p>
            </div>
          </div>
          <div className="border border-dashed border-outline-variant/20 rounded-xl p-5">
            <p className="text-[10px] text-on-surface-variant/40 leading-relaxed">
              品牌 DNA、色板、字体、调性偏好的可视化配置面板。即将上线。
            </p>
            <span className="inline-block mt-3 px-3 py-1 rounded-full border border-outline-variant/15 text-[9px] font-bold uppercase tracking-widest text-on-surface-variant/40">
              Coming Soon
            </span>
          </div>
        </section>

        {/* Team / Supabase Placeholder */}
        <section className="space-y-4">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-xl text-on-surface-variant">
              group
            </span>
            <div>
              <h2 className="text-sm font-bold text-white">团队与权限</h2>
              <p className="text-[11px] text-on-surface-variant">
                Supabase 团队协作、成员管理、素材共享
              </p>
            </div>
          </div>
          <div className="border border-dashed border-outline-variant/20 rounded-xl p-5">
            <p className="text-[10px] text-on-surface-variant/40 leading-relaxed">
              Supabase Auth 登录、团队成员邀请、素材云盘共享、版本控制。即将上线。
            </p>
            <span className="inline-block mt-3 px-3 py-1 rounded-full border border-outline-variant/15 text-[9px] font-bold uppercase tracking-widest text-on-surface-variant/40">
              Coming Soon
            </span>
          </div>
        </section>
      </div>
    </div>
  );
}
