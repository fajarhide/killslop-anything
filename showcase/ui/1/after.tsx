const features = [
  { title: "Berth planning", body: "Drop a boat on the plan and Tideline finds a slip that fits its length, beam and draft." },
  { title: "Tide windows", body: "Arrivals and departures are checked against the local tide table before you confirm them." },
  { title: "Online booking", body: "Visiting boats book and pay from their phone. You get the booking, not a voicemail." },
  { title: "Owner messages", body: "Send a fuel dock closure or a storm warning to every boat in the harbour at once." },
  { title: "Seasonal contracts", body: "Renew annual berths in one batch, with the new prices and the old terms side by side." },
  { title: "Billing", body: "Invoices for berths, electricity and haul-outs go out on the first of the month." },
];

export default function Landing() {
  return (
    <main className="min-h-screen bg-[#fbfbf8] font-sans text-[#13233a]">
      <nav className="mx-auto flex max-w-6xl items-center justify-between border-b border-[#13233a]/15 px-6 py-5">
        <span className="font-serif text-xl font-bold">Tideline</span>
        <div className="flex items-center gap-8 text-sm">
          <a href="#features" className="hover:underline">Features</a>
          <a href="#pricing" className="hover:underline">Pricing</a>
          <a href="/docs" className="hover:underline">Docs</a>
        </div>
      </nav>

      <section className="px-6 pb-20 pt-20 text-center">
        <p className="mb-6 text-sm font-semibold text-[#1d4f7a]">New: automatic berth planning</p>
        <h1 className="mx-auto max-w-3xl font-serif text-6xl font-bold leading-tight">
          Run your marina <em className="font-normal">without the spreadsheets</em>
        </h1>
        <p className="mx-auto mt-6 max-w-xl text-lg text-[#3d4f66]">
          Tideline books berths, checks tides and bills boat owners in one place. Built for harbours with 20 to 400 slips.
        </p>
        <div className="mt-10 flex items-center justify-center gap-4">
          <a href="/signup" className="rounded-md bg-[#f4c430] px-6 py-3 font-semibold text-[#13233a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#13233a]">
            Start free trial
          </a>
          <a href="/demo" className="rounded-md border-2 border-[#13233a] px-6 py-3 font-semibold">
            Book a demo
          </a>
          <a href="#pricing" className="px-4 py-3 font-semibold underline underline-offset-4">
            See pricing
          </a>
        </div>
        <p className="mt-6 text-sm text-[#3d4f66]">No card needed, 14-day trial, cancel anytime.</p>

        <div className="mx-auto mt-16 flex max-w-3xl justify-center divide-x divide-[#13233a]/20 border-y border-[#13233a]/20 py-4 text-sm">
          <p className="px-6">400+ marinas on Tideline</p>
          <p className="px-6">12K berths booked weekly</p>
          <p className="px-6">99.9% uptime last year</p>
        </div>
      </section>

      <section id="features" className="mx-auto max-w-6xl px-6 py-20">
        <p className="text-center text-sm font-semibold text-[#1d4f7a]">Features</p>
        <h2 className="mt-2 text-center font-serif text-4xl font-bold">Everything your harbour office needs</h2>
        <dl className="mt-12 grid grid-cols-3 gap-x-10 gap-y-10">
          {features.map((f) => (
            <div key={f.title} className="border-t-2 border-[#13233a] pt-4">
              <dt className="font-serif text-xl font-bold">{f.title}</dt>
              <dd className="mt-2 text-[#3d4f66]">{f.body}</dd>
            </div>
          ))}
        </dl>
      </section>
    </main>
  );
}
