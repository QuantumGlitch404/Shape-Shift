import { ComponentType, TransformOp } from "@shapeshift/shared-types"

export interface GeneratedOption {
  id: string
  label: string
  description: string
  op: TransformOp
}

// Default fallback generator providing 10-20 high-fidelity options per component type
export function generateFallbackOptions(componentType: ComponentType, selector: string): GeneratedOption[] {
  const options: GeneratedOption[] = []

  const templates: { label: string; description: string; type: string; params: Record<string, any> }[] = [
    {
      label: "Emerald Clean Outline",
      description: "Applies a crisp emerald border and removes redundant decoration",
      type: "restyle",
      params: { styles: { border: "1px solid #10B981", borderRadius: "0px", boxShadow: "none" } }
    },
    {
      label: "Stealth Dark Mode Override",
      description: "Forces a pure-black background with subtle dark-grey borders",
      type: "restyle",
      params: { styles: { backgroundColor: "#000000", color: "#E5E7EB", borderColor: "#262626" } }
    },
    {
      label: "Compact Typography Scale",
      description: "Reduces font sizes and line heights for maximum screen density",
      type: "restyle",
      params: { styles: { fontSize: "11px", lineHeight: "1.4", fontFamily: "monospace" } }
    },
    {
      label: "Hide Component",
      description: "Completely hides this component from the document flow",
      type: "hide",
      params: {}
    },
    {
      label: "Neon Alert State",
      description: "Gives the component a striking active emerald focus outline",
      type: "restyle",
      params: { styles: { outline: "2px solid #10B981", outlineOffset: "2px" } }
    },
    {
      label: "Terminal Monospace Mode",
      description: "Transforms all text to Geist Mono and matches system console theme",
      type: "restyle",
      params: { styles: { fontFamily: "monospace", color: "#10B981", backgroundColor: "#000000" } }
    },
    {
      label: "Suppress Ad Elements",
      description: "Hides child ads and promotional items from view",
      type: "injectCSS",
      params: { css: "display: none !important;" }
    },
    {
      label: "High-Contrast Accent",
      description: "Highlights with intense contrast using emerald text on black",
      type: "restyle",
      params: { styles: { color: "#10B981", fontWeight: "700" } }
    },
    {
      label: "Symmetrical Spacing Reset",
      description: "Sets all padding and margin to tight 8px grid values",
      type: "restyle",
      params: { styles: { padding: "8px", margin: "8px" } }
    },
    {
      label: "Double Grid Border",
      description: "Surrounds the element with double monochrome border strokes",
      type: "restyle",
      params: { styles: { border: "3px double #333" } }
    },
    {
      label: "Ghost Flat Display",
      description: "Removes solid backgrounds, making components inherit backdrop surface",
      type: "restyle",
      params: { styles: { background: "transparent", border: "1px dashed #333" } }
    },
    {
      label: "Dotted Outline Grid",
      description: "Applies a dotted utility alignment frame",
      type: "restyle",
      params: { styles: { outline: "1px dotted #444" } }
    }
  ]

  // Add custom tags and adjust lists to guarantee at least 12 distinct options (between 10 and 20)
  for (let i = 0; i < templates.length; i++) {
    const t = templates[i]
    options.push({
      id: `opt_${i + 1}`,
      label: `${t.label} (Preset ${i + 1})`,
      description: t.description,
      op: {
        type: t.type as any,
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
    // Return standard 10-20 list if AI keys are not configured
    return generateFallbackOptions(componentType, selector)
  }

  // System instructions strictly enforcing 10 to 20 options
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
You MUST generate between 10 and 20 distinct design options. No fewer than 10, no more than 20.
Respond ONLY with the JSON code block. No markdown explanation outside the JSON code block.`

  const prompt = `Generate design transformation options for component:
Type: ${componentType}
Selector: ${selector}
HTML Snippet: ${htmlExcerpt || "Not available"}
`

  try {
    const options = await callAnthropicAPI(apiKey, systemPrompt, prompt)
    if (options.length >= 10 && options.length <= 20) {
      return options
    }

    // Trigger one retry if option count is out of range
    console.warn(`AI returned ${options.length} options. Triggering single-retry logic...`)
    const retryPrompt = `${prompt}\n\nRETRY INSTRUCTION: You returned ${options.length} options. You MUST return between 10 and 20 options. Generate exactly 15 distinct options.`
    const retryOptions = await callAnthropicAPI(apiKey, systemPrompt, retryPrompt)
    
    if (retryOptions.length >= 10 && retryOptions.length <= 20) {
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
      max_tokens: 1500,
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
  const parsed = JSON.parse(cleanedText)

  if (!Array.isArray(parsed)) {
    throw new Error("AI returned malformed JSON (not an array)")
  }

  return parsed.map((item: any, index: number) => ({
    id: `opt_ai_${index + 1}`,
    label: item.label || `Option ${index + 1}`,
    description: item.description || "",
    op: item.op,
  }))
}
