"use client"

import { useEffect, useRef, useState, type ChangeEvent } from "react"
import { Camera, Check, FileImage, Loader2, RotateCcw, Upload } from "lucide-react"
import { createWorker } from "tesseract.js"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"

export interface RecognizedNutrition {
  productName: string
  servingSize: string
  energy: number
  protein: number
  totalFat: number
  saturatedFat: number
  transFat: number
  addedSugars: number
  sodium: number
  fiber: number
  calcium: number
  iron: number
  vitaminC: number
  vitaminA: number
  iodine: number
}

interface LabelOcrScannerProps {
  onRecognized: (nutrition: RecognizedNutrition) => void
}

const MAX_IMAGE_SIZE = 12 * 1024 * 1024

function findAmount(text: string, label: RegExp): number | null {
  const line = text.split(/\r?\n/).find((entry) => label.test(entry))
  if (!line) return null
  const match = line.match(/(-?\d+(?:[.,]\d+)?)/)
  if (!match) return null
  const amount = Number(match[1].replace(",", "."))
  return Number.isFinite(amount) ? Math.max(amount, 0) : null
}

function extractNutrition(text: string): RecognizedNutrition {
  const energyLine = text.split(/\r?\n/).find((line) => /\b(calories|energy)\b/i.test(line)) ?? ""
  const calorieMatch = energyLine.match(/(\d+(?:[.,]\d+)?)\s*(?:kcal|calories?)\b/i)
  const energyMatch = energyLine.match(/(\d+(?:[.,]\d+)?)/)
  const energy = calorieMatch
    ? Number(calorieMatch[1].replace(",", "."))
    : energyMatch
      ? Number(energyMatch[1].replace(",", ".")) / (/\bkj\b/i.test(energyLine) ? 4.184 : 1)
      : 0
  const servingLine = text.split(/\r?\n/).find((line) => /\bserving size\b/i.test(line)) ?? ""
  const servingSize = servingLine.replace(/^.*?serving size\s*:?\s*/i, "").trim().slice(0, 60)
  const productName = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .find((line) =>
      line.length > 2 &&
      line.length < 55 &&
      !/nutrition facts|per serving|serving size|%\s*daily|amount per|calories?|energy|protein|fat|sodium|fiber|carbohydrate|sugars?|calcium|iron|vitamin/i.test(line),
    )

  return {
    productName: productName ?? "Scanned food",
    servingSize: servingSize || "1 serving",
    energy: Number.isFinite(energy) ? Math.max(energy, 0) : 0,
    protein: findAmount(text, /^\s*protein\b/i) ?? 0,
    totalFat: findAmount(text, /^\s*(?:total\s+)?fat\b/i) ?? 0,
    saturatedFat: findAmount(text, /^\s*saturated\s+fat\b/i) ?? 0,
    transFat: findAmount(text, /^\s*trans\s+fat\b/i) ?? 0,
    addedSugars: findAmount(text, /^\s*(?:includes\s+)?(?:\d+(?:[.,]\d+)?\s*(?:g|mg)?\s*)?added\s+sugars?\b/i) ?? findAmount(text, /^\s*total\s+sugars?\b/i) ?? 0,
    sodium: findAmount(text, /^\s*sodium\b/i) ?? 0,
    fiber: findAmount(text, /^\s*(?:dietary\s+)?fiber\b/i) ?? 0,
    calcium: findAmount(text, /^\s*calcium\b/i) ?? 0,
    iron: findAmount(text, /^\s*iron\b/i) ?? 0,
    vitaminC: findAmount(text, /^\s*vitamin\s*c\b/i) ?? 0,
    vitaminA: findAmount(text, /^\s*vitamin\s*a\b/i) ?? 0,
    iodine: findAmount(text, /^\s*iodine\b/i) ?? 0,
  }
}

