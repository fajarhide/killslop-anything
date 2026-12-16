const features = [
  { title: "Berth planning", body: "Drop a boat on the plan and Tideline finds a slip that fits its length, beam and draft." },
  { title: "Tide windows", body: "Arrivals and departures are checked against the local tide table before you confirm them." },
  { title: "Online booking", body: "Visiting boats book and pay from their phone. You get the booking, not a voicemail." },
  { title: "Owner messages", body: "Send a fuel dock closure or a storm warning to every boat in the harbour at once." },
  { title: "Seasonal contracts", body: "Renew annual berths in one batch, with the new prices and the old terms side by side." },
  { title: "Billing", body: "Invoices for berths, electricity and haul-outs go out on the first of the month." },
];

const link = "underline decoration-2 underline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0c2d48]";

// The feature list is drawn as a pontoon: berths on both sides of a timber walkway, like the marina plans the product edits.
function Berth({ title, body, side }: { title: string; body: string; side: "north" | "south" }) {
  return (
    <div className={`bg-white p-5 ${side === "north" ? "rounded-t-lg" : "rounded-b-lg"}`}>
      <h3 className="text-lg font-bold">{title}</h3>
      <p className="mt-2 text-[#2f4f66]">{body}</p>
    </div>
  );
}

export default function Landing() {
  return (
    <main className="min-h-screen bg-[#d6e8f0] font-sans text-[#0c2d48]">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <span className="text-xl font-extrabold">Tideline</span>
        <div className="flex items-center gap-8 text-sm font-semibold">
          <a href="#features" className={link}>Features</a>
          <a href="#pricing" className={link}>Pricing</a>
          <a href="/docs" className={link}>Docs</a>
        </div>
      </nav>

      <section className="px-6 pb-16 pt-16 text-center">
        <p className="mb-5 font-semibold">
          <a href="/changelog" className={link}>New: automatic berth planning</a>
        </p>
        <h1 className="mx-auto max-w-3xl text-6xl font-extrabold leading-[1.05] tracking-tight">Run your marina without the spreadsheets</h1>
        <p className="mx-auto mt-6 max-w-xl text-lg text-[#2f4f66]">
          Tideline books berths, checks tides and bills boat owners in one place. Built for harbours with 20 to 400 slips.
        </p>
        <div className="mt-10 flex items-center justify-center gap-8 font-semibold">
          <a href="/signup" className="rounded-md bg-[#f4c430] px-6 py-3 text-[#0c2d48] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0c2d48]">
            Start free trial
          </a>
          <a href="/demo" className={link}>Book a demo</a>
          <a href="#pricing" className={link}>See pricing</a>
        </div>
        <p className="mt-6 text-sm text-[#2f4f66]">No card needed, 14-day trial, cancel anytime.</p>
        <p className="mx-auto mt-10 max-w-xl text-[#2f4f66]">
          400+ marinas book 12K berths a week on Tideline, and uptime last year was 99.9%, as logged on our <a href="/status" className={link}>status page</a>.
        </p>
      </section>

      <section id="features" className="mx-auto max-w-6xl px-6 pb-20">
        <h2 className="text-center text-4xl font-extrabold tracking-tight">Everything your harbour office needs</h2>
        <div className="mt-10">
          <div className="grid grid-cols-3 gap-3">
            {features.slice(0, 3).map((f) => <Berth key={f.title} {...f} side="north" />)}
          </div>
          <div className="h-5 bg-[#8c7b62]" />
          <div className="grid grid-cols-3 gap-3">
            {features.slice(3).map((f) => <Berth key={f.title} {...f} side="south" />)}
          </div>
        </div>
      </section>
    </main>
  );
}
