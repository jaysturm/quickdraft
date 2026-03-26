import Link from "next/link";

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-slate-900 text-slate-100">
      <nav className="border-b border-slate-800 px-6 py-4">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-amber-400">✍️</span>
          <span className="font-bold">QuickDraft</span>
        </Link>
      </nav>
      <div className="max-w-2xl mx-auto px-6 py-12">
        <h1 className="text-3xl font-bold mb-6">Terms of Service</h1>
        <div className="prose prose-invert prose-sm max-w-none text-slate-300 space-y-4">
          <p>Last updated: March 2026</p>
          <p>By using QuickDraft, you agree to these terms. QuickDraft is provided as-is. We reserve the right to modify the service and pricing with notice. Free tier is limited to 20 drafts per month.</p>
          <p>You are responsible for the content you create with QuickDraft. Do not use the service for spam, phishing, or other harmful purposes.</p>
          <p>Questions? <a href="mailto:hello@getquickdraft.com" className="text-amber-400">hello@getquickdraft.com</a></p>
        </div>
      </div>
    </div>
  );
}
