import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = {
  title: "Privacy Policy | VitaVege Health",
  description:
    "How VitaVege Health collects, uses, stores, and deletes personal data across the VitaVege Health Companion mobile app and website.",
}

const LAST_UPDATED = "December 28, 2026"

export default function PrivacyPolicyPage() {
  return (
    <div className="container-responsive py-10 sm:py-14 max-w-3xl mx-auto">
      <div className="space-y-2 border-b border-border pb-6 mb-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
          Legal · VitaVege Health
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">Privacy Policy</h1>
        <p className="text-sm text-muted-foreground">Last updated: {LAST_UPDATED}</p>
      </div>

      <div className="space-y-8 text-sm sm:text-base leading-relaxed text-foreground/90">
        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-foreground">1. Who We Are</h2>
          <p>
            VitaVege Health (&ldquo;VitaVege&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;, or &ldquo;our&rdquo;) operates
            the <strong>VitaVege Health Companion</strong> mobile application (iOS and Android) and the web application
            at <strong>companion.vitavegehealth.org</strong> (together, the &ldquo;Services&rdquo;). This Privacy Policy
            explains what information we collect, why we collect it, how we protect it, and your rights to access or
            delete it.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-foreground">2. Information We Collect</h2>
          <p>We only collect information needed to provide the features you choose to use:</p>
          <ul className="list-disc pl-6 space-y-2">
            <li>
              <strong>Account &amp; Profile Information:</strong> Email address, username, optional display name, and
              authentication identifiers when you register with email/password or Google Sign-In. You can also browse
              recipes and place guest orders without creating a full account.
            </li>
            <li>
              <strong>Nutrition &amp; Wellness Data:</strong> Dietary preferences, allergens, health goals, daily
              nutrition targets, saved meal plans, grocery lists, recipe favorites, and Daily Dozen, fiber, and
              hydration logs that you choose to enter.
            </li>
            <li>
              <strong>Order &amp; Delivery Information:</strong> Full name, phone number, delivery address, delivery
              notes, promo codes, and order history when you order meals from VitaVege Kitchen.
            </li>
            <li>
              <strong>Payment Processing:</strong> Online payments (Card and Mobile Money) are processed directly by{" "}
              <strong>Paystack</strong>. We do not store your full card number or Mobile Money PIN on our servers — we
              only store payment status and transaction references needed to fulfill your order.
            </li>
            <li>
              <strong>Notification Preferences &amp; Device Tokens:</strong> If you enable push notifications, we store
              your device&apos;s Expo/FCM/APNs push token so we can send order-status updates.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-foreground">3. How We Use Your Information</h2>
          <ul className="list-disc pl-6 space-y-2">
            <li>Provide, sync, and personalize your nutrition trackers, meal plans, grocery lists, and saved recipes.</li>
            <li>Process, prepare, deliver, and provide receipts and status updates for VitaVege Kitchen orders.</li>
            <li>Send account emails (email confirmation, password reset) and optional meal/order reminders you enable.</li>
            <li>Maintain service reliability, prevent fraud, and comply with legal obligations.</li>
          </ul>
          <p>
            <strong>We do not sell your personal data</strong>, and we do not use your data for cross-app advertising or
            third-party ad tracking.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-foreground">4. Service Providers</h2>
          <p>We rely on trusted infrastructure providers to run the Services securely:</p>
          <ul className="list-disc pl-6 space-y-2">
            <li>
              <strong>Supabase:</strong> Authentication and database storage (encrypted in transit via HTTPS/TLS and
              protected with Row Level Security).
            </li>
            <li>
              <strong>Paystack:</strong> Card and Mobile Money payment processing for VitaVege Kitchen orders.
            </li>
            <li>
              <strong>Expo, Apple APNs, and Google FCM:</strong> Delivery of opt-in push notifications on iOS and
              Android devices.
            </li>
            <li>
              <strong>Google OAuth:</strong> Optional single sign-on if you choose &ldquo;Continue with Google&rdquo;.
            </li>
          </ul>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-foreground">5. Health &amp; Wellness Notice</h2>
          <p>
            VitaVege Health Companion is an educational nutrition and wellness tool. It is not a medical device and does
            not provide medical advice, diagnosis, or treatment. Always consult a qualified healthcare professional
            before making medical or significant dietary changes.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-foreground">6. Data Retention &amp; Account Deletion</h2>
          <p>
            We keep your account and wellness data for as long as your account remains active. You can permanently
            delete your account at any time inside the mobile app (
            <strong>Profile → Manage account settings → Profile → Delete my account</strong>) or by visiting our{" "}
            <Link href="/delete-account" className="text-emerald-700 dark:text-emerald-400 underline font-medium">
              Account Deletion page
            </Link>
            .
          </p>
          <p>
            When you delete your account, your authentication record, profile, preferences, saved meal plans, grocery
            lists, favorites, nutrition goals, Daily Dozen/fiber/hydration logs, and push device tokens are permanently
            deleted. Historical VitaVege Kitchen order records may be retained in anonymized form (with your user
            account link removed) solely for financial accounting and legal record-keeping.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-foreground">7. Children&apos;s Privacy</h2>
          <p>
            The Services are not directed to children under 13, and we do not knowingly collect personal information from
            children under 13. If you believe a child has provided personal data to us, please contact us so we can
            remove it.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-foreground">8. Contact Us</h2>
          <p>If you have questions about this Privacy Policy or your data, contact us:</p>
          <ul className="list-disc pl-6 space-y-1">
            <li>
              <strong>Email:</strong>{" "}
              <a
                href="mailto:support@vitavegehealth.org"
                className="text-emerald-700 dark:text-emerald-400 underline"
              >
                support@vitavegehealth.org
              </a>
            </li>
            <li>
              <strong>WhatsApp Support:</strong>{" "}
              <a
                href="https://wa.me/233548476938"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-700 dark:text-emerald-400 underline"
              >
                +233 54 847 6938
              </a>
            </li>
            <li>
              <strong>Website:</strong>{" "}
              <a
                href="https://www.vitavegehealth.org"
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-700 dark:text-emerald-400 underline"
              >
                www.vitavegehealth.org
              </a>
            </li>
          </ul>
        </section>
      </div>
    </div>
  )
}
