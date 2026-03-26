import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/login");

  const month = new Date().toISOString().slice(0, 7);
  const [usage, totalDrafts] = await Promise.all([
    prisma.usage.findUnique({
      where: { userId_month: { userId: session.user.id, month } },
    }),
    prisma.draft.count({ where: { userId: session.user.id } }),
  ]);

  const monthlyCount = usage?.draftCount || 0;
  const plan = session.user.plan || "free";
  const limit = plan === "free" ? 20 : null;

  return (
    <div className="min-h-screen bg-slate-900 text-white">
      <nav className="border-b border-slate-800 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-amber-400 text-xl">✍️</span>
            <span className="font-bold">QuickDraft</span>
          </Link>
          <div className="flex items-center gap-4">
            <span className={`text-xs px-2.5 py-1 rounded-full font-medium ${
              plan === "pro" || plan === "team"
                ? "bg-amber-500/20 text-amber-400"
                : "bg-slate-700 text-slate-400"
            }`}>
              {plan.charAt(0).toUpperCase() + plan.slice(1)} Plan
            </span>
            <form action="/api/auth/signout" method="POST">
              <button className="text-slate-400 hover:text-white text-sm transition">
                Sign out
              </button>
            </form>
          </div>
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-10">
        <h1 className="text-2xl font-bold mb-2">
          Welcome back{session.user.name ? `, ${session.user.name.split(" ")[0]}` : ""}!
        </h1>
        <p className="text-slate-400 mb-8">Here&apos;s your QuickDraft activity</p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
            <div className="text-slate-400 text-sm mb-1">This Month</div>
            <div className="text-3xl font-bold text-amber-400">{monthlyCount}</div>
            <div className="text-slate-500 text-xs mt-1">
              {limit ? `of ${limit} free drafts` : "unlimited drafts"}
            </div>
            {limit && (
              <div className="mt-3 bg-slate-700 rounded-full h-1.5">
                <div
                  className="bg-amber-500 h-1.5 rounded-full transition-all"
                  style={{ width: `${Math.min((monthlyCount / limit) * 100, 100)}%` }}
                />
              </div>
            )}
          </div>

          <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
            <div className="text-slate-400 text-sm mb-1">Total Drafts</div>
            <div className="text-3xl font-bold">{totalDrafts}</div>
            <div className="text-slate-500 text-xs mt-1">all time</div>
          </div>

          <div className="bg-slate-800 rounded-xl p-5 border border-slate-700">
            <div className="text-slate-400 text-sm mb-1">Plan</div>
            <div className="text-3xl font-bold capitalize">{plan}</div>
            <div className="text-slate-500 text-xs mt-1">
              {plan === "free" ? "Upgrade for unlimited" : "Active subscription"}
            </div>
          </div>
        </div>

        {plan === "free" && monthlyCount >= 15 && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-5 mb-8">
            <div className="font-semibold text-amber-400 mb-1">
              {monthlyCount >= 20 ? "You've reached your limit" : "Running low on drafts"}
            </div>
            <p className="text-slate-300 text-sm mb-3">
              {monthlyCount >= 20
                ? "Upgrade to Pro for unlimited drafts with smarter AI."
                : `${20 - monthlyCount} drafts remaining this month. Upgrade to Pro for unlimited.`}
            </p>
            <a
              href="/#pricing"
              className="inline-block bg-amber-500 hover:bg-amber-400 text-slate-900 font-semibold px-4 py-2 rounded-lg text-sm transition"
            >
              Upgrade to Pro →
            </a>
          </div>
        )}

        <div className="bg-slate-800 rounded-xl border border-slate-700 p-6">
          <h2 className="font-semibold mb-4">Account Settings</h2>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-400">Email</span>
              <span>{session.user.email}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Plan</span>
              <span className="capitalize">{plan}</span>
            </div>
          </div>
          {(plan === "pro" || plan === "team") && (
            <div className="mt-4 pt-4 border-t border-slate-700">
              <a
                href="https://billing.stripe.com/p/login"
                target="_blank"
                rel="noopener noreferrer"
                className="text-amber-400 hover:text-amber-300 text-sm"
              >
                Manage Billing →
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
