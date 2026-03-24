export default function CopyLibraryPage() {
  return (
    <div className="h-full flex items-center justify-center bg-background">
      <div className="text-center space-y-4">
        <span className="material-symbols-outlined text-6xl text-on-surface-variant/30">
          edit_note
        </span>
        <h1 className="text-2xl font-black text-white tracking-tight">
          文案创作库
        </h1>
        <p className="text-sm text-on-surface-variant max-w-md">
          AI 驱动的多语言文案工作区。支持批量生成、A/B 测试变体、品牌语调一致性校验。
        </p>
        <div className="pt-4">
          <span className="inline-block px-4 py-2 rounded-full border border-outline-variant/20 text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">
            Coming Soon
          </span>
        </div>
      </div>
    </div>
  );
}
