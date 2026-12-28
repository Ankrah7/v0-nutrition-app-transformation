import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = {
  title: "Delete Your Account | VitaVege Health Companion",
  description:
    "How to permanently delete your VitaVege Health Companion account and associated personal data in the mobile app or on the web.",
}

export default function DeleteAccountPage() {
  return (
    <div className="container-responsive py-10 sm:py-14 max-w-3xl mx-auto">
      <div className="space-y-2 border-b border-border pb-6 mb-8">
        <p className="text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-400">
          VitaVege Health · VitaVege Health Companion
        </p>
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
          Delete Your Account &amp; Data
        </h1>
        <p className="text-sm text-muted-foreground">
          You can permanently delete your VitaVege Health Companion account at any time — directly in the mobile app,
          on the web, or by emailing our support team.
        </p>
      </div>

      <div className="space-y-8 text-sm sm:text-base leading-relaxed text-foreground/90">
        <section className="rounded-xl border border-border bg-card p-6 space-y-4">
          <h2 className="text-xl font-semibold text-foreground">Option 1: Delete Directly in the Mobile App (Immediate)</h2>
          <ol className="list-decimal pl-6 space-y-2">
            <li>Open the <strong>VitaVege Health Companion</strong> app and sign in to your account.</li>
            <li>Tap the <strong>Profile</strong> tab in the bottom navigation bar.</li>
            <li>Tap <strong>Manage account settings</strong>.</li>
            <li>In the <strong>Profile</strong> tab, scroll to the <strong>Delete account</strong> section.</li>
            <li>Type <strong>DELETE</strong> in the confirmation field and tap <strong>Delete my account</strong>.</li>
          </ol>
        </section>

        <section className="rounded-xl border border-border bg-card p-6 space-y-4">
          <h2 className="text-xl font-semibold text-foreground">Option 2: Delete on the Web (Immediate)</h2>
          <p>
            Sign in to your account on the web companion and use the account deletion control in Account Settings:
          </p>
          <div>
            <Link
              href="/account"
              className="inline-flex items-center justify-center rounded-lg bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition-colors"
            >
              Go to Account Settings
            </Link>
          </div>
        </section>

        <section className="rounded-xl border border-border bg-card p-6 space-y-4">
          <h2 className="text-xl font-semibold text-foreground">Option 3: Request Deletion Without Signing In</h2>
          <p>
            If you no longer have access to the app or cannot sign in, email{" "}
            <a
              href="mailto:support@vitavegehealth.org?subject=Account%20Deletion%20Request%20-%20VitaVege%20Health%20Companion"
              className="text-emerald-700 dark:text-emerald-400 underline font-medium"
            >
              support@vitavegehealth.org
            </a>{" "}
            from the email address associated with your account with the subject{" "}
            <strong>&ldquo;Account Deletion Request&rdquo;</strong>. We verify ownership and process manual deletion
            requests within <strong>7 days</strong>.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold text-foreground">What Data Is Deleted vs. Retained</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl border border-border bg-card p-5 space-y-2">
              <h3 className="font-semibold text-foreground">Permanently Deleted Immediately</h3>
              <ul className="list-disc pl-5 space-y-1 text-sm text-muted-foreground">
                <li>Authentication account &amp; login credentials</li>
                <li>User profile (username, display name)</li>
                <li>Dietary preferences, allergens, health goals &amp; saved delivery defaults</li>
                <li>Saved meal plans, grocery lists &amp; recipe favorites</li>
                <li>Nutrition goals, Daily Dozen, fiber &amp; hydration logs</li>
                <li>Registered mobile push notification device tokens</li>
              </ul>
            </div>
            <div className="rounded-xl border border-border bg-card p-5 space-y-2">
              <h3 className="font-semibold text-foreground">Retained in Anonymized Form</h3>
              <p className="text-sm text-muted-foreground">
                Historical VitaVege Kitchen transaction and order records are detached from your account (your{" "}
                <code className="text-xs">user_id</code> link is cleared) and retained solely for accounting, tax, and
                legal compliance obligations. They are no longer linked to an active account.
              </p>
            </div>
          </div>
        </section>

        <p className="text-xs text-muted-foreground pt-2">
          Related:{" "}
          <Link href="/privacy" className="underline hover:text-foreground">
            Privacy Policy
          </Link>{" "}
          ·{" "}
          <Link href="/terms" className="underline hover:text-foreground">
            Terms of Service
          </Link>
        </p>
      </div>
    </div>
  )
}
