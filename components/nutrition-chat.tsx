"use client"

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react"
import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport } from "ai/ui"
import { AlertCircle, Bot, Leaf, Loader2, RotateCcw, Send } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const STARTER_PROMPTS = [
  "Estimate macros for a meal",
  "Suggest a high-protein snack",
  "Give me a balanced lunch idea",
]

function getMessageText(message: { parts: Array<{ type: string; text?: string }> }) {
  return message.parts
    .filter((part) => part.type === "text")
    .map((part) => part.text ?? "")
    .join("")
}

function MessageText({ text }: { text: string }) {
  const normalized = text.replace(/^#{1,6}\s+/gm, "")
  return (
    <>
      {normalized.split(/(\*\*[^*\n]+\*\*)/g).map((part, index) =>
        part.startsWith("**") && part.endsWith("**") ? (
          <strong key={index} className="font-semibold">
            {part.slice(2, -2)}
          </strong>
        ) : (
          <span key={index}>{part}</span>
        ),
      )}
    </>
  )
}

interface NutritionChatProps {
  className?: string
  showHeader?: boolean
}

export function NutritionChat({ className, showHeader = true }: NutritionChatProps) {
  const [input, setInput] = useState("")
  const scrollRef = useRef<HTMLDivElement>(null)

  const transport = useMemo(() => new DefaultChatTransport({ api: "/api/chat" }), [])
  const { messages, sendMessage, status, error, regenerate, stop, clearError } = useChat({ transport })

  const isLoading = status === "submitted" || status === "streaming"
  const lastMessage = messages[messages.length - 1]
  const waitingForFirstToken =
    status === "submitted" || (status === "streaming" && lastMessage?.role === "assistant" && getMessageText(lastMessage).length === 0)

  useEffect(() => {
    const container = scrollRef.current
    if (!container) return
    container.scrollTo({ top: container.scrollHeight, behavior: "smooth" })
  }, [messages, status, error])

  const submitMessage = (text: string) => {
    const trimmed = text.trim()
    if (!trimmed || isLoading) return
    if (error) clearError()
    sendMessage({ text: trimmed })
    setInput("")
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    submitMessage(input)
  }

  const handleRetry = () => {
    clearError()
    regenerate()
  }

  return (
    <section
      aria-label="Nutrition chatbot"
      className={cn(
        "flex min-h-0 flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-soft",
        className ?? (showHeader ? "h-[32rem] sm:h-[36rem]" : "h-full"),
      )}
    >
      {showHeader && (
        <header className="flex items-center gap-3 border-b border-border px-4 py-3 sm:px-5">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Bot className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h2 className="text-sm font-semibold text-foreground">Nutrition chatbot</h2>
            <p className="text-xs text-muted-foreground">Meals, macros, swaps and labels — general guidance, not medical advice.</p>
          </div>
        </header>
      )}

      <div
        ref={scrollRef}
        role="log"
        aria-live="polite"
        aria-label="Conversation"
        className="min-h-0 flex-1 space-y-4 overflow-y-auto px-4 py-4 sm:px-5"
      >
        {messages.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-5 text-center">
            <span className="flex size-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <Leaf className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="max-w-sm space-y-1">
              <p className="text-sm font-semibold text-foreground">What can I help you eat today?</p>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Ask about meal ideas, macro estimates, ingredient swaps, or how to read a food label.
              </p>
            </div>
            <ul className="flex w-full max-w-sm flex-col gap-2">
              {STARTER_PROMPTS.map((prompt) => (
                <li key={prompt}>
                  <button
                    type="button"
                    onClick={() => submitMessage(prompt)}
                    disabled={isLoading}
                    className="w-full rounded-2xl border border-border bg-card px-4 py-3 text-left text-sm font-medium text-foreground transition-colors hover:border-primary/50 hover:bg-secondary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {prompt}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          messages.map((message) => {
            const text = getMessageText(message)
            if (!text) return null
            const isUser = message.role === "user"
            return (
              <div key={message.id} className={cn("flex gap-2", isUser ? "justify-end" : "justify-start")}>
                {!isUser && (
                  <span
                    aria-hidden="true"
                    className="mt-1 flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground"
                  >
                    <Bot className="h-3.5 w-3.5" />
                  </span>
                )}
                <div
                  className={cn(
                    "max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed",
                    isUser
                      ? "rounded-br-md bg-primary text-primary-foreground"
                      : "rounded-bl-md border border-border bg-secondary/50 text-foreground",
                  )}
                >
                  <MessageText text={text} />
                </div>
              </div>
            )
          })
        )}

        {waitingForFirstToken && (
          <div className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground"
            >
              <Bot className="h-3.5 w-3.5" />
            </span>
            <span className="flex items-center gap-1 rounded-2xl rounded-bl-md border border-border bg-muted px-3 py-2.5">
              <span className="sr-only">Chatbot is typing</span>
              {[0, 1, 2].map((dot) => (
                <span
                  key={dot}
                  aria-hidden="true"
                  className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground/70"
                  style={{ animationDelay: `${dot * 150}ms` }}
                />
              ))}
            </span>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="flex flex-col gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between"
          >
            <span className="flex items-start gap-2 text-foreground">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" aria-hidden="true" />
              Something went wrong while getting a response. Please try again.
            </span>
            <Button type="button" variant="outline" size="sm" onClick={handleRetry} className="shrink-0 rounded-full bg-background">
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Retry
            </Button>
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="border-t border-border bg-card px-3 py-3 sm:px-4">
        <div className="flex items-center gap-2 rounded-full border border-border bg-background p-1.5 pl-4 transition-colors focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20">
          <label htmlFor="nutrition-chat-input" className="sr-only">
            Ask the nutrition chatbot
          </label>
          <input
            id="nutrition-chat-input"
            type="text"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            onKeyDown={(event) => {
              if (event.key !== "Enter" || event.shiftKey) return
              if (event.nativeEvent.isComposing || event.keyCode === 229) return
              event.preventDefault()
              submitMessage(input)
            }}
            placeholder="Ask about meals, macros, swaps or food labels…"
            autoComplete="off"
            enterKeyHint="send"
            className="h-10 min-w-0 flex-1 bg-transparent text-sm text-foreground outline-none placeholder:text-muted-foreground focus-visible:outline-none"
          />
          {isLoading ? (
            <Button
              type="button"
              variant="outline"
              onClick={() => stop()}
              size="sm"
              className="h-10 shrink-0 rounded-xl px-3"
            >
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Stop
            </Button>
          ) : (
            <Button type="submit" size="sm" disabled={!input.trim()} className="h-10 shrink-0 rounded-full px-4 hover:bg-brand-hover">
              <Send className="h-4 w-4" aria-hidden="true" />
              Send
            </Button>
          )}
        </div>
      </form>
    </section>
  )
}
