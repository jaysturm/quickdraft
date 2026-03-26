import Link from "next/link";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-slate-900 text-slate-100">
      {/* Nav */}
      <nav className="border-b border-slate-800 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-amber-400 text-xl">✍️</span>
            <span className="font-bold text-lg">QuickDraft</span>
          </div>
          <div className="flex items-center gap-6">
            <a href="#pricing" className="text-slate-400 hover:text-white text-sm transition">Pricing</a>
            <Link href="/login" className="text-slate-400 hover:text-white text-sm transition">Sign In</Link>
            <Link
              href="/signup"
              className="bg-amber-500 hover:bg-amber-400 text-slate-900 font-semibold text-sm px-4 py-2 rounded-lg transition"
            >
              Get Started Free
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-4xl mx-auto text-center px-6 pt-20 pb-16">
        <div className="inline-flex items-center gap-2 bg-slate-800 border border-slate-700 rounded-full px-4 py-1.5 text-sm text-slate-300 mb-6">
          <span className="text-amber-400">✨</span>
          Powered by Claude AI
        </div>
        <h1 className="text-5xl font-bold leading-tight mb-6">
          Draft any email in{" "}
          <span className="text-amber-400">2 seconds</span>
        </h1>
        <p className="text-xl text-slate-400 mb-10 max-w-2xl mx-auto">
          Highlight text on any webpage — LinkedIn profiles, articles, company sites —
          right-click and get a polished email draft instantly.
        </p>
        <div className="flex items-center justify-center gap-4">
          <a
            href="#install"
            className="bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold px-8 py-3.5 rounded-xl text-lg transition flex items-center gap-2"
          >
            <span>Add to Chrome — Free</span>
            <span>→</span>
          </a>
          <Link href="/login" className="text-slate-400 hover:text-white text-sm transition px-4 py-3">
            Sign in →
          </Link>
        </div>
        <p className="text-slate-500 text-sm mt-4">20 free drafts/month. No credit card required.</p>
      </section>

      {/* How it works */}
      <section className="max-w-5xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold text-center mb-12">How it works</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[
            { step: "1", icon: "🖱️", title: "Highlight any text", desc: "Select text on any webpage — a LinkedIn profile, an article, a company about page, anywhere." },
            { step: "2", icon: "📋", title: "Right-click → Draft Email", desc: 'Click "✍️ Draft Email with QuickDraft" in the context menu. Takes less than a second.' },
            { step: "3", icon: "📧", title: "Copy and send", desc: "Edit the draft if needed, copy it, and open directly in Gmail. Done." },
          ].map(({ step, icon, title, desc }) => (
            <div key={step} className="bg-slate-800 rounded-2xl p-6 border border-slate-700">
              <div className="w-10 h-10 bg-amber-500/20 rounded-xl flex items-center justify-center text-xl mb-4">
                {icon}
              </div>
              <div className="text-amber-400 text-xs font-bold uppercase tracking-widest mb-2">Step {step}</div>
              <h3 className="font-semibold text-lg mb-2">{title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Use cases */}
      <section className="bg-slate-800/50 py-16 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-4">Works everywhere</h2>
          <p className="text-slate-400 text-center mb-10">QuickDraft adapts to the context of any page</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { icon: "💼", label: "LinkedIn Profiles", desc: "Cold outreach in seconds" },
              { icon: "📰", label: "Articles & Blogs", desc: "Follow-up or feedback" },
              { icon: "🏢", label: "Company Sites", desc: "Sales and partnership emails" },
              { icon: "🌐", label: "Any Website", desc: "Works everywhere" },
            ].map(({ icon, label, desc }) => (
              <div key={label} className="bg-slate-800 rounded-xl p-4 border border-slate-700 text-center">
                <div className="text-2xl mb-2">{icon}</div>
                <div className="font-medium text-sm mb-1">{label}</div>
                <div className="text-slate-500 text-xs">{desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="max-w-5xl mx-auto px-6 py-16">
        <h2 className="text-3xl font-bold text-center mb-4">Simple pricing</h2>
        <p className="text-slate-400 text-center mb-12">Start free. Upgrade when you need more.</p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              name: "Free",
              price: "$0",
              period: "forever",
              features: ["20 drafts/month", "All tone options", "Gmail integration", "Works on all sites"],
              cta: "Get Started",
              href: "/signup",
              highlighted: false,
            },
            {
              name: "Pro",
              price: "$12",
              period: "/month",
              features: ["Unlimited drafts", "Claude Sonnet (smarter AI)", "Priority support", "Usage analytics", "Custom sender profile"],
              cta: "Start Pro Trial",
              href: "/signup?plan=pro",
              highlighted: true,
            },
            {
              name: "Team",
              price: "$9",
              period: "/user/month",
              features: ["Everything in Pro", "Team management", "Shared templates", "Admin dashboard", "Volume discounts"],
              cta: "Contact Sales",
              href: "mailto:team@getquickdraft.com",
              highlighted: false,
            },
          ].map(({ name, price, period, features, cta, href, highlighted }) => (
            <div
              key={name}
              className={`rounded-2xl p-6 border ${
                highlighted
                  ? "bg-amber-500/10 border-amber-500/50 ring-1 ring-amber-500/30"
                  : "bg-slate-800 border-slate-700"
              }`}
            >
              {highlighted && (
                <div className="text-amber-400 text-xs font-bold uppercase tracking-widest mb-3">Most Popular</div>
              )}
              <div className="font-bold text-xl mb-1">{name}</div>
              <div className="flex items-baseline gap-1 mb-4">
                <span className="text-3xl font-bold">{price}</span>
                <span className="text-slate-400 text-sm">{period}</span>
              </div>
              <ul className="space-y-2 mb-6">
                {features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-slate-300">
                    <span className="text-amber-400">✓</span> {f}
                  </li>
                ))}
              </ul>
              <Link
                href={href}
                className={`block text-center py-2.5 rounded-xl font-semibold text-sm transition ${
                  highlighted
                    ? "bg-amber-500 hover:bg-amber-400 text-slate-900"
                    : "bg-slate-700 hover:bg-slate-600 text-white"
                }`}
              >
                {cta}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* Install CTA */}
      <section id="install" className="bg-slate-800/50 py-16 px-6 text-center">
        <h2 className="text-3xl font-bold mb-4">Ready to draft smarter?</h2>
        <p className="text-slate-400 mb-8">Add QuickDraft to Chrome and write your first email draft in seconds.</p>
        <a
          href="https://chrome.google.com/webstore"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-3 bg-amber-500 hover:bg-amber-400 text-slate-900 font-bold px-8 py-4 rounded-xl text-lg transition"
        >
          <span>🔗</span>
          Add to Chrome — It&apos;s Free
        </a>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 px-6 py-8">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-amber-400">✍️</span>
            <span className="font-bold">QuickDraft</span>
          </div>
          <div className="flex items-center gap-6 text-sm text-slate-400">
            <Link href="/terms" className="hover:text-white transition">Terms</Link>
            <Link href="/privacy" className="hover:text-white transition">Privacy</Link>
            <a href="mailto:hello@getquickdraft.com" className="hover:text-white transition">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
