import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ExternalLink, Bot, Sparkles, Plus } from "lucide-react"
import Link from "next/link"
import { NutritionChat } from "@/components/nutrition-chat"

export const metadata = {
  title: "AI Chat - VitaVege Health & Nutrition",
  description: "Chat with AI assistants for nutrition advice and health guidance",
}

export default function AIChatPage() {
  const chatOptions = [
    {
      name: "Medscape AI",
      description: "Medical Information and Healthcare Insights Powered by Medscape",
      url: "https://www.medscape.com/ai-search",
      icon: "🏥",
      color: "from-green-500 to-green-600",
      bgColor: "bg-green-50",
      iconColor: "text-green-600",
      features: ["Check Drug Info", "Review Treatment Options", "Work Up a Patient","Inteprete Lab Findings", "Summarize Recent Research"],
    },
    {
      name: "Moremi AI",
      description: "Your AI-powered Medical Assistant for Diagnosis, Treatment, and Medical Insights",
      url: "https://moremi.ai/",
      icon: "🤖",
      color: "from-emerald-500 to-emerald-600",
      bgColor: "bg-emerald-50",
      iconColor: "text-emerald-600",
      features: ["Medical Assistant Major Specialties", "Differential Diagnosis & Image Interpretation", "Treatment & Research"],
    },
  ]

  const futureOptions = [
    {
      name: "Coming Soon",
      description: "More AI assistants will be added to help you with nutrition questions",
      icon: "⭐",
      features: ["Plant-based specialist", "Nutrition calculator", "Meal recommendations"],
    },
  ]

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-green-100 relative overflow-hidden">
      {/* Decorative background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-32 h-32 bg-green-200/30 rounded-full blur-xl animate-float"></div>
        <div
          className="absolute top-40 right-20 w-24 h-24 bg-emerald-300/20 rounded-full blur-lg animate-float"
          style={{ animationDelay: "2s" }}
        ></div>
        <div
          className="absolute bottom-40 left-1/4 w-40 h-40 bg-green-100/40 rounded-full blur-2xl animate-float"
          style={{ animationDelay: "4s" }}
        ></div>
        <div
          className="absolute bottom-20 right-1/3 w-28 h-28 bg-emerald-200/30 rounded-full blur-xl animate-float"
          style={{ animationDelay: "1s" }}
        ></div>
      </div>

      {/* Main Content */}
      <section className="space-section relative z-10">
        <div className="container-responsive">
          {/* Header */}
          <div className="text-center mb-12 sm:mb-16 animate-fade-in max-w-3xl mx-auto px-4 sm:px-6">
            <div className="flex justify-center mb-6">
              <div className="p-3 bg-gradient-to-br from-green-400 to-emerald-500 rounded-2xl shadow-large">
                <Bot className="h-8 w-8 sm:h-10 sm:w-10 text-white" />
              </div>
            </div>
            <h1 className="text-headline text-green-800 mb-4 sm:mb-6">
              AI Health <span className="gradient-text">Assistant</span>
            </h1>
            <p className="text-responsive-base text-green-600 leading-relaxed">
              Get instant answers to your nutrition and health questions from trusted AI assistants. Choose your
              preferred source below.
            </p>
          </div>

          {/* Nutrition Assistant Chat */}
          <div className="mx-auto mb-12 sm:mb-16 max-w-3xl px-4 sm:px-6">
            <NutritionChat />
          </div>

          {/* Active Chat Options */}
          <div className="grid md:grid-cols-2 gap-6 sm:gap-8 mb-12 sm:mb-16 px-4 sm:px-6">
            {chatOptions.map((option, index) => (
              <div key={option.name} className="animate-scale-in" style={{ animationDelay: `${index * 0.1}s` }}>
                <Card className="card-enhanced card-hover group h-full overflow-hidden flex flex-col">
                  <div
                    className={`absolute inset-0 bg-gradient-to-br ${option.color} opacity-0 group-hover:opacity-5 transition-opacity duration-500`}
                  ></div>

                  <CardHeader className="spacing-responsive-sm relative">
                    <div className="flex items-start justify-between mb-4">
                      <div
                        className={`p-3 ${option.bgColor} rounded-xl group-hover:scale-110 transition-transform duration-300`}
                      >
                        <span className="text-3xl sm:text-4xl">{option.icon}</span>
                      </div>
                      <ExternalLink
                        className={`h-5 w-5 ${option.iconColor} opacity-0 group-hover:opacity-100 transition-opacity`}
                      />
                    </div>
                    <CardTitle className="text-responsive-sm text-green-800 group-hover:text-green-700 transition-colors">
                      {option.name}
                    </CardTitle>
                    <CardDescription className="text-responsive-xs font-medium">{option.description}</CardDescription>
                  </CardHeader>

                  <CardContent className="spacing-responsive-sm pt-0 relative flex-1 flex flex-col">
                    <div className="mb-6 flex-1">
                      <p className="text-sm text-gray-600 mb-4 font-medium">Key features:</p>
                      <ul className="space-y-2">
                        {option.features.map((feature) => (
                          <li key={feature} className="flex items-center gap-2 text-sm text-gray-600">
                            <span className="h-1.5 w-1.5 rounded-full bg-green-600"></span>
                            {feature}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <a href={option.url} target="_blank" rel="noopener noreferrer" className="w-full">
                      <Button className="btn-responsive w-full btn-primary group">
                        <span>Start Chat</span>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="ml-2 group-hover:translate-x-1 transition-transform"
                        >
                          <path d="m9 18 6-6-6-6" />
                        </svg>
                      </Button>
                    </a>
                  </CardContent>
                </Card>
              </div>
            ))}
          </div>

          {/* Future Options - Coming Soon */}
          <div className="mb-12 sm:mb-16 px-4 sm:px-6">
            <div className="text-center mb-8 animate-fade-in">
              <div className="inline-flex items-center gap-2 bg-gradient-to-r from-green-100 to-emerald-100 px-4 py-2 rounded-full mb-4">
                <Plus className="h-4 w-4 text-green-600" />
                <span className="text-sm font-medium text-green-700">Coming Soon</span>
              </div>
              <h2 className="text-title text-green-800">More AI Assistants</h2>
              <p className="text-responsive-base text-green-600 max-w-2xl mx-auto mt-2 px-4">
                We're working on specialized AI assistants tailored for plant-based nutrition
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6 sm:gap-8">
              {futureOptions.map((option, index) => (
                <div key={index} className="animate-scale-in" style={{ animationDelay: `${(index + 2) * 0.1}s` }}>
                  <Card className="card-enhanced h-full overflow-hidden border-2 border-dashed border-green-200 opacity-60">
                    <CardHeader className="spacing-responsive-sm">
                      <div className="flex items-start justify-between mb-4">
                        <div className="p-3 bg-gradient-to-br from-green-100 to-emerald-100 rounded-xl">
                          <span className="text-3xl sm:text-4xl">{option.icon}</span>
                        </div>
                      </div>
                      <CardTitle className="text-responsive-sm text-green-700">{option.name}</CardTitle>
                      <CardDescription className="text-responsive-xs">{option.description}</CardDescription>
                    </CardHeader>

                    <CardContent className="spacing-responsive-sm pt-0">
                      <div>
                        <p className="text-sm text-gray-600 mb-4 font-medium">Planned features:</p>
                        <ul className="space-y-2">
                          {option.features.map((feature) => (
                            <li key={feature} className="flex items-center gap-2 text-sm text-gray-500">
                              <span className="h-1.5 w-1.5 rounded-full bg-green-400"></span>
                              {feature}
                            </li>
                          ))}
                        </ul>
                      </div>

                      <Button
                        className="btn-responsive w-full mt-6 bg-gray-200 text-gray-500 hover:bg-gray-200 cursor-not-allowed"
                        disabled
                      >
                        <Sparkles className="mr-2 h-4 w-4" />
                        Coming Soon
                      </Button>
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>
          </div>

          {/* Info Section */}
          <div className="bg-white rounded-2xl shadow-soft p-6 sm:p-8 animate-slide-up border border-green-100 mx-4 sm:mx-6 mb-8">
            <div className="max-w-2xl mx-auto">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-shrink-0">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <Sparkles className="h-6 w-6 text-green-600" />
                  </div>
                </div>
                <div className="flex-1">
                  <h3 className="text-title text-green-800 mb-2">About Our AI Assistants</h3>
                  <p className="text-responsive-base text-green-600 leading-relaxed">
                    These AI-powered tools provide quick access to health information and personalized guidance. Always
                    consult with a qualified healthcare provider for medical advice specific to your individual needs.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Back to Home */}
          <div className="text-center mb-8 animate-fade-in">
            <Link href="/">
              <Button className="btn-responsive btn-secondary">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="mr-2 group-hover:-translate-x-1 transition-transform"
                >
                  <path d="m15 18-6-6 6-6" />
                </svg>
                Back to Home
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
