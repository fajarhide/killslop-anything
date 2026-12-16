import { ArrowRight, Bot, CalendarCheck, Rocket, Sparkles, Waves, Zap } from "lucide-react";

export default function Landing() {
  return (
    <main className="min-h-screen bg-slate-950 font-sans text-white">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <span className="text-lg font-semibold">Tideline</span>
        <div className="flex items-center gap-8 text-sm text-slate-300">
          <a href="#features">Features</a>
          <a href="#pricing">Pricing</a>
          <a href="/docs">Docs</a>
        </div>
      </nav>

      <section className="relative overflow-hidden px-6 pb-24 pt-20 text-center">
        <div className="absolute inset-0 -z-10 bg-gradient-to-br from-purple-600/30 via-slate-950 to-pink-500/20" />
        <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-purple-400/40 bg-purple-500/10 px-4 py-1 text-sm text-purple-200">
          <Sparkles className="h-4 w-4" /> New: automatic berth planning
        </div>
        <h1 className="mx-auto max-w-3xl text-6xl font-bold tracking-tight">
          Run your marina{" "}
          <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">without the spreadsheets</span>
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-lg text-slate-400">
          Tideline books berths, checks tides and bills boat owners in one place. Built for harbours with 20 to 400 slips.
        </p>
        <div className="mt-10 flex justify-center gap-4">
          <a href="/signup" className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 px-6 py-3 font-medium shadow-lg shadow-purple-500/50">
            Start free trial <ArrowRight className="h-4 w-4" />
          </a>
          <a href="/demo" className="flex items-center gap-2 rounded-lg border border-white/20 px-6 py-3 font-medium">
            Book a demo <ArrowRight className="h-4 w-4" />
          </a>
          <a href="#pricing" className="flex items-center gap-2 px-6 py-3 font-medium text-slate-300">
            See pricing <ArrowRight className="h-4 w-4" />
          </a>
        </div>
        <p className="mt-6 text-sm text-slate-500">No card needed · 14-day trial · Cancel anytime</p>

        <div className="mx-auto mt-16 grid max-w-3xl grid-cols-3 gap-6">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 shadow-xl backdrop-blur">
            <div className="text-4xl font-bold">400+</div>
            <div className="mt-1 text-sm text-slate-400">marinas on Tideline</div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 shadow-xl backdrop-blur">
            <div className="text-4xl font-bold">12K</div>
            <div className="mt-1 text-sm text-slate-400">berths booked weekly</div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 shadow-xl backdrop-blur">
            <div className="text-4xl font-bold">99.9%</div>
            <div className="mt-1 text-sm text-slate-400">uptime last year</div>
          </div>
        </div>
      </section>

      <section id="features" className="mx-auto max-w-6xl px-6 py-24">
        <p className="text-center text-xs font-semibold uppercase tracking-widest text-purple-400">Features</p>
        <h2 className="mt-3 text-center text-4xl font-bold">Everything your harbour office needs</h2>
        <div className="mt-14 grid grid-cols-3 gap-6">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 shadow-xl backdrop-blur">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-purple-500 to-pink-500">
              <Sparkles className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-semibold">Berth planning</h3>
            <p className="mt-2 text-sm text-slate-400">Drop a boat on the plan and Tideline finds a slip that fits its length, beam and draft.</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 shadow-xl backdrop-blur">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-purple-500 to-pink-500">
              <Waves className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-semibold">Tide windows</h3>
            <p className="mt-2 text-sm text-slate-400">Arrivals and departures are checked against the local tide table before you confirm them.</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 shadow-xl backdrop-blur">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-purple-500 to-pink-500">
              <Zap className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-semibold">Online booking</h3>
            <p className="mt-2 text-sm text-slate-400">Visiting boats book and pay from their phone. You get the booking, not a voicemail.</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 shadow-xl backdrop-blur">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-purple-500 to-pink-500">
              <Bot className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-semibold">Owner messages</h3>
            <p className="mt-2 text-sm text-slate-400">Send a fuel dock closure or a storm warning to every boat in the harbour at once.</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 shadow-xl backdrop-blur">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-purple-500 to-pink-500">
              <CalendarCheck className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-semibold">Seasonal contracts</h3>
            <p className="mt-2 text-sm text-slate-400">Renew annual berths in one batch, with the new prices and the old terms side by side.</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 p-6 shadow-xl backdrop-blur">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-purple-500 to-pink-500">
              <Rocket className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-semibold">Billing</h3>
            <p className="mt-2 text-sm text-slate-400">Invoices for berths, electricity and haul-outs go out on the first of the month.</p>
          </div>
        </div>
      </section>
    </main>
  );
}
