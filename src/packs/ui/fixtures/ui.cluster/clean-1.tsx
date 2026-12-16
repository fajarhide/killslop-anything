import { ArrowRight } from "lucide-react";

export function Landing() {
  return (
    <main>
      <section className="px-6 py-24 text-center">
        <div className="rounded-full border border-gray-200 text-xs px-3">Now in public beta</div>
        <h1 className="text-5xl font-semibold">Invoices your accountant can read</h1>
        <a href="/start">Get started <ArrowRight /></a>
      </section>
      <section className="flex">
        <div><p>3x</p><p>Faster month end</p></div>
        <div><p>40%</p><p>Fewer late payments</p></div>
        <div><p>12K</p><p>Invoices sent</p></div>
      </section>
      <div className="grid md:grid-cols-3 gap-6">
        <div className="p-6 border"><div className="icon"><BoltIcon /></div><h3>Fast</h3></div>
        <div className="p-6 border"><div className="icon"><ShieldCheckIcon /></div><h3>Secure</h3></div>
        <div className="p-6 border"><div className="icon"><CubeIcon /></div><h3>Modular</h3></div>
      </div>
    </main>
  );
}
