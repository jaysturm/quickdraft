import Link from "next/link";

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-slate-900 text-slate-100">
      <nav className="border-b border-slate-800 px-6 py-4">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-amber-400">✍️</span>
          <span className="font-bold">QuickDraft</span>
        </Link>
      </nav>
      <div className="max-w-2xl mx-auto px-6 py-12">
        <h1 className="text-3xl font-bold mb-6">Privacy Policy</h1>
        <div className="prose prose-invert prose-sm max-w-none text-slate-300 space-y-4">
          <p>Last updated: March 2026</p>
          <p>QuickDraft collects your email address for authentication and the text you highlight for email generation. We do not sell your data.</p>
          <p>Selected text and page context are sent to our servers and to Anthropic&apos;s API to generate email drafts. Drafts are stored to track usage limits.</p>
          <p>You can request deletion of your data by emailing <a href="mailto:hello@getquickdraft.com" className="text-amber-400">hello@getquickdraft.com</a></p>
        </div>
      </div>
    </div>
  );
}
