import { ArrowRight, ArrowUpRight } from "lucide-react";
export const Links = () => (
  <div>
    <a href="/a">Learn more <ArrowRight /></a>
    <a href="/b">Changelog <ArrowUpRight className="h-4 w-4" /></a>
    <button>Try it free <ArrowRight /></button>
  </div>
);
