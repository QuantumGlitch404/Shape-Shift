import { ComponentType, TransformOp } from "@shapeshift/shared-types"

export interface GeneratedOption {
  id: string
  label: string
  description: string
  op: TransformOp
}

// Default fallback generator providing 35 practical options per component type
export function generateFallbackOptions(componentType: ComponentType, selector: string): GeneratedOption[] {
  const options: GeneratedOption[] = []

  const templates: {
    label: string
    description: string
    type: TransformOp["type"]
    params: TransformOp["params"]
  }[] = [
    // ─── Visibility & Display ───────────────────────────────────────
    {
      label: "Hide Component",
      description: "Completely hides this component from the document flow using display:none",
      type: "hide",
      params: {}
    },
    {
      label: "Collapse to Zero Height",
      description: "Shrinks the component to zero height while preserving layout position",
      type: "restyle",
      params: { styles: { height: "0px", overflow: "hidden", opacity: "0" } }
    },
    {
      label: "Fade to Invisible",
      description: "Sets opacity to zero so the element is invisible but still takes up space",
      type: "restyle",
      params: { styles: { opacity: "0", pointerEvents: "none" } }
    },

    // ─── Dark Mode & Theme Overrides ────────────────────────────────
    {
      label: "Stealth Dark Mode",
      description: "Forces a pure-black background with light-grey text and dark borders",
      type: "restyle",
      params: { styles: { backgroundColor: "#000000", color: "#E5E7EB", borderColor: "#262626" } }
    },
    {
      label: "AMOLED True Black",
      description: "Ultra-deep AMOLED black with muted zinc text for maximum battery savings",
      type: "restyle",
      params: { styles: { backgroundColor: "#000000", color: "#A1A1AA", borderColor: "#18181B" } }
    },
    {
      label: "Midnight Navy Theme",
      description: "Applies a deep navy-blue background with cool slate text tones",
      type: "restyle",
      params: { styles: { backgroundColor: "#0F172A", color: "#CBD5E1", borderColor: "#1E293B" } }
    },
    {
      label: "Warm Charcoal Surface",
      description: "A warm dark-grey surface with amber-tinted text for reduced eye strain",
      type: "restyle",
      params: { styles: { backgroundColor: "#1C1917", color: "#D6D3D1", borderColor: "#292524" } }
    },

    // ─── Typography & Font Modifications ────────────────────────────
    {
      label: "Terminal Monospace Mode",
      description: "Converts all text to system monospace font with emerald-green color",
      type: "restyle",
      params: { styles: { fontFamily: "'Courier New', monospace", color: "#10B981", letterSpacing: "0.5px" } }
    },
    {
      label: "Compact Typography Scale",
      description: "Reduces font sizes and tightens line heights for maximum information density",
      type: "restyle",
      params: { styles: { fontSize: "11px", lineHeight: "1.35", letterSpacing: "-0.01em" } }
    },
    {
      label: "Large Readable Text",
      description: "Increases font size to 18px with relaxed line height for improved readability",
      type: "restyle",
      params: { styles: { fontSize: "18px", lineHeight: "1.75", letterSpacing: "0.01em" } }
    },
    {
      label: "System UI Sans-Serif",
      description: "Replaces the current typeface with the native system UI font stack",
      type: "restyle",
      params: { styles: { fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif" } }
    },
    {
      label: "Bold Weight Override",
      description: "Forces all text within this component to bold 700 weight for emphasis",
      type: "restyle",
      params: { styles: { fontWeight: "700" } }
    },

    // ─── Borders & Outlines ─────────────────────────────────────────
    {
      label: "Emerald Clean Outline",
      description: "Applies a crisp 1px emerald border and strips all box-shadow effects",
      type: "restyle",
      params: { styles: { border: "1px solid #10B981", borderRadius: "0px", boxShadow: "none" } }
    },
    {
      label: "Double Grid Border",
      description: "Surrounds the element with a retro double-stroke monochrome border",
      type: "restyle",
      params: { styles: { border: "3px double #333333" } }
    },
    {
      label: "Dotted Debug Outline",
      description: "Adds a dotted alignment frame to help visualize component boundaries",
      type: "restyle",
      params: { styles: { outline: "1px dotted #444444", outlineOffset: "2px" } }
    },
    {
      label: "Rounded Soft Card",
      description: "Applies generous 16px rounded corners with a subtle shadow for card-like feel",
      type: "restyle",
      params: { styles: { borderRadius: "16px", boxShadow: "0 2px 8px rgba(0,0,0,0.3)", border: "1px solid #222" } }
    },
    {
      label: "No Border Flat",
      description: "Strips all borders, outlines and shadows for an ultra-flat minimal look",
      type: "restyle",
      params: { styles: { border: "none", outline: "none", boxShadow: "none" } }
    },

    // ─── Spacing & Layout ───────────────────────────────────────────
    {
      label: "Tight 8px Grid Spacing",
      description: "Resets all padding and margin to a strict 8-pixel grid system",
      type: "restyle",
      params: { styles: { padding: "8px", margin: "8px" } }
    },
    {
      label: "Generous Breathing Room",
      description: "Adds spacious 24px padding on all sides for a premium feel",
      type: "restyle",
      params: { styles: { padding: "24px" } }
    },
    {
      label: "Zero Margin Reset",
      description: "Removes all margins so the component hugs its container tightly",
      type: "restyle",
      params: { styles: { margin: "0" } }
    },
    {
      label: "Full Width Stretch",
      description: "Forces the component to span the entire width of its parent container",
      type: "restyle",
      params: { styles: { width: "100%", maxWidth: "none", display: "block" } }
    },

    // ─── Background & Surface Effects ───────────────────────────────
    {
      label: "Ghost Transparent",
      description: "Removes solid backgrounds and adds a dashed border to show inheritance",
      type: "restyle",
      params: { styles: { background: "transparent", border: "1px dashed #333333" } }
    },
    {
      label: "Frosted Glass Effect",
      description: "Applies a translucent backdrop-blur effect for a modern glass look",
      type: "restyle",
      params: { styles: { backgroundColor: "rgba(0,0,0,0.5)", backdropFilter: "blur(12px)", border: "1px solid rgba(255,255,255,0.1)" } }
    },
    {
      label: "Subtle Gradient Surface",
      description: "Adds a dark-to-darker vertical gradient for visual depth",
      type: "restyle",
      params: { styles: { background: "linear-gradient(180deg, #111111 0%, #000000 100%)" } }
    },

    // ─── Accent & Color Highlights ──────────────────────────────────
    {
      label: "Neon Emerald Focus Ring",
      description: "Adds a glowing emerald outline that mimics an active focus state",
      type: "restyle",
      params: { styles: { outline: "2px solid #10B981", outlineOffset: "2px", boxShadow: "0 0 12px rgba(16,185,129,0.3)" } }
    },
    {
      label: "High-Contrast Emerald Text",
      description: "Overrides text color to bright emerald with extra bold weight for emphasis",
      type: "restyle",
      params: { styles: { color: "#10B981", fontWeight: "700" } }
    },
    {
      label: "Warning Amber Accent",
      description: "Applies a warm amber color scheme to draw attention as a cautionary element",
      type: "restyle",
      params: { styles: { borderColor: "#F59E0B", color: "#FCD34D", backgroundColor: "rgba(245,158,11,0.05)" } }
    },
    {
      label: "Error Red Highlight",
      description: "Marks the component with a red error-state styling for critical visibility",
      type: "restyle",
      params: { styles: { borderColor: "#EF4444", color: "#FCA5A5", backgroundColor: "rgba(239,68,68,0.05)" } }
    },

    // ─── CSS Injection (Advanced) ───────────────────────────────────
    {
      label: "Suppress All Ads",
      description: "Injects CSS to aggressively hide advertising and promotional child elements",
      type: "injectCSS",
      params: { css: "[class*='ad'], [id*='ad'], [class*='promo'], [class*='sponsor'] { display: none !important; }" }
    },
    {
      label: "Force Scrollbar Hidden",
      description: "Hides scrollbars while keeping scroll functionality for a cleaner interface",
      type: "injectCSS",
      params: { css: "overflow: auto !important; scrollbar-width: none !important; -ms-overflow-style: none !important; &::-webkit-scrollbar { display: none !important; }" }
    },
    {
      label: "Smooth Hover Transition",
      description: "Adds a subtle scale-up and brightness boost on hover for interactive feel",
      type: "injectCSS",
      params: { css: "transition: all 0.2s ease !important; &:hover { transform: scale(1.02) !important; filter: brightness(1.1) !important; }" }
    },
    {
      label: "Natural Document Flow",
      description: "Removes sticky positioning so the component follows the page normally",
      type: "restyle",
      params: { styles: { position: "static", inset: "auto", zIndex: "auto" } }
    },
    {
      label: "Quiet the Color",
      description: "Reduces saturation to make vivid areas less distracting",
      type: "restyle",
      params: { styles: { filter: "saturate(0.55)" } }
    },
    {
      label: "Compact Padding",
      description: "Reduces inner spacing for a denser component",
      type: "restyle",
      params: { styles: { padding: "8px 12px" } }
    },
    {
      label: "Readable Line Length",
      description: "Limits the width of text-heavy content to improve scanning",
      type: "restyle",
      params: { styles: { maxWidth: "68ch", lineHeight: "1.65" } }
    },
  ]

  for (let i = 0; i < templates.length; i++) {
    const t = templates[i]
    options.push({
      id: `opt_${i + 1}`,
      label: t.label,
      description: t.description,
      op: {
        type: t.type,
        selector,
        params: t.params
      }
    })
  }

  return options
}

export async function generateAIOptions(
  componentType: ComponentType,
  selector: string,
  htmlExcerpt?: string
): Promise<GeneratedOption[]> {
  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) {
    // Use built-in presets when AI generation is not configured.
    return generateFallbackOptions(componentType, selector)
  }

  // System instructions ask for the full supported option set
  const systemPrompt = `You are the Shapeshift AI assistant. You generate visual interface transformation options for web components.
Your response MUST be a valid JSON array of objects representing options.
Each option must have:
- "label": A short, clear design description (e.g., "Monospace Code-style")
- "description": Explanation of what this option does
- "op": An object matching: { "type": "hide"|"restyle"|"injectCSS", "selector": "${selector}", "params": {} }
  - For "restyle": "params" must contain a "styles" object with standard CSS properties (camelCase, e.g. "backgroundColor")
  - For "injectCSS": "params" must contain a "css" string representing raw CSS rules
  - For "hide": "params" is empty

CRITICAL REQUIREMENT:
Generate exactly 35 distinct design options.
Respond ONLY with the JSON code block. No markdown explanation outside the JSON code block.`

  const prompt = `Generate design transformation options for component:
Type: ${componentType}
Selector: ${selector}
HTML Snippet: ${htmlExcerpt || "Not available"}
`

  try {
    const options = await callAnthropicAPI(apiKey, systemPrompt, prompt)
    if (options.length >= 25 && options.length <= 35) {
      return options
    }

    // Trigger one retry if option count is out of range
    console.warn(`AI returned ${options.length} options. Triggering single-retry logic...`)
    const retryPrompt = `${prompt}\n\nRETRY INSTRUCTION: You returned ${options.length} options. Generate exactly 35 distinct options.`
    const retryOptions = await callAnthropicAPI(apiKey, systemPrompt, retryPrompt)
    
    if (retryOptions.length >= 25 && retryOptions.length <= 35) {
      return retryOptions
    }

    throw new Error(`AI generated options count out of range after retry (${retryOptions.length})`)
  } catch (err) {
    console.error("AI Generation error, falling back to static presets:", err)
    return generateFallbackOptions(componentType, selector)
  }
}

async function callAnthropicAPI(apiKey: string, system: string, user: string): Promise<GeneratedOption[]> {
  const response = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": apiKey,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: "claude-3-5-sonnet-20240620",
      max_tokens: 4000,
      system,
      messages: [{ role: "user", content: user }],
    }),
  })

  if (!response.ok) {
    throw new Error(`Anthropic API error: ${response.statusText}`)
  }

  const data = await response.json()
  const contentText = data.content?.[0]?.text || ""
  
  // Clean markdown backticks if returned
  const cleanedText = contentText.replace(/```json/g, "").replace(/```/g, "").trim()
  const parsed: unknown = JSON.parse(cleanedText)

  if (!Array.isArray(parsed)) {
    throw new Error("AI returned malformed JSON (not an array)")
  }

  const items: unknown[] = parsed
  return items.map((item, index) => {
    if (typeof item !== "object" || item === null) {
      throw new Error(`AI option ${index + 1} is malformed`)
    }

    const option = item as Record<string, unknown>
    const op = option.op
    if (
      typeof option.label !== "string" ||
      typeof option.description !== "string" ||
      !isTransformOp(op)
    ) {
      throw new Error(`AI option ${index + 1} has invalid fields`)
    }

    return {
      id: `opt_ai_${index + 1}`,
      label: option.label,
      description: option.description,
      op,
    }
  })
}

function isTransformOp(value: unknown): value is TransformOp {
  if (typeof value !== "object" || value === null) return false

  const operation = value as Record<string, unknown>
  const operationTypes: TransformOp["type"][] = [
    "hide",
    "show",
    "move",
    "resize",
    "restyle",
    "injectCSS",
    "wrapAs",
    "reorder",
    "themeShift",
    "duplicateLayoutPattern",
  ]

  return (
    typeof operation.type === "string" &&
    operationTypes.includes(operation.type as TransformOp["type"]) &&
    typeof operation.selector === "string" &&
    typeof operation.params === "object" &&
    operation.params !== null &&
    !Array.isArray(operation.params)
  )
}
