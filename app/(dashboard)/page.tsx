"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import {
  Download,
  Upload,
  Plus,
  Copy,
  Check,
  X,
  Search,
  ImageIcon,
  Pencil,
  SlidersHorizontal,
  LayoutTemplate,
  ChevronDown,
  Bold,
  Italic,
  Underline,
  Hand,
  Type,
} from "lucide-react";

type Platform = "IG" | "FB" | "TikTok";
type MobilePanel = "canvas" | "inputs" | "ai";

interface MaterialFile {
  id: string;
  file: File;
  dataUrl: string;
  name: string;
}
interface StyleRef {
  id: string;
  file: File;
  dataUrl: string;
}

const PLATFORM_RATIOS: Record<Platform, string> = {
  IG: "4:5",
  FB: "16:9",
  TikTok: "9:16",
};

const FILTER_PRESETS = [
  { name: "Original", key: "none", emoji: "◯" },
  { name: "Rimadesio", key: "rimadesio", emoji: "❄️" },
  { name: "Poliform", key: "poliform", emoji: "🌅" },
  { name: "Boffi", key: "boffi", emoji: "🌑" },
  { name: "Valcucine", key: "valcucine", emoji: "🌿" },
] as const;

const CANVAS_FONTS = [
  { value: "Inter", label: "Inter (Modern)" },
  { value: "Playfair Display", label: "Playfair (Luxury)" },
  { value: "Montserrat", label: "Montserrat (Clean)" },
  { value: "Helvetica, Arial, sans-serif", label: "Helvetica (Classic)" },
];

const DEFAULT_SOFA_IMG =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuDDuKQB2_v1seaQL0v5LYkMJs0kA6btPgSqPXB67_GfafDT3N8sOaynqBlNN3YxOuu82Y7F-yIyEt8Iqaiu6FukNr2cMRO-_wJkN9EegZ6G1ntJdyjCuXyKKmIbNqgum3K-Tk0Xgk-vRaUS3JKMgcyu7bgUnD614S90jEzI4ZpJFj0Iblk65kvb7sG9ZgnR8eihLky2e7hn4FvU5bEvxKoy9a0d2VcDaDhZK6cVJw-FN075N-sOpNXAvCFEU1TD-Huqzww5twKwMw";

const STYLE_REF_IMG =
  "https://lh3.googleusercontent.com/aida-public/AB6AXuB5pZ2f12zEzmFsXqwPo2kInBfbIsWzhrktvKyCbLqD-BuUQR8rYtuzJFKQfB-_wnXTyXar20is32W4rDHWZucU4BnNjRP9usVz_zWTr2cqj-AH_wSFaXvp7JKY9GupdEV9jk55yYK5GbLaZOcNetNQyF9V61KrsDMDuxFKEBMpnn6eWZWphkKn8BPAbtSg3MsAiheQ9AMpu92Duuu0UwBwplgIwfReMIxBQfzSxpKCaVzzY9Gfsl3UAQtuOizzYrWAglJcgmvKJQ";

