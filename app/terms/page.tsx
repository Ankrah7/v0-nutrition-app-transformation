import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = {
  title: "Terms of Service | VitaVege Health",
  description:
    "Terms of Service governing use of the VitaVege Health Companion mobile app, web companion, and VitaVege Kitchen orders.",
}

const LAST_UPDATED = "December 28, 2026"

export default function TermsOfServicePage() {
  return (
    <div className="container-responsive py-10 sm:py-14 max-w-3xl mx-auto">
      <div className="space-y-2 border-b border-border pb-6 mb-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
          Legal · VitaVege Health
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">Terms of Service</h1>
        <p className="text-sm text-muted-foreground">Last updated: {LAST_UPDATED}</p>
      </div>

      <div className="space-y-8 text-sm sm:text-base leading-relaxed text-foreground/90">
        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-foreground">1. Acceptance of Terms</h2>
          <p>
            By accessing or using the <strong>VitaVege Health Companion</strong> mobile application or{" "}
            <strong>companion.vitavegehealth.org</strong> (the &ldquo;Services&rdquo;), you agree to these Terms of
            Service and our{" "}
            <Link href="/privacy" className="text-emerald-700 dark:text-emerald-400 underline font-medium">
              Privacy Policy
            </Link>
            . If you do not agree, please discontinue use of the Services.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-foreground">2. Health &amp; Medical Disclaimer</h2>
          <p>
            All recipes, meal plans, Daily Dozen checklists, fiber and hydration trackers, nutrition calculators, and
            educational content provided by VitaVege Health are for <strong>general informational and wellness
            purposes only</strong>. They do not constitute medical advice, clinical diagnosis, or medical treatment.
          </p>
          <p>
            Always consult a qualified physician, registered dietitian, or other licensed healthcare provider before
            making changes to your diet, supplements, or health regimen — particularly if you are pregnant, nursing,
            have food allergies, or manage a medical condition.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-foreground">3. User Accounts</h2>
          <ul className="list-disc pl-6 space-y-2">
            <li>You are responsible for keeping your login credentials confidential and accurate.</li>
            <li>You agree not to misuse the Services, attempt unauthorized access, or interfere with other users.</li>
            <li>
              You may permanently delete your account at any time in-app or via our{" "}
              <Link href="/delete-account" className="text-emerald-700 dark:text-emerald-400 underline font-medium">
                Account Deletion page
              </Link>
              .
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-foreground">4. VitaVege Kitchen Orders &amp; Payments</h2>
          <ul className="list-disc pl-6 space-y-2">
            <li>
              <strong>Pricing &amp; Availability:</strong> Menu prices are listed in Ghanaian Cedis (GHS) and may change
              without prior notice. Item availability is subject to kitchen stock.
            </li>
            <li>
              <strong>Payments:</strong> Orders may be paid via Cash on Delivery or online via Paystack (Card or Mobile
              Money). Online payments are confirmed once Paystack notifies our system.
            </li>
            <li>
              <strong>Delivery &amp; Pickup:</strong> Please provide an accurate phone number and delivery address (or
              select pickup at Komfo Anokye Teaching Hospital (KATH)).
            </li>
            <li>
              <strong>Cancellations &amp; Refunds:</strong> Unpaid pending orders may be cancelled from Order History.
              Once an order is paid or being prepared, please contact our support team for assistance with cancellations
              or refund requests.
            </li>
            <li>
              <strong>Allergens:</strong> Please review ingredients and notify us of severe allergies in your order
              notes; meals are prepared in a kitchen that handles nuts, soy, sesame, and gluten.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-foreground">5. Intellectual Property</h2>
          <p>
            All trademarks, logos, app designs, curated content, and original materials are owned by VitaVege Health or
            its licensors. You may use the Services for personal, non-commercial purposes only.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-foreground">6. Limitation of Liability</h2>
          <p>
            To the fullest extent permitted by law, the Services are provided &ldquo;as is&rdquo; without warranties of
            any kind, and VitaVege Health is not liable for any indirect, incidental, or consequential damages arising
            from your use of the Services.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-foreground">7. Changes &amp; Contact</h2>
          <p>
            We may update these Terms from time to time by posting a revised version on this page. For questions or
            support, reach us at{" "}
            <a href="mailto:support@vitavegehealth.org" className="text-emerald-700 dark:text-emerald-400 underline">
              support@vitavegehealth.org
            </a>{" "}
            or WhatsApp{" "}
            <a
              href="https://wa.me/233548476938"
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-700 dark:text-emerald-400 underline"
            >
              +233 54 847 6938
            </a>
            .
          </p>
        </section>
      </div>
    </div>
  )
}
