"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { ExternalLink, Bot } from "lucide-react"

interface ChatOption {
  name: string
  description: string
  url: string
  icon: string
  color: string
  features: string[]
}

interface ChatbotSelectorProps {
  chatOptions?: ChatOption[]
}

export function ChatbotSelector({ chatOptions }: ChatbotSelectorProps) {
  const [selectedChat, setSelectedChat] = useState<ChatOption | null>(null)
  const [isOpen, setIsOpen] = useState(false)

  const defaultOptions: ChatOption[] = [
    {
      name: "Medscape AI",
      description: "Medical information and healthcare insights",
      url: "https://www.medscape.com/ai-search",
      icon: "🏥",
      color: "from-green-500 to-green-600",
      features: ["Medical expertise", "Healthcare guidance", "Evidence-based"],
    },
    {
      name: "Moremi AI",
      description: "Personalized AI assistant for health queries",
      url: "https://moremi.ai/",
      icon: "🤖",
      color: "from-emerald-500 to-emerald-600",
      features: ["Personalized responses", "Wellness focused", "Quick answers"],
    },
  ]

  const options = chatOptions || defaultOptions

  const handleSelect = (option: ChatOption) => {
    setSelectedChat(option)
    setIsOpen(true)
  }

  return (
    <>
      <div className="grid md:grid-cols-2 gap-6">
        {options.map((option) => (
          <Card
            key={option.name}
            className="card-enhanced card-hover group cursor-pointer"
            onClick={() => handleSelect(option)}
          >
            <CardHeader className="spacing-responsive-sm">
              <div className="flex items-start justify-between mb-4">
                <span className="text-3xl">{option.icon}</span>
                <ExternalLink className="h-5 w-5 text-gray-400 group-hover:text-green-600 transition-colors" />
              </div>
              <CardTitle className="text-responsive-sm text-green-800">{option.name}</CardTitle>
              <CardDescription className="text-responsive-xs">{option.description}</CardDescription>
            </CardHeader>
            <CardContent className="spacing-responsive-sm pt-0">
              <ul className="space-y-2 mb-4">
                {option.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-2 text-sm text-gray-600">
                    <span className="h-1.5 w-1.5 rounded-full bg-green-600"></span>
                    {feature}
                  </li>
                ))}
              </ul>
              <Button className="w-full btn-primary btn-responsive">Open Chat</Button>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Bot className="h-5 w-5 text-green-600" />
              Open {selectedChat?.name}?
            </DialogTitle>
            <DialogDescription>{selectedChat?.description}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-gray-600">You'll be redirected to {selectedChat?.name} in a new window.</p>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setIsOpen(false)}>
                Cancel
              </Button>
              <a href={selectedChat?.url} target="_blank" rel="noopener noreferrer" className="flex-1">
                <Button className="w-full btn-primary">
                  <ExternalLink className="mr-2 h-4 w-4" />
                  Open in New Tab
                </Button>
              </a>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}