let _idCounter = 0;
function uid() {
  return `f-${Date.now()}-${++_idCounter}`;
}
function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// ═══════════════════════════════════════════════════
export default function WorkbenchPage() {
  // ── Platform & Layout ──
  const [activePlatform, setActivePlatform] = useState<Platform>("IG");
  const [padding, setPadding] = useState(0);
  const [activeFilter, setActiveFilter] = useState(0);
  const [mobilePanel, setMobilePanel] = useState<MobilePanel>("canvas");

  // ── Input Sources ──
  const [materials, setMaterials] = useState<MaterialFile[]>([]);
  const [activeMaterialIdx, setActiveMaterialIdx] = useState(-1);
  const materialInputRef = useRef<HTMLInputElement>(null);
  const [styleRefs, setStyleRefs] = useState<StyleRef[]>([]);
  const styleRefInputRef = useRef<HTMLInputElement>(null);
  const [competitorHeadline, setCompetitorHeadline] = useState("");
  const [competitorBody, setCompetitorBody] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // ── AI Output (editable) ──
  const [generatedCaption, setGeneratedCaption] = useState(
    "Elevate your sanctuary with the Sculpted Elegance series. Where form meets philosophy. Expertly crafted for the bold collector."
  );
  const [tags, setTags] = useState([
    "#LuxuryLiving",
    "#CustomFurniture",
    "#InteriorArt",
    "#Minimalist",
  ]);
  const [editingTagIdx, setEditingTagIdx] = useState(-1);
  const [tagEditValue, setTagEditValue] = useState("");
  const [newTagValue, setNewTagValue] = useState("");
  const [showAddTag, setShowAddTag] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [copied, setCopied] = useState(false);
  const [sloganText, setSloganText] = useState("The Sculpted\nElegance");
  const [subtitleText, setSubtitleText] = useState(
    "Redefining modern living through artisanal precision and digital intelligence."
  );

  // ── Free Transform & Canvas Background ──
  const [freeTransform, setFreeTransform] = useState(false);
  const [canvasBgColor, setCanvasBgColor] = useState<"black" | "white">(
    "black"
  );

  // ── Floating Text Toolbar ──
  const [showTextToolbar, setShowTextToolbar] = useState(false);
  const [textToolbarProps, setTextToolbarProps] = useState({
    fontFamily: "Inter",
    fontWeight: "100",
    fontStyle: "normal",
    underline: false,
  });

  // ── Fabric.js Canvas Refs ──
  const canvasContainerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const fabricRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const fabricCanvasRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const bgObjectRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const logoRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const sloganRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const subtitleRef = useRef<any>(null);
  const bgNaturalSize = useRef({ w: 1, h: 1 });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const selectedTextRef = useRef<any>(null);
  const freeTransformRef = useRef(false);
  const canvasBgColorRef = useRef<"black" | "white">("black");

  // ─────────────────────────────────────────
  // Canvas: Load background with padding + filter
  // ─────────────────────────────────────────
  const applyPaddingAndFilter = useCallback(
    async (paddingVal: number, filterIdx: number) => {
      const canvas = fabricCanvasRef.current;
      const bg = bgObjectRef.current;
      if (!canvas || !bg) return;

      const fabric = fabricRef.current;
      if (!fabric) return;

      const cw = canvas.getWidth();
      const ch = canvas.getHeight();
      const imgW = bgNaturalSize.current.w;
      const imgH = bgNaturalSize.current.h;
      const baseCover = Math.max(cw / imgW, ch / imgH);
      const paddingFactor = 1 - (paddingVal / 100) * 0.5;
      const finalScale = baseCover * paddingFactor;

      bg.set({
        scaleX: finalScale,
        scaleY: finalScale,
        left: (cw - imgW * finalScale) / 2,
        top: (ch - imgH * finalScale) / 2,
        originX: "left",
        originY: "top",
      });

      const preset = FILTER_PRESETS[filterIdx];
      bg.filters = [];
      if (preset.key === "rimadesio") {
        // Cold minimalism: desaturated, higher contrast, cool blue tint
        bg.filters = [
          new fabric.filters.Saturation({ saturation: -0.2 }),
          new fabric.filters.Contrast({ contrast: 0.1 }),
          new fabric.filters.ColorMatrix({
            matrix: [
              0.97, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1.06, 0, 0.02, 0, 0, 0,
              1, 0,
            ],
          }),
        ];
      } else if (preset.key === "poliform") {
        // Warm luxury: gentle brightness, warm color shift, shadow contrast
        bg.filters = [
          new fabric.filters.Brightness({ brightness: 0.05 }),
          new fabric.filters.Contrast({ contrast: 0.08 }),
          new fabric.filters.ColorMatrix({
            matrix: [
              1.04, 0.02, 0, 0, 0.02, 0, 1.01, 0, 0, 0.01, 0, 0, 0.94, 0,
              -0.01, 0, 0, 0, 1, 0,
            ],
          }),
        ];
      } else if (preset.key === "boffi") {
        // Dark industrial: lower brightness, hard contrast, heavily desaturated
        bg.filters = [
          new fabric.filters.Brightness({ brightness: -0.1 }),
          new fabric.filters.Contrast({ contrast: 0.15 }),
          new fabric.filters.Saturation({ saturation: -0.25 }),
        ];
      } else if (preset.key === "valcucine") {
        // Natural light: brighter, vivid materials, soft contrast
        bg.filters = [
          new fabric.filters.Brightness({ brightness: 0.1 }),
          new fabric.filters.Saturation({ saturation: 0.1 }),
          new fabric.filters.Contrast({ contrast: -0.05 }),
        ];
      }
      bg.applyFilters();
      canvas.renderAll();
    },
    []
  );

  const loadCanvasBackground = useCallback(
    async (imageUrl: string) => {
      const canvas = fabricCanvasRef.current;
      const fabric = fabricRef.current;
      if (!canvas || !fabric) return;

      if (bgObjectRef.current) {
        canvas.remove(bgObjectRef.current);
        bgObjectRef.current = null;
      }

      try {
        const bgImg = await fabric.FabricImage.fromURL(imageUrl, {
          crossOrigin: "anonymous",
        });
        bgNaturalSize.current = { w: bgImg.width!, h: bgImg.height! };
        bgImg.set({
          selectable: freeTransformRef.current,
          evented: freeTransformRef.current,
          hasControls: freeTransformRef.current,
          hasBorders: freeTransformRef.current,
          opacity: 0.9,
        });
        canvas.add(bgImg);
        canvas.sendObjectToBack(bgImg);
        bgObjectRef.current = bgImg;
        await applyPaddingAndFilter(padding, activeFilter);
      } catch (e) {
        console.warn("Background image load failed:", e);
      }
    },
    [padding, activeFilter, applyPaddingAndFilter]
  );

  // ─────────────────────────────────────────
  // Canvas: Init
  // ─────────────────────────────────────────
  const initCanvas = useCallback(async () => {
    if (!canvasRef.current || fabricCanvasRef.current) return;
    const container = canvasContainerRef.current;
    if (!container) return;

    const fabric =
      (await import("fabric")).default || (await import("fabric"));
    fabricRef.current = fabric;

    const width = container.clientWidth;
    const height = container.clientHeight;
    if (width === 0 || height === 0) return;

    const canvas = new fabric.Canvas(canvasRef.current, {
      width,
      height,
      backgroundColor:
        canvasBgColorRef.current === "black" ? "#0e0e0e" : "#f5f5f5",
      selection: true,
    });
    fabricCanvasRef.current = canvas;

    const isDarkBg = canvasBgColorRef.current === "black";
    const textFill = isDarkBg ? "#ffffff" : "#1a1a1a";
    const subtitleFill = isDarkBg
      ? "rgba(255,255,255,0.8)"
      : "rgba(0,0,0,0.7)";

    await loadCanvasBackground(DEFAULT_SOFA_IMG);

    // Logo watermark
    const logoText = new fabric.IText("ATELIER.", {
      fontSize: 22,
      fontFamily: "Inter",
      fontWeight: "900",
      fill: textFill,
    });
    const logoGroup = new fabric.Group([logoText], {
      left: 40,
      top: 40,
      selectable: true,
      hasControls: true,
      hasBorders: true,
    });
    canvas.add(logoGroup);
    logoRef.current = logoGroup;

    // Slogan
    const slogan = new fabric.IText("The Sculpted\nElegance", {
      left: 40,
      top: height - 200,
      fontSize: 42,
      fontFamily: "Inter",
      fontWeight: "100",
      fill: textFill,
      lineHeight: 1.0,
      selectable: true,
      editable: true,
      hasControls: true,
    });
    canvas.add(slogan);
    sloganRef.current = slogan;
    slogan.on("changed", () => setSloganText(slogan.text || ""));

    // Subtitle
    const subtitle = new fabric.IText(
      "Redefining modern living through\nartisanal precision and digital intelligence.",
      {
        left: 40,
        top: height - 110,
        fontSize: 13,
        fontFamily: "Inter",
        fontWeight: "300",
        fill: subtitleFill,
        lineHeight: 1.5,
        selectable: true,
        editable: true,
        hasControls: true,
        width: 260,
      }
    );
    canvas.add(subtitle);
    subtitleRef.current = subtitle;
    subtitle.on("changed", () => setSubtitleText(subtitle.text || ""));

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const updateToolbarFromObj = (obj: any) => {
      if (
        obj &&
        (obj.type === "i-text" || obj.type === "textbox" || obj.type === "text")
      ) {
        selectedTextRef.current = obj;
        setShowTextToolbar(true);
        setTextToolbarProps({
          fontFamily: obj.fontFamily || "Inter",
          fontWeight: String(obj.fontWeight || "400"),
          fontStyle: obj.fontStyle || "normal",
          underline: !!obj.underline,
        });
      } else {
        selectedTextRef.current = null;
        setShowTextToolbar(false);
      }
    };
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    canvas.on("selection:created", (e: any) =>
      updateToolbarFromObj(e.selected?.[0])
    );
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    canvas.on("selection:updated", (e: any) =>
      updateToolbarFromObj(e.selected?.[0])
    );
    canvas.on("selection:cleared", () => {
      selectedTextRef.current = null;
      setShowTextToolbar(false);
    });

    canvas.renderAll();
  }, [loadCanvasBackground]);

  useEffect(() => {
    const timer = setTimeout(() => initCanvas(), 400);
    return () => {
      clearTimeout(timer);
      if (fabricCanvasRef.current) {
        fabricCanvasRef.current.dispose();
        fabricCanvasRef.current = null;
        fabricRef.current = null;
      }
    };
  }, [initCanvas]);

  // ─────────────────────────────────────────
  // Canvas: Resize on platform / ratio change
  // ─────────────────────────────────────────
  useEffect(() => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;
    const container = canvasContainerRef.current;
    if (!container) return;

    const frame = requestAnimationFrame(() => {
      setTimeout(() => {
        const newW = container.clientWidth;
        const newH = container.clientHeight;
        if (newW === 0 || newH === 0) return;

        const oldW = canvas.getWidth();
        const oldH = canvas.getHeight();
        const scaleX = newW / oldW;
        const scaleY = newH / oldH;

        canvas.setDimensions({ width: newW, height: newH });

        canvas.getObjects().forEach((obj: { left?: number; top?: number }) => {
          if (obj === bgObjectRef.current) return;
          obj.left = (obj.left || 0) * scaleX;
          obj.top = (obj.top || 0) * scaleY;
        });

        applyPaddingAndFilter(padding, activeFilter);
        canvas.renderAll();
      }, 50);
    });
    return () => cancelAnimationFrame(frame);
  }, [activePlatform, padding, activeFilter, applyPaddingAndFilter]);

  // ─────────────────────────────────────────
  // Canvas: Padding slider live update
  // ─────────────────────────────────────────
  const handlePaddingChange = (val: number) => {
    setPadding(val);
    applyPaddingAndFilter(val, activeFilter);
  };

  // ─────────────────────────────────────────
  // Canvas: Filter selection
  // ─────────────────────────────────────────
  const handleSelectFilter = (idx: number) => {
    setActiveFilter(idx);
    applyPaddingAndFilter(padding, idx);
  };

  // ─────────────────────────────────────────
  // Canvas: Add new text object
  // ─────────────────────────────────────────
  const handleAddText = () => {
    const canvas = fabricCanvasRef.current;
    const fabric = fabricRef.current;
    if (!canvas || !fabric) return;

    const isDark = canvasBgColorRef.current === "black";
    const newText = new fabric.Textbox("Double click to edit", {
      left: canvas.getWidth() / 2 - 110,
      top: canvas.getHeight() / 2 - 20,
      width: 220,
      fontSize: 24,
      fontFamily: "Inter",
      fontWeight: "400",
      fill: isDark ? "#ffffff" : "#1a1a1a",
      editable: true,
      selectable: true,
      hasControls: true,
      hasBorders: true,
      lineHeight: 1.3,
    });

    canvas.add(newText);
    canvas.setActiveObject(newText);
    canvas.renderAll();
  };

  // ─────────────────────────────────────────
  // Canvas: Auto-layout based on ratio
  // ─────────────────────────────────────────
  const handleAutoLayout = () => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;
    const cw = canvas.getWidth();
    const ch = canvas.getHeight();
    const logo = logoRef.current;
    const slogan = sloganRef.current;
    const subtitle = subtitleRef.current;

    if (activePlatform === "IG") {
      if (logo) logo.set({ left: 40, top: 40 });
      if (slogan) slogan.set({ left: 40, top: ch - 200, fontSize: 42 });
      if (subtitle) subtitle.set({ left: 40, top: ch - 110, fontSize: 13 });
    } else if (activePlatform === "FB") {
      if (logo) logo.set({ left: 40, top: 30 });
      if (slogan)
        slogan.set({ left: cw / 2 - 140, top: ch / 2 - 60, fontSize: 36 });
      if (subtitle)
        subtitle.set({ left: cw / 2 - 140, top: ch / 2 + 20, fontSize: 12 });
    } else {
      if (logo) logo.set({ left: cw / 2 - 50, top: 40 });
      if (slogan) slogan.set({ left: 30, top: ch * 0.55, fontSize: 38 });
      if (subtitle) subtitle.set({ left: 30, top: ch * 0.55 + 90, fontSize: 12 });
    }
    canvas.renderAll();
  };

  // ─────────────────────────────────────────
  // Free Transform Toggle
  // ─────────────────────────────────────────
  const handleToggleFreeTransform = () => {
    const newVal = !freeTransform;
    setFreeTransform(newVal);
    freeTransformRef.current = newVal;
    const bg = bgObjectRef.current;
    if (bg) {
      bg.set({
        selectable: newVal,
        evented: newVal,
        hasControls: newVal,
        hasBorders: newVal,
      });
      if (!newVal) {
        fabricCanvasRef.current?.discardActiveObject();
      }
      fabricCanvasRef.current?.renderAll();
    }
  };

  // ─────────────────────────────────────────
  // Canvas Background Color Toggle + Smart Contrast
  // ─────────────────────────────────────────
  const handleToggleCanvasBg = () => {
    const newColor = canvasBgColor === "black" ? "white" : "black";
    setCanvasBgColor(newColor);
    canvasBgColorRef.current = newColor;
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;

    canvas.backgroundColor = newColor === "black" ? "#0e0e0e" : "#f5f5f5";

    const tFill = newColor === "black" ? "#ffffff" : "#1a1a1a";
    const sFill =
      newColor === "black" ? "rgba(255,255,255,0.8)" : "rgba(0,0,0,0.7)";

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    canvas.getObjects().forEach((obj: any) => {
      if (obj === bgObjectRef.current) return;
      if (
        obj.type === "i-text" ||
        obj.type === "textbox" ||
        obj.type === "text"
      ) {
        obj.set({ fill: obj === subtitleRef.current ? sFill : tFill });
      }
      if (obj.type === "group") {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        obj.getObjects?.()?.forEach((child: any) => {
          if (
            child.type === "i-text" ||
            child.type === "textbox" ||
            child.type === "text"
          ) {
            child.set({ fill: tFill });
          }
        });
      }
    });

    canvas.renderAll();
  };

  // ─────────────────────────────────────────
  // Rich Text Toolbar Handlers
  // ─────────────────────────────────────────
  const handleFontFamilyChange = (fontFamily: string) => {
    const obj = selectedTextRef.current;
    if (!obj) return;
    obj.set({ fontFamily });
    setTextToolbarProps((prev) => ({ ...prev, fontFamily }));
    fabricCanvasRef.current?.renderAll();
  };

  const handleToggleBold = () => {
    const obj = selectedTextRef.current;
    if (!obj) return;
    const w = String(obj.fontWeight);
    const isBold = w === "bold" || w === "700" || w === "800" || w === "900";
    const newWeight = isBold ? "400" : "bold";
    obj.set({ fontWeight: newWeight });
    setTextToolbarProps((prev) => ({ ...prev, fontWeight: newWeight }));
    fabricCanvasRef.current?.renderAll();
  };

  const handleToggleItalic = () => {
    const obj = selectedTextRef.current;
    if (!obj) return;
    const newStyle = obj.fontStyle === "italic" ? "normal" : "italic";
    obj.set({ fontStyle: newStyle });
    setTextToolbarProps((prev) => ({ ...prev, fontStyle: newStyle }));
    fabricCanvasRef.current?.renderAll();
  };

  const handleToggleUnderline = () => {
    const obj = selectedTextRef.current;
    if (!obj) return;
    const newVal = !obj.underline;
    obj.set({ underline: newVal });
    setTextToolbarProps((prev) => ({ ...prev, underline: newVal }));
    fabricCanvasRef.current?.renderAll();
  };

  // ─────────────────────────────────────────
  // Materials upload
  // ─────────────────────────────────────────
  const handleMaterialUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newMats: MaterialFile[] = [];
    for (const file of Array.from(files)) {
      if (!file.type.startsWith("image/") && !file.type.startsWith("video/"))
        continue;
      const dataUrl = await readFileAsDataUrl(file);
      newMats.push({ id: uid(), file, dataUrl, name: file.name });
    }
    if (newMats.length === 0) return;

    const prevLen = materials.length;
    setMaterials((prev) => [...prev, ...newMats]);

    const firstImg = newMats.find((m) => m.file.type.startsWith("image/"));
    if (firstImg) {
      setActiveMaterialIdx(prevLen);
      await loadCanvasBackground(firstImg.dataUrl);
    }
    e.target.value = "";
  };

  const handleSelectMaterial = async (idx: number) => {
    setActiveMaterialIdx(idx);
    const mat = materials[idx];
    if (mat?.file.type.startsWith("image/")) {
      await loadCanvasBackground(mat.dataUrl);
    }
  };

  const handleRemoveMaterial = (idx: number) => {
    setMaterials((prev) => prev.filter((_, i) => i !== idx));
    if (activeMaterialIdx === idx) {
      setActiveMaterialIdx(-1);
      loadCanvasBackground(DEFAULT_SOFA_IMG);
    } else if (activeMaterialIdx > idx) {
      setActiveMaterialIdx((p) => p - 1);
    }
  };

  // ─────────────────────────────────────────
  // Style refs upload
  // ─────────────────────────────────────────
  const handleStyleRefUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const newRefs: StyleRef[] = [];
    for (const file of Array.from(files)) {
      if (!file.type.startsWith("image/")) continue;
      const dataUrl = await readFileAsDataUrl(file);
      newRefs.push({ id: uid(), file, dataUrl });
    }
    setStyleRefs((prev) => [...prev, ...newRefs]);
    e.target.value = "";
  };

  // ─────────────────────────────────────────
  // Helper: get stored API key from Settings
  // ─────────────────────────────────────────
  const getStoredApiKey = () => {
    try {
      return localStorage.getItem("minimax_api_key") || undefined;
    } catch {
      return undefined;
    }
  };

  // ─────────────────────────────────────────
  // Competitor analysis
  // ─────────────────────────────────────────
  const handleAnalyzeCompetitor = async () => {
    if (!competitorHeadline.trim() && !competitorBody.trim()) return;
    setIsAnalyzing(true);
    try {
      const res = await fetch("/api/minimax", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brand: "FLEX",
          platform: activePlatform,
          sloganText,
          subtitleText,
          competitorHeadline,
          competitorBody,
          materialImage:
            activeMaterialIdx >= 0
              ? materials[activeMaterialIdx]?.dataUrl?.slice(0, 200)
              : null,
          styleRefCount: styleRefs.length,
          userMessage:
            "Analyze the competitor headline and body copy. Generate a superior version for our brand that specifically references the uploaded creative material.",
          _apiKey: getStoredApiKey(),
        }),
      });
      const data = await res.json();
      if (data.caption) setGeneratedCaption(data.caption);
      if (data.tags) setTags(data.tags);
    } catch (err) {
      console.error("Analyze failed:", err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // ─────────────────────────────────────────
  // Generate & Sync (MiniMax multimodal)
  // ─────────────────────────────────────────
  const handleGenerate = async () => {
    setIsGenerating(true);
    try {
      const res = await fetch("/api/minimax", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brand: "FLEX",
          platform: activePlatform,
          sloganText,
          subtitleText,
          competitorHeadline,
          competitorBody,
          materialImage:
            activeMaterialIdx >= 0
              ? materials[activeMaterialIdx]?.dataUrl?.slice(0, 200)
              : null,
          styleRefCount: styleRefs.length,
          userMessage: "",
          _apiKey: getStoredApiKey(),
        }),
      });
      const data = await res.json();
      if (data.caption) setGeneratedCaption(data.caption);
      if (data.tags) setTags(data.tags);
    } catch (err) {
      console.error("Generate failed:", err);
    } finally {
      setIsGenerating(false);
    }
  };

  // ─────────────────────────────────────────
  // Tags: edit, delete, add
  // ─────────────────────────────────────────
  const handleStartEditTag = (idx: number) => {
    setEditingTagIdx(idx);
    setTagEditValue(tags[idx]);
  };
  const handleFinishEditTag = () => {
    if (editingTagIdx >= 0 && tagEditValue.trim()) {
      const v = tagEditValue.startsWith("#")
        ? tagEditValue
        : `#${tagEditValue}`;
      setTags((prev) => prev.map((t, i) => (i === editingTagIdx ? v : t)));
    }
    setEditingTagIdx(-1);
    setTagEditValue("");
  };
  const handleDeleteTag = (idx: number) => {
    setTags((prev) => prev.filter((_, i) => i !== idx));
  };
  const handleAddTag = () => {
    if (!newTagValue.trim()) return;
    const v = newTagValue.startsWith("#") ? newTagValue : `#${newTagValue}`;
    setTags((prev) => [...prev, v]);
    setNewTagValue("");
    setShowAddTag(false);
  };

  // ─────────────────────────────────────────
  // Copy & Export
  // ─────────────────────────────────────────
  const handleCopyCaption = () => {
    navigator.clipboard.writeText(generatedCaption);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!fabricCanvasRef.current) return;
    fabricCanvasRef.current.discardActiveObject();
    fabricCanvasRef.current.renderAll();
    const dataURL = fabricCanvasRef.current.toDataURL({
      format: "png",
      quality: 1,
      multiplier: 2,
    });
    const link = document.createElement("a");
    link.download = `digital-atelier-${activePlatform}-${Date.now()}.png`;
    link.href = dataURL;
    link.click();
  };

  const canvasAspect =
    activePlatform === "IG"
      ? "aspect-[4/5]"
      : activePlatform === "FB"
        ? "aspect-[16/9]"
        : "aspect-[9/16]";

  // ═══════════════════════════════════════════
  // RENDER
  // ═══════════════════════════════════════════
  return (
    <div className="h-full flex flex-col overflow-hidden">
      {/* ── Mobile Panel Tabs ── */}
      <div className="flex lg:hidden border-b border-outline-variant/10 bg-surface-container-low shrink-0">
        {(
          [
            { key: "inputs", label: "Inputs" },
            { key: "canvas", label: "Canvas" },
            { key: "ai", label: "AI Output" },
          ] as { key: MobilePanel; label: string }[]
        ).map((tab) => (
          <button
            key={tab.key}
            onClick={() => setMobilePanel(tab.key)}
            className={`flex-1 py-3 text-[10px] font-bold uppercase tracking-widest transition-all ${
              mobilePanel === tab.key
                ? "text-white border-b-2 border-white"
                : "text-on-surface-variant"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* ═════ LEFT: Input Sources ═════ */}
        <section
          className={`${
            mobilePanel === "inputs" ? "flex" : "hidden"
          } lg:flex flex-col w-full lg:w-80 shrink-0 border-r border-outline-variant/10 overflow-y-auto no-scrollbar p-6 bg-surface-container-low`}
        >
          <h3 className="text-xs font-bold uppercase tracking-widest text-on-surface-variant mb-4">
            Input Sources
          </h3>
          <div className="space-y-6">
            {/* 1. Material Upload */}
            <input
              ref={materialInputRef}
              type="file"
              multiple
              accept="image/*,video/*"
              className="hidden"
              onChange={handleMaterialUpload}
            />
            <div
              onClick={() => materialInputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                e.stopPropagation();
              }}
              onDrop={async (e) => {
                e.preventDefault();
                const dt = e.dataTransfer;
                if (!dt?.files) return;
                const fakeEvent = {
                  target: { files: dt.files, value: "" },
                } as unknown as React.ChangeEvent<HTMLInputElement>;
                await handleMaterialUpload(fakeEvent);
              }}
              className="p-6 rounded-lg border-2 border-dashed border-outline-variant/30 bg-surface-container-lowest flex flex-col items-center justify-center text-center hover:border-white/40 transition-colors group cursor-pointer active:scale-[0.98]"
            >
              <Upload className="w-10 h-10 mb-3 text-on-surface-variant group-hover:text-white transition-colors" />
              <p className="text-xs font-medium mb-1">🖼️ 原创素材上传</p>
              <p className="text-[10px] text-on-surface-variant">
                Click or drag & drop images / videos
              </p>
            </div>

            {materials.length > 0 && (
              <div>
                <label className="text-[10px] uppercase tracking-widest text-on-surface-variant/60 block mb-2">
                  已上传素材 ({materials.length})
                </label>
                <div className="flex flex-wrap gap-2">
                  {materials.map((mat, idx) => (
                    <div
                      key={mat.id}
                      className={`relative w-16 h-16 rounded-sm overflow-hidden border-2 cursor-pointer transition-all group/mat ${
                        activeMaterialIdx === idx
                          ? "border-white shadow-lg shadow-white/20"
                          : "border-outline-variant/20 hover:border-white/40"
                      }`}
                      onClick={() => handleSelectMaterial(idx)}
                    >
                      {mat.file.type.startsWith("image/") ? (
                        /* eslint-disable-next-line @next/next/no-img-element */
                        <img
                          src={mat.dataUrl}
                          alt={mat.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-surface-container-high flex items-center justify-center">
                          <ImageIcon className="w-5 h-5 text-on-surface-variant" />
                        </div>
                      )}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveMaterial(idx);
                        }}
                        className="absolute -top-1 -right-1 w-4 h-4 bg-red-600 rounded-full flex items-center justify-center opacity-0 group-hover/mat:opacity-100 transition-opacity"
                      >
                        <X className="w-3 h-3 text-white" />
                      </button>
                    </div>
                  ))}
                  <div
                    onClick={() => materialInputRef.current?.click()}
                    className="w-16 h-16 rounded-sm bg-surface-container-high border border-outline-variant/20 flex items-center justify-center hover:bg-surface-variant cursor-pointer"
                  >
                    <Plus className="w-5 h-5 text-on-surface-variant" />
                  </div>
                </div>
              </div>
            )}

            {/* 2. Style Reference Import */}
            <div>
              <label className="text-[10px] uppercase tracking-widest text-on-surface-variant/60 block mb-2">
                📎 风格参考图导入 (Arclinea Style)
              </label>
              <input
                ref={styleRefInputRef}
                type="file"
                multiple
                accept="image/*"
                className="hidden"
                onChange={handleStyleRefUpload}
              />
              <div className="flex flex-wrap gap-2">
                <div
                  onClick={() => styleRefInputRef.current?.click()}
                  className="w-16 h-16 rounded-sm bg-surface-container-high border border-outline-variant/20 flex items-center justify-center hover:bg-surface-variant cursor-pointer transition-colors active:scale-95"
                >
                  <Plus className="w-5 h-5" />
                </div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  className="w-16 h-16 rounded-sm object-cover border border-outline-variant/20"
                  alt="Default style ref"
                  src={STYLE_REF_IMG}
                />
                {styleRefs.map((ref) => (
                  <div key={ref.id} className="relative group/sref">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      className="w-16 h-16 rounded-sm object-cover border border-outline-variant/20"
                      alt="Style reference"
                      src={ref.dataUrl}
                    />
                    <button
                      onClick={() =>
                        setStyleRefs((p) => p.filter((r) => r.id !== ref.id))
                      }
                      className="absolute -top-1 -right-1 w-4 h-4 bg-red-600 rounded-full flex items-center justify-center opacity-0 group-hover/sref:opacity-100 transition-opacity"
                    >
                      <X className="w-3 h-3 text-white" />
                    </button>
                  </div>
                ))}
              </div>
              {styleRefs.length > 0 && (
                <p className="text-[10px] text-on-surface-variant/40 mt-2 italic">
                  {styleRefs.length} ref(s) · Arclinea极简排版风格分析待调用
                </p>
              )}
            </div>

            {/* 3. Structured Competitor Copy */}
            <div>
              <label className="text-[10px] uppercase tracking-widest text-on-surface-variant/60 block mb-2">
                📝 竞品参考文案（结构化）
              </label>
              <div className="space-y-3">
                <input
                  type="text"
                  className="w-full bg-surface-container-lowest border border-outline-variant/20 rounded-lg px-3 py-2.5 text-xs text-on-surface focus:ring-1 focus:ring-white focus:border-white transition-all outline-none"
                  placeholder="Competitor Headline (爆款标题参考)..."
                  value={competitorHeadline}
                  onChange={(e) => setCompetitorHeadline(e.target.value)}
                />
                <textarea
                  className="w-full h-24 bg-surface-container-lowest border border-outline-variant/20 rounded-lg p-3 text-xs text-on-surface focus:ring-1 focus:ring-white focus:border-white transition-all outline-none resize-none"
                  placeholder="Competitor Body Copy (爆款文案正文参考)..."
                  value={competitorBody}
                  onChange={(e) => setCompetitorBody(e.target.value)}
                />
                <button
                  onClick={handleAnalyzeCompetitor}
                  disabled={
                    isAnalyzing ||
                    (!competitorHeadline.trim() && !competitorBody.trim())
                  }
                  className="w-full py-2.5 rounded-lg border border-outline-variant/20 bg-surface-container-lowest text-[10px] font-bold uppercase tracking-widest text-on-surface-variant hover:bg-surface-container-high hover:text-white hover:border-white/20 transition-all active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <Search className="w-3.5 h-3.5" />
                  {isAnalyzing ? "Analyzing..." : "📎 Analyze Headline & Body"}
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* ═════ CENTER: Canvas Editor ═════ */}
        <section
          className={`${
            mobilePanel === "canvas" ? "flex" : "hidden"
          } lg:flex flex-1 min-w-0 bg-black flex-col items-center justify-start relative overflow-y-auto p-4 lg:p-8`}
        >
          {/* Top bar: Ratio + Download */}
          <div className="w-full max-w-xl flex items-center justify-between mb-4 shrink-0">
            <div className="flex items-center gap-3 text-[#c6c6c6]">
              <span className="text-[10px] uppercase tracking-widest opacity-50">
                Ratio
              </span>
              {(["IG", "FB", "TikTok"] as Platform[]).map((p) => (
                <button
                  key={p}
                  onClick={() => setActivePlatform(p)}
                  className={`text-xs hover:text-white transition-colors ${
                    activePlatform === p
                      ? "text-white border-b border-white pb-0.5 font-bold"
                      : ""
                  }`}
                >
                  {p} {PLATFORM_RATIOS[p]}
                </button>
              ))}
            </div>
            <button
              onClick={handleDownload}
              className="bg-white hover:bg-white/90 text-black px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2 shadow-2xl transition-all active:scale-95"
            >
              <Download className="w-4 h-4" />
              Export
            </button>
          </div>

          {/* Floating Rich Text Toolbar */}
          {showTextToolbar && (
            <div className="w-full max-w-xl mb-3 shrink-0">
              <div className="inline-flex items-center gap-1 bg-[#1a1a1a]/95 backdrop-blur-xl border border-white/15 rounded-full px-3 py-1.5 shadow-2xl">
                <Type className="w-3.5 h-3.5 text-on-surface-variant mr-1" />
                <select
                  value={textToolbarProps.fontFamily}
                  onChange={(e) => handleFontFamilyChange(e.target.value)}
                  className="bg-transparent text-white text-[11px] font-medium outline-none cursor-pointer pr-1 max-w-[140px]"
                  style={{ colorScheme: "dark" }}
                >
                  {CANVAS_FONTS.map((f) => (
                    <option
                      key={f.value}
                      value={f.value}
                      className="bg-[#1a1a1a] text-white"
                    >
                      {f.label}
                    </option>
                  ))}
                </select>
                <div className="w-px h-5 bg-white/15 mx-1" />
                <button
                  onClick={handleToggleBold}
                  title="Bold"
                  className={`w-7 h-7 flex items-center justify-center rounded-md transition-all ${
                    textToolbarProps.fontWeight === "bold" ||
                    textToolbarProps.fontWeight === "700" ||
                    textToolbarProps.fontWeight === "800" ||
                    textToolbarProps.fontWeight === "900"
                      ? "bg-white text-black"
                      : "hover:bg-white/10 text-white/70"
                  }`}
                >
                  <Bold className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={handleToggleItalic}
                  title="Italic"
                  className={`w-7 h-7 flex items-center justify-center rounded-md transition-all ${
                    textToolbarProps.fontStyle === "italic"
                      ? "bg-white text-black"
                      : "hover:bg-white/10 text-white/70"
                  }`}
                >
                  <Italic className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={handleToggleUnderline}
                  title="Underline"
                  className={`w-7 h-7 flex items-center justify-center rounded-md transition-all ${
                    textToolbarProps.underline
                      ? "bg-white text-black"
                      : "hover:bg-white/10 text-white/70"
                  }`}
                >
                  <Underline className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Canvas */}
          <div
            ref={canvasContainerRef}
            className={`relative w-full max-w-xl ${canvasAspect} bg-surface-container-lowest shadow-2xl overflow-hidden rounded-xl border border-outline-variant/5 shrink-0`}
          >
            <canvas ref={canvasRef} className="block" />
          </div>

          {/* Canvas Controls */}
          <div className="mt-5 flex flex-col items-center gap-4 shrink-0 w-full max-w-xl">
            {/* Padding slider */}
            <div className="flex items-center gap-4 bg-surface-container-lowest/50 px-5 py-2.5 rounded-full border border-outline-variant/10 w-full max-w-md">
              <span className="text-[10px] font-bold tracking-widest text-on-surface-variant uppercase whitespace-nowrap">
                留白
              </span>
              <input
                className="flex-1 accent-white h-1 bg-surface-container-high rounded-lg appearance-none cursor-pointer"
                type="range"
                min="0"
                max="100"
                value={padding}
                onChange={(e) => handlePaddingChange(Number(e.target.value))}
              />
              <span className="text-[10px] text-on-surface-variant w-8 text-right tabular-nums">
                {padding}%
              </span>
            </div>

            {/* ✨ Aesthetic Filter Presets */}
            <div className="w-full">
              <div className="flex items-center justify-center gap-2 mb-2.5">
                <SlidersHorizontal className="w-3 h-3 text-on-surface-variant/50" />
                <span className="text-[10px] font-bold tracking-widest text-on-surface-variant/60 uppercase">
                  ✨ 质感预设 Aesthetic Presets
                </span>
              </div>
              <div className="flex gap-2 justify-center flex-wrap">
                {FILTER_PRESETS.map((preset, idx) => (
                  <button
                    key={preset.key}
                    onClick={() => handleSelectFilter(idx)}
                    className={`px-4 py-2 rounded-full text-[10px] font-bold tracking-wide transition-all active:scale-95 whitespace-nowrap ${
                      activeFilter === idx
                        ? "bg-white text-black shadow-lg shadow-white/20"
                        : "bg-surface-container-lowest border border-outline-variant/20 text-on-surface-variant hover:border-white/30 hover:text-white"
                    }`}
                  >
                    {preset.emoji} {preset.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex gap-3 flex-wrap justify-center">
              <button
                onClick={handleAddText}
                className="px-6 py-2.5 rounded-full border border-outline-variant/30 text-xs font-bold hover:bg-white hover:text-black transition-all active:scale-95 flex items-center gap-2"
              >
                <Type className="w-3.5 h-3.5" />
                + 新增文本
              </button>
              <button
                onClick={handleAutoLayout}
                className="px-6 py-2.5 rounded-full bg-gradient-to-br from-white to-[#d4d4d4] text-black text-xs font-bold transition-all active:scale-95 shadow-lg shadow-white/10 flex items-center gap-2"
              >
                <LayoutTemplate className="w-3.5 h-3.5" />
                自适应排版
              </button>
              <button
                onClick={handleToggleFreeTransform}
                className={`px-6 py-2.5 rounded-full border text-xs font-bold transition-all active:scale-95 flex items-center gap-2 ${
                  freeTransform
                    ? "bg-white text-black border-white shadow-lg shadow-white/20"
                    : "border-outline-variant/30 hover:bg-white hover:text-black"
                }`}
              >
                <Hand className="w-3.5 h-3.5" />
                {freeTransform ? "✋ 自由拖拽中" : "✋ 自由拖拽/调整大小"}
              </button>
              <button
                onClick={handleToggleCanvasBg}
                className={`px-6 py-2.5 rounded-full border text-xs font-bold transition-all active:scale-95 flex items-center gap-2 ${
                  canvasBgColor === "white"
                    ? "bg-white text-black border-white shadow-lg"
                    : "border-outline-variant/30 hover:bg-white hover:text-black"
                }`}
              >
                {canvasBgColor === "black" ? "⚫" : "⚪"} 画布底色：
                {canvasBgColor === "black" ? "黑" : "白"}
              </button>
            </div>
          </div>
        </section>

        {/* ═════ RIGHT: AI Params & Output ═════ */}
        <section
          className={`${
            mobilePanel === "ai" ? "flex" : "hidden"
          } lg:flex flex-col w-full lg:w-96 shrink-0 border-l border-outline-variant/10 overflow-y-auto no-scrollbar p-6 bg-surface-container-low`}
        >
          <div className="space-y-8">
            {/* Platform Tone */}
            <div>
              <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant/60 mb-4">
                Platform Tone
              </h3>
              <div className="grid grid-cols-3 gap-2">
                {(["IG", "FB", "TikTok"] as Platform[]).map((p) => (
                  <button
                    key={p}
                    onClick={() => setActivePlatform(p)}
                    className={`py-2 rounded-md text-[10px] font-black tracking-widest transition-all ${
                      activePlatform === p
                        ? "bg-surface-container-high border border-white/20 text-white"
                        : "bg-surface-container-lowest border border-outline-variant/10 text-on-surface-variant hover:border-white/20"
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            {/* Generated Caption (EDITABLE) */}
            <div>
              <div className="flex justify-between items-end mb-3">
                <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant/60 flex items-center gap-1.5">
                  Generated Caption
                  <Pencil className="w-3 h-3 opacity-40" />
                </h3>
                <button
                  onClick={handleCopyCaption}
                  className="hover:text-white transition-colors"
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-green-400" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
              <div className="relative">
                <textarea
                  className="w-full min-h-[120px] p-5 bg-surface-container-lowest rounded-xl border border-outline-variant/10 text-sm leading-relaxed text-on-surface-variant font-light italic outline-none focus:border-white/30 transition-colors resize-y"
                  value={generatedCaption}
                  onChange={(e) => setGeneratedCaption(e.target.value)}
                />
                <div className="absolute -top-2 -right-2 bg-white text-black text-[8px] font-black px-2 py-0.5 rounded-sm shadow-xl">
                  EDITABLE
                </div>
              </div>
            </div>

            {/* Smart Tags (EDITABLE / DELETABLE / ADDABLE) */}
            <div>
              <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant/60 mb-4">
                Smart Tags
              </h3>
              <div className="flex flex-wrap gap-2">
                {tags.map((tag, idx) => (
                  <div key={`${tag}-${idx}`} className="group/tag relative">
                    {editingTagIdx === idx ? (
                      <input
                        className="px-3 py-1.5 rounded-full bg-surface-container-high text-white text-[10px] font-bold tracking-wide border border-white/30 outline-none w-32"
                        value={tagEditValue}
                        onChange={(e) => setTagEditValue(e.target.value)}
                        onBlur={handleFinishEditTag}
                        onKeyDown={(e) =>
                          e.key === "Enter" && handleFinishEditTag()
                        }
                        autoFocus
                      />
                    ) : (
                      <span
                        onClick={() => handleStartEditTag(idx)}
                        className="px-3 py-1.5 rounded-full bg-secondary-container text-on-secondary-container text-[10px] font-bold tracking-wide cursor-pointer hover:bg-surface-container-high transition-colors inline-block"
                      >
                        {tag}
                      </span>
                    )}
                    {editingTagIdx !== idx && (
                      <button
                        onClick={() => handleDeleteTag(idx)}
                        className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-red-600 rounded-full items-center justify-center opacity-0 group-hover/tag:opacity-100 transition-opacity hidden group-hover/tag:flex"
                      >
                        <X className="w-2.5 h-2.5 text-white" />
                      </button>
                    )}
                  </div>
                ))}
                {showAddTag ? (
                  <div className="flex items-center gap-1">
                    <input
                      className="px-3 py-1.5 rounded-full bg-surface-container-high text-white text-[10px] font-bold tracking-wide border border-white/30 outline-none w-28"
                      placeholder="#NewTag"
                      value={newTagValue}
                      onChange={(e) => setNewTagValue(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleAddTag()}
                      autoFocus
                    />
                    <button
                      onClick={handleAddTag}
                      className="w-6 h-6 rounded-full bg-white text-black flex items-center justify-center"
                    >
                      <Check className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => {
                        setShowAddTag(false);
                        setNewTagValue("");
                      }}
                      className="w-6 h-6 rounded-full bg-surface-container-high flex items-center justify-center"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setShowAddTag(true)}
                    className="bg-surface-container-high p-1.5 rounded-full cursor-pointer hover:bg-surface-variant transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Supabase / Team placeholder */}
            <div className="border border-dashed border-outline-variant/20 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-2">
                <span className="material-symbols-outlined text-sm text-on-surface-variant/40">
                  cloud_sync
                </span>
                <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant/40">
                  Team Sync
                </span>
              </div>
              <p className="text-[10px] text-on-surface-variant/30 leading-relaxed">
                Supabase 团队协作云盘接入预留位。支持登录、素材共享、版本控制。
              </p>
            </div>

            {/* Generate Button */}
            <div className="pt-4">
              <button
                onClick={handleGenerate}
                disabled={isGenerating}
                className="w-full py-4 rounded-full bg-white text-black font-black text-xs uppercase tracking-widest hover:bg-opacity-90 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isGenerating ? (
                  <>
                    <span className="animate-spin material-symbols-outlined text-sm">
                      progress_activity
                    </span>
                    Generating...
                  </>
                ) : (
                  <>
                    <span className="material-symbols-outlined text-sm">
                      auto_awesome
                    </span>
                    Generate & Sync
                  </>
                )}
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
