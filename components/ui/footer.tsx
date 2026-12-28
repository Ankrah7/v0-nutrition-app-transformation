"use client"

import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { Instagram, Youtube, ShoppingBag, Globe, ExternalLink, Leaf } from "lucide-react"

export function Footer() {
  const pathname = usePathname()

  if (pathname?.startsWith("/auth") || pathname?.startsWith("/onboarding")) {
    return null
  }

  return (
    <footer className="gradient-primary text-white relative overflow-hidden">
      <div className="container-responsive relative z-10 pt-12 sm:pt-16 pb-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10 mb-10 sm:mb-12">
          <div className="space-y-4 sm:space-y-6 sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-3 sm:gap-4">
              <div className="relative">
                <div className="absolute inset-0 bg-white rounded-full blur-lg opacity-30"></div>
                <div className="relative bg-white p-2 sm:p-2.5 rounded-full shadow-large">
                  <Image
                    src="/logo.png"
                    alt="VitaVege Logo"
                    width={40}
                    height={40}
                    className="sm:w-12 sm:h-12 rounded-full"
                  />
                </div>
              </div>
              <div>
                <h3 className="font-bold text-xl sm:text-2xl">VitaVege</h3>
                <p className="text-green-100 text-sm sm:text-base font-medium">
                  Your Trusted Health & Wellness Partner
                </p>
              </div>
            </div>
            <p className="text-green-50 text-sm sm:text-base leading-relaxed max-w-sm">
              Plant-based tools, recipes, and tracking to help you eat well every day.
            </p>
          </div>

          <div className="space-y-4 sm:space-y-6">
            <h4 className="font-bold text-lg sm:text-xl text-green-50 flex items-center gap-2">
              <Leaf className="h-5 w-5" />
              Quick Links
            </h4>
            <ul className="space-y-2 sm:space-y-3 text-sm sm:text-base">
              {[
                { href: "https://vitavegehealth.org/resources/", label: "Resources" },
                { href: "https://www.youtube.com/watch?v=wCIU-W0XNzU&list=PLwXLXJViUUfjrtfXYKZqydshZ9O7CDyKy", label: "How To Use The Companion" },
                { href: "/faq", label: "Frequently Asked Questions" },
              ].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-green-100 hover:text-white transition-all duration-300 block py-1 hover:translate-x-1 group"
                  >
                    <span className="group-hover:underline">{item.label}</span>
                  </Link>
                </li>
              ))}
              <li>
                <Link
                  href="/recipes"
                  className="text-green-100 hover:text-white transition-all duration-300 block py-1 hover:translate-x-1 group"
                >
                  <span className="group-hover:underline">Recipes</span>
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-4 sm:space-y-6">
            <h4 className="font-bold text-lg sm:text-xl text-green-50">Resources</h4>
            <ul className="space-y-2 sm:space-y-3 text-sm sm:text-base">
              {[
                { href: "https://www.pcrm.org/good-nutrition/nutrition-for-clinicians", label: "Nutrition Education for Clinicians" },
                { href: "https://www.pcrm.org/good-nutrition/nutrition-for-clinicians/medical-students", label: "Nutrition Education for Medical Students" },
              ].map((item) => (
                <li key={item.href}>
                  <a
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-green-100 hover:text-white transition-all duration-300 block py-1 hover:translate-x-1 group"
                  >
                    <span className="group-hover:underline">{item.label}</span>
                  </a>
                </li>
              ))}
              <li>
                <a
                  href="https://vitavegehealth.org/shop/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-green-100 hover:text-white transition-all duration-300 flex items-center gap-2 py-1 hover:translate-x-1 group"
                >
                  <span className="group-hover:underline">Shop</span>
                  <ExternalLink className="h-3 w-3 group-hover:scale-110 transition-transform" />
                </a>
              </li>
            </ul>
          </div>

          <div className="space-y-4 sm:space-y-6">
            <h4 className="font-bold text-lg sm:text-xl text-green-50">Connect With Us</h4>
            <div className="flex flex-wrap gap-3 sm:gap-4 mb-4 sm:mb-6">
              {[
                {
                  href: "https://www.tiktok.com/@vitavegehealth",
                  icon: (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-white"
                    >
                      <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
                    </svg>
                  ),
                  label: "TikTok",
                  bgColor: "bg-black",
                },
                {
                  href: "https://youtube.com/@vitavegehealth",
                  icon: <Youtube className="h-5 w-5 text-white" />,
                  label: "YouTube",
                  bgColor: "bg-red-600",
                },
                {
                  href: "https://instagram.com/vitavegehealth",
                  icon: <Instagram className="h-5 w-5 text-white" />,
                  label: "Instagram",
                  bgColor: "bg-gradient-to-br from-purple-500 via-pink-500 to-orange-500",
                },
                {
                  href: "https://www.vitavegehealth.org",
                  icon: <Globe className="h-5 w-5 text-white" />,
                  label: "Website",
                  bgColor: "bg-blue-600",
                },
                {
                  href: "https://hoo.be/vitavegehealth",
                  icon: <span className="text-white font-bold text-sm">H</span>,
                  label: "Hoo.be",
                  bgColor: "bg-purple-600",
                },
              ].map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${social.bgColor} hover:scale-110 p-3 rounded-xl transition-all duration-300 mobile-btn shadow-medium hover:shadow-large group`}
                  aria-label={social.label}
                >
                  <div className="group-hover:rotate-12 transition-transform">{social.icon}</div>
                </a>
              ))}
            </div>
            <Link
              href="/vitavege-kitchen"
              className="inline-flex items-center gap-3 bg-white/20 hover:bg-white/30 px-4 sm:px-6 py-3 sm:py-4 rounded-xl text-sm sm:text-base font-semibold transition-all duration-300 mobile-btn shadow-medium hover:shadow-large hover:scale-105 group"
            >
              <ShoppingBag className="h-4 w-4 sm:h-5 sm:w-5 group-hover:scale-110 transition-transform" />
              <span>Order Healthy Meals</span>
            </Link>
          </div>
        </div>

        <div className="border-t border-green-400/30 pt-6 sm:pt-8 text-center">
          <p className="text-sm sm:text-base text-green-100 font-medium">
            © {new Date().getFullYear()} VitaVege Health. Your Trusted Health & Wellness Partner.
          </p>

          <p className="text-xs sm:text-sm text-green-200 mt-2 opacity-80">
            Empowering Healthier Lives Through Quality Healthcare & Plant-based Nutrition
          </p>

          <div className="flex flex-wrap items-center justify-center gap-4 mt-4 text-xs sm:text-sm text-green-100">
            <Link href="/privacy" className="hover:text-white hover:underline">
              Privacy Policy
            </Link>
            <span className="opacity-50">·</span>
            <Link href="/terms" className="hover:text-white hover:underline">
              Terms of Service
            </Link>
            <span className="opacity-50">·</span>
            <Link href="/delete-account" className="hover:text-white hover:underline">
              Delete Account
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
