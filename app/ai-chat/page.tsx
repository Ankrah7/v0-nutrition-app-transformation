import { NutritionChat } from "@/components/nutrition-chat"

export const metadata = {
  title: "Nutrition Chatbot - VitaVege Health & Nutrition",
  description: "Ask for meal ideas, rough macro estimates, ingredient swaps and help reading a food label.",
}

export default function AIChatPage() {
  return (
    <div className="bg-background">
      <div className="container mx-auto max-w-3xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
        <header className="mb-5 max-w-2xl">
          <p className="text-sm font-semibold text-primary">Nutrition chatbot</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground text-balance sm:text-3xl">
            Questions about what you eat? Ask away.
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground text-pretty sm:text-base">
            Get meal ideas, rough macro estimates, ingredient swaps and help reading a food label. General guidance,
            not medical advice.
          </p>
        </header>

        <NutritionChat className="h-[min(60dvh,40rem)] min-h-[22rem]" />
      </div>
    </div>
  )
}
