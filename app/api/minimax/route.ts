import { NextRequest, NextResponse } from "next/server";

const MINIMAX_API_KEY = process.env.MINIMAX_API_KEY || "";
const MINIMAX_API_URL =
  process.env.MINIMAX_API_URL ||
  "https://api.minimax.chat/v1/text/chatcompletion_v2";

interface RequestBody {
  brand: string;
  platform: string;
  sloganText: string;
  subtitleText: string;
  competitorHeadline?: string;
  competitorBody?: string;
  competitorCopy?: string;
  materialImage?: string | null;
  styleRefCount?: number;
  userMessage: string;
  _apiKey?: string;
}

function buildMultimodalPrompt(body: RequestBody): string {
  const brandProfile =
    body.brand === "FLEX"
      ? `FLEX Luxury (Arclinea奢牌风):
  - Design DNA: Arclinea-inspired minimalism, architectural precision, gallery-like whitespace
  - Tone: Sophisticated, aspirational, restrained elegance
  - Target: Affluent global collectors, interior design enthusiasts
  - Visual Language: Clean typography, dramatic lighting, hero product focus`
      : `Gainer Fashion (小米低价高颜值感):
  - Design DNA: Xiaomi-inspired value aesthetics, bold color pops, youth energy
  - Tone: Energetic, playful, democratically bold
  - Target: Gen-Z worldwide, trend-conscious budget shoppers
  - Visual Language: Vibrant gradients, dynamic layouts, social-first`;

  const platformGuide: Record<string, string> = {
    IG: `Instagram (4:5 ratio):
  - Caption style: Visually poetic, 2-3 short paragraphs with line breaks
  - Hashtags: 5-8 targeted hashtags mixing niche + trending
  - CTA: Soft ("Link in bio", "Save for later")`,
    FB: `Facebook (16:9 ratio):
  - Caption style: Story-driven, 3-4 sentences, engaging question at end
  - Hashtags: 3-5 focused hashtags
  - CTA: Community-driven ("Share with someone who...", "What do you think?")`,
    TikTok: `TikTok (9:16 ratio):
  - Caption style: Ultra-punchy 1-2 lines, trending slang, urgency
  - Hashtags: 3-5 with at least 1 trending/challenge tag
  - CTA: Action-oriented ("Shop now", "Follow for more")`,
  };

  const headline = body.competitorHeadline || "";
  const bodyText =
    body.competitorBody || body.competitorCopy || "";

  return `你是 Digital Atelier 的品牌AI助手，一个专业的出海社媒营销文案引擎。

═══ BRAND PROFILE ═══
${brandProfile}

═══ PLATFORM SPEC ═══
${platformGuide[body.platform] || platformGuide["IG"]}

═══ CANVAS CONTEXT ═══
Current product slogan: "${body.sloganText || "(not set)"}"
Current subtitle: "${body.subtitleText || "(not set)"}"
${body.materialImage ? "✅ Original creative material has been uploaded to canvas." : "⚠️ No original material uploaded yet (using default)."}
${(body.styleRefCount || 0) > 0 ? `✅ ${body.styleRefCount} Arclinea-style reference image(s) loaded for visual analysis.` : "⚠️ No style references uploaded."}

═══ COMPETITOR INTELLIGENCE ═══
${headline ? `Competitor Headline Reference: "${headline}"` : "No competitor headline provided."}
${bodyText ? `Competitor Body Copy Reference: "${bodyText}"` : "No competitor body copy provided."}

═══ YOUR TASK ═══
Generate a platform-optimized English marketing caption and 4-5 smart hashtags.

CRITICAL RULES:
1. Every sentence must specifically reference the input materials — NO generic filler copy.
2. If competitor copy is provided, analyze its strengths and generate a SUPERIOR version.
3. Match the brand DNA exactly — Arclinea minimalism for FLEX, Xiaomi energy for Gainer.
4. Caption must be ready-to-post, not a template.
${body.userMessage ? `\n═══ USER INSTRUCTION ═══\n"${body.userMessage}"` : ""}

Respond STRICTLY in this JSON format (no markdown wrapping):
{
  "caption": "your generated caption here",
  "tags": ["#Tag1", "#Tag2", "#Tag3", "#Tag4", "#Tag5"]
}`;
}

export async function POST(request: NextRequest) {
  try {
    const body: RequestBody = await request.json();
    const effectiveKey = body._apiKey || MINIMAX_API_KEY;

    if (!effectiveKey) {
      const brandFlavor =
        body.brand === "FLEX"
          ? "Where sculptural precision meets living art"
          : "Bold style, honest price — made for the generation that dares";

      const platformFlavor: Record<string, string> = {
        IG: "Double-tap if this view stops you mid-scroll.",
        FB: "Share this with someone who appreciates the finer details.",
        TikTok: "POV: You just found your forever piece. 🔥",
      };

      const headline = body.competitorHeadline || "";
      const hasCompetitor = headline.length > 0;

      return NextResponse.json(
        {
          caption: `[Demo] ${brandFlavor}. ${body.sloganText ? body.sloganText.replace("\n", " ") + " — " : ""}${platformFlavor[body.platform] || platformFlavor["IG"]}${hasCompetitor ? ` Inspired by competitor insight: reimagined for the ${body.brand} audience.` : ""}`,
          tags: [
            "#DigitalAtelier",
            `#${body.brand}Style`,
            body.platform === "TikTok"
              ? "#ForYouPage"
              : `#${body.platform}Marketing`,
            "#CreativeAI",
            body.brand === "FLEX" ? "#LuxuryLiving" : "#StyleForLess",
          ],
          demo: true,
        },
        { status: 200 }
      );
    }

    // MiniMax M2.7-highspeed multimodal call
    const systemPrompt = buildMultimodalPrompt(body);

    const userContent = body.userMessage
      || "Based on all the inputs above, generate an optimized marketing caption and hashtags now.";

    const response = await fetch(MINIMAX_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${effectiveKey}`,
      },
      body: JSON.stringify({
        model: "MiniMax-Text-01",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userContent },
        ],
        temperature: 0.75,
        max_tokens: 600,
        top_p: 0.9,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("MiniMax API error:", response.status, errorText);
      return NextResponse.json(
        { error: "MiniMax API call failed", details: errorText },
        { status: 502 }
      );
    }

    const data = await response.json();
    const aiContent =
      data.choices?.[0]?.message?.content || data.reply || "";

    try {
      const cleaned = aiContent
        .replace(/```json\s*/g, "")
        .replace(/```\s*/g, "")
        .trim();
      const parsed = JSON.parse(cleaned);
      return NextResponse.json({
        caption: parsed.caption || aiContent,
        tags: parsed.tags || [],
      });
    } catch {
      return NextResponse.json({ caption: aiContent, tags: [] });
    }
  } catch (err) {
    console.error("API route error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
