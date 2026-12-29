import type { Metadata } from "next"

export const metadata: Metadata = {
  title: "Nutrition Scanner | VitaVege",
  description: "Scan or search packaged foods, review nutrition facts per serving, and compare nutrients with your daily targets.",
}

export default function NutritionScannerLayout({ children }: { children: React.ReactNode }) {
  return children
}
