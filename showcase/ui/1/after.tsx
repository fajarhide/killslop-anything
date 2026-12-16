// Built from DESIGN.md in this folder: chart blue, navy ink, buoy yellow, pontoon brown, one sans face.
const focus = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0c2d48]";
const link = `font-semibold underline decoration-2 underline-offset-4 ${focus}`;
const panel = "rounded-lg border border-[#b9d3df] bg-white p-6";

type Slip = { id: string; boat?: string; planned?: boolean };

const north: Slip[] = [
  { id: "A1", boat: "Kittiwake" }, { id: "A2" }, { id: "A3", boat: "Halyard" },
  { id: "A4", boat: "Selkie", planned: true }, { id: "A5", boat: "Grey Seal" }, { id: "A6" },
];
const south: Slip[] = [
  { id: "A7", boat: "Morning Tern" }, { id: "A8", boat: "Puffin" }, { id: "A9" },
  { id: "A10", boat: "Blue Heron" }, { id: "A11" }, { id: "A12", boat: "Corrie" },
];

function SlipBox({ slip }: { slip: Slip }) {
  const look = slip.planned
    ? "border-2 border-[#f4c430] bg-[#fdf3cc] text-[#0c2d48]"
    : slip.boat
      ? "bg-[#0c2d48] text-white"
      : "border border-dashed border-[#2f4f66] bg-white text-[#2f4f66]";
  return (
    <div className={`flex h-24 flex-col justify-between rounded-md p-2 text-sm ${look}`}>
      <span className="font-semibold tabular-nums">{slip.id}</span>
      <span>{slip.planned ? `${slip.boat}, arriving` : (slip.boat ?? "free")}</span>
    </div>
  );
}

// Pontoon A as the berth plan shows it: slips on both sides of a timber walkway.
function BerthPlan() {
  return (
    <figure className={panel}>
      <figcaption className="flex items-baseline justify-between">
        <span className="text-xl font-extrabold">Pontoon A</span>
        <span className="text-sm text-[#2f4f66]">Berth plan, today</span>
      </figcaption>
      <div className="mt-5 grid grid-cols-6 gap-2">{north.map((s) => <SlipBox key={s.id} slip={s} />)}</div>
      <div className="my-2 h-4 rounded-sm bg-[#8c7b62]" />
      <div className="grid grid-cols-6 gap-2">{south.map((s) => <SlipBox key={s.id} slip={s} />)}</div>
      <p className="mt-4 text-sm text-[#2f4f66]">Selkie is planned into A4, the free slip that fits her length, beam and draft.</p>
    </figure>
  );
}

const tides = [
  { tide: "High", time: "06:12", height: "4.1 m" },
  { tide: "Low", time: "12:25", height: "0.9 m" },
  { tide: "High", time: "18:40", height: "4.3 m" },
];

const others = [
  { title: "Online booking", body: "Visiting boats book and pay from their phone. You get the booking, not a voicemail." },
  { title: "Owner messages", body: "Send a fuel dock closure or a storm warning to every boat in the harbour at once." },
  { title: "Seasonal contracts", body: "Renew annual berths in one batch, with the new prices and the old terms side by side." },
  { title: "Billing", body: "Invoices for berths, electricity and haul-outs go out on the first of the month." },
];

export default function Landing() {
  return (
    <main className="min-h-screen bg-[#d6e8f0] font-sans text-[#0c2d48]">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <span className="flex items-center gap-2 text-xl font-extrabold">
          <svg width="28" height="14" viewBox="0 0 28 14" aria-hidden="true">
            <path d="M1 9c3-6 6-6 9 0s6 6 9 0 6-6 8-2" fill="none" stroke="#0c2d48" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
          Tideline
        </span>
        <div className="flex items-center gap-8 text-sm">
          <a href="#features" className={link}>Features</a>
          <a href="#pricing" className={link}>Pricing</a>
          <a href="/docs" className={link}>Docs</a>
        </div>
      </nav>

      <section className="mx-auto grid max-w-6xl grid-cols-12 items-center gap-10 px-6 pb-16 pt-12">
        <div className="col-span-5">
          <p className="mb-5 text-sm">
            <a href="/changelog" className={link}>New: automatic berth planning</a>
          </p>
          <h1 className="text-6xl font-extrabold leading-[1.05] tracking-tight">Run your marina without the spreadsheets</h1>
          <p className="mt-6 text-lg text-[#2f4f66]">
            Tideline books berths, checks tides and bills boat owners in one place. Built for harbours with 20 to 400 slips.
          </p>
          <div className="mt-8 flex items-center gap-6">
            <a href="/signup" className={`rounded-md bg-[#f4c430] px-6 py-3 font-semibold text-[#0c2d48] ${focus}`}>Start free trial</a>
            <a href="/demo" className={link}>Book a demo</a>
            <a href="#pricing" className={link}>See pricing</a>
          </div>
          <p className="mt-5 text-sm text-[#2f4f66]">No card needed, 14-day trial, cancel anytime.</p>
        </div>
        <div className="col-span-7">
          <BerthPlan />
        </div>
      </section>

      <p className="mx-auto max-w-6xl border-y-4 border-[#8c7b62] px-6 py-5 text-lg">
        400+ marinas book 12K berths a week on Tideline, and uptime last year was 99.9%.
      </p>

      <section id="features" className="mx-auto max-w-6xl px-6 py-16">
        <h2 className="text-4xl font-extrabold tracking-tight">Everything your harbour office needs</h2>
        <div className="mt-8 grid grid-cols-12 gap-6">
          <div className={`col-span-7 ${panel}`}>
            <h3 className="text-xl font-extrabold">Berth planning</h3>
            <p className="mt-2 text-[#2f4f66]">Drop a boat on the plan and Tideline finds a slip that fits its length, beam and draft.</p>
            <dl className="mt-5 grid grid-cols-[6rem_1fr] gap-x-6 gap-y-3 border-t border-[#b9d3df] pt-5 text-sm">
              <dt className="font-semibold">Boat</dt>
              <dd>Selkie, a sailing yacht</dd>
              <dt className="font-semibold">Fits</dt>
              <dd>A4 and A11 on Pontoon A</dd>
              <dt className="font-semibold">Planned</dt>
              <dd>A4, marked in yellow on the plan</dd>
            </dl>
          </div>
          <div className={`col-span-5 ${panel}`}>
            <h3 className="text-xl font-extrabold">Tide windows</h3>
            <p className="mt-2 text-[#2f4f66]">Arrivals and departures are checked against the local tide table before you confirm them.</p>
            <table className="mt-4 w-full text-sm tabular-nums">
              <thead>
                <tr className="text-left">
                  <th className="py-2 font-semibold">Today</th>
                  <th className="py-2 font-semibold">Time</th>
                  <th className="py-2 text-right font-semibold">Height</th>
                </tr>
              </thead>
              <tbody>
                {tides.map((t) => (
                  <tr key={t.time} className="border-t border-[#b9d3df]">
                    <td className="py-2">{t.tide}</td>
                    <td className="py-2">{t.time}</td>
                    <td className="py-2 text-right">{t.height}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="mt-10 grid grid-cols-4 gap-8">
          {others.map((f) => (
            <div key={f.title} className="border-t-4 border-[#8c7b62] pt-4">
              <h3 className="text-lg font-extrabold">{f.title}</h3>
              <p className="mt-2 text-[#2f4f66]">{f.body}</p>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
