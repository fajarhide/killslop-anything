import { ArrowRight } from "lucide-react";

export function Landing() {
  return (
    <main>
      <section className="bg-gradient-to-br from-purple-600 to-pink-500 px-6 py-24 text-center">
        <div className="rounded-full border border-white/20 text-xs px-3">Now in public beta</div>
        <h1 className="bg-gradient-to-r from-white to-fuchsia-200 bg-clip-text text-transparent">Build faster than ever</h1>
        <a href="/start">Get started <ArrowRight /></a>
        <a href="/demo">Book a demo <ArrowRight /></a>
        <a href="/pricing">See pricing <ArrowRight /></a>
      </section>
      <div className="grid md:grid-cols-3 gap-6">
        <div className="p-6 border"><div className="icon"><BoltIcon /></div><h3>Fast</h3></div>
        <div className="p-6 border"><div className="icon"><ShieldCheckIcon /></div><h3>Secure</h3></div>
        <div className="p-6 border"><div className="icon"><CubeIcon /></div><h3>Modular</h3></div>
      </div>
    </main>
  );
}
