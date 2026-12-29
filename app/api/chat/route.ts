import { convertToModelMessages, streamText, type UIMessage } from "ai"

// Vercel AI Gateway model reference. Swap this string to change the model.
const CHAT_MODEL = "openai/gpt-4o-mini"

const SYSTEM_PROMPT = `You are a practical, evidence-based nutrition assistant for VitaVege, a plant-based nutrition app.

Help people with:
- Meal ideas and simple recipes
- Rough calorie and macro estimates (state your assumptions and portions)
- Ingredient swaps and healthier substitutions
- Reading and interpreting food labels and nutrition facts panels

Keep answers concise, specific, and easy to act on. Ask a brief clarifying question when a request is missing essential details such as portion size or goals. Prefer whole-food, plant-forward suggestions when they fit the request, but stay practical to the person's preferences.

Format replies as plain text with short paragraphs and simple hyphen bullets. Do not use Markdown formatting such as bold asterisks, headings, or tables.

Always make clear that your responses are general nutrition guidance, not medical advice. Recommend a qualified clinician or dietitian for individual medical conditions, pregnancy, allergies, or eating disorders.`

export const maxDuration = 30

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null)
    const messages: unknown = body?.messages

    if (!Array.isArray(messages) || messages.length === 0) {
      return Response.json({ error: "Messages are required." }, { status: 400 })
    }

    const result = streamText({
      model: CHAT_MODEL,
      instructions: SYSTEM_PROMPT,
      messages: await convertToModelMessages(messages as UIMessage[]),
    })

    return result.toUIMessageStreamResponse({
      onError: () => "Something went wrong while generating a response. Please try again.",
    })
  } catch (error) {
    console.error("[nutrition-chat] request failed:", error)
    return Response.json({ error: "Something went wrong. Please try again." }, { status: 500 })
  }
}