export function LabelOcrScanner({ onRecognized }: LabelOcrScannerProps) {
  const cameraInputRef = useRef<HTMLInputElement>(null)
  const uploadInputRef = useRef<HTMLInputElement>(null)
  const [isScanning, setIsScanning] = useState(false)
  const [progress, setProgress] = useState(0)
  const [scanError, setScanError] = useState<string | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)

  useEffect(() => {
    if (!imagePreview) return
    return () => URL.revokeObjectURL(imagePreview)
  }, [imagePreview])

  const scanImage = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ""
    if (!file) return

    setScanError(null)
    if (!file.type.startsWith("image/")) {
      setScanError("Choose an image file of the nutrition label.")
      return
    }
    if (file.size > MAX_IMAGE_SIZE) {
      setScanError("This image is larger than 12 MB. Choose a smaller photo and try again.")
      return
    }

    setImagePreview(URL.createObjectURL(file))
    setIsScanning(true)
    setProgress(0)
    let worker: Awaited<ReturnType<typeof createWorker>> | undefined

    try {
      worker = await createWorker("eng", 1, {
        logger: (message) => {
          if (message.status === "recognizing text") {
            setProgress(Math.round(message.progress * 100))
          }
        },
      })
      const result = await worker.recognize(file)
      const parsed = extractNutrition(result.data.text)
      if (!parsed.energy) {
        setScanError("We couldn't find a calorie or energy value. Try a sharper, well-lit photo or enter the label manually.")
        return
      }
      onRecognized(parsed)
    } catch {
      setScanError("The label couldn't be read. Try a clearer photo or enter the values manually.")
    } finally {
      await worker?.terminate()
      setIsScanning(false)
    }
  }

  return (
    <section className="flex flex-col gap-4" aria-labelledby="label-scan-heading">
      <div>
        <h3 id="label-scan-heading" className="text-lg font-semibold text-foreground">Scan a nutrition label</h3>
        <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
          Take a clear, straight-on photo. Text recognition runs in your browser; the image is not uploaded.
        </p>
      </div>

      <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed border-border bg-muted/40 p-5 text-center sm:p-8">
        {imagePreview ? (
          <img src={imagePreview} alt="Selected nutrition label" className="max-h-56 w-auto rounded-xl object-contain" />
        ) : (
          <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <FileImage className="size-7" aria-hidden="true" />
          </div>
        )}

        {isScanning ? (
          <div className="w-full max-w-sm" role="status" aria-live="polite">
            <p className="mb-2 flex items-center justify-center gap-2 text-sm font-medium text-foreground">
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              Reading label… {progress}%
            </p>
            <Progress value={progress} aria-label="Label recognition progress" />
          </div>
        ) : (
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button type="button" onClick={() => cameraInputRef.current?.click()}>
              <Camera data-icon="inline-start" />
              Take a photo
            </Button>
            <Button type="button" variant="outline" onClick={() => uploadInputRef.current?.click()}>
              <Upload data-icon="inline-start" />
              Upload image
            </Button>
          </div>
        )}

        <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" className="sr-only" onChange={scanImage} aria-label="Take a photo of the nutrition label" />
        <input ref={uploadInputRef} type="file" accept="image/*" className="sr-only" onChange={scanImage} aria-label="Upload an image of the nutrition label" />
      </div>

      {scanError && (
        <Alert variant="destructive">
          <AlertDescription>{scanError}</AlertDescription>
        </Alert>
      )}

      {!isScanning && imagePreview && !scanError && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3 text-sm">
          <span className="flex items-center gap-2 text-muted-foreground">
            <Check className="size-4 text-primary" aria-hidden="true" />
            Image ready to scan
          </span>
          <Button type="button" variant="ghost" size="sm" onClick={() => setImagePreview(null)}>
            <RotateCcw data-icon="inline-start" />
            Choose another
          </Button>
        </div>
      )}

      <p className="text-xs leading-relaxed text-muted-foreground">
        OCR can misread small print. Always check the extracted serving size and nutrient values against the package before analyzing.
      </p>
    </section>
  )
}
