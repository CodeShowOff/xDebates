import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function HeroSection() {
  return (
    <section className="relative isolate flex w-full items-center justify-center overflow-hidden bg-slate-950 text-white min-h-[460px] sm:min-h-[560px] lg:min-h-[640px]">
      <img
        src="/hero-discussion-dark.webp"
        alt="People having a structured, evidence-led discussion"
        className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
        fetchPriority="high"
        decoding="async"
      />
      <div
        className="absolute inset-0 -z-10 bg-gradient-to-b from-black/55 via-black/50 to-black/75"
        aria-hidden="true"
      />

      <div className="container relative z-10 mx-auto px-4 py-20 md:px-8 sm:py-28">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-white/80">
            Structured Public Discourse
          </p>
          <h1 className="mt-4 text-4xl font-semibold tracking-tight text-white drop-shadow-md sm:text-5xl lg:text-6xl">
            Make the case that stands up to scrutiny.
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-white/85 drop-shadow sm:text-lg">
            Propose clear claims, contribute structured arguments for or against, and keep every
            discussion grounded in evidence on xDebates.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/debates" className="w-full sm:w-auto">
              <Button size="lg" className="h-11 w-full rounded-xl px-6 font-semibold sm:w-auto">
                Browse Debates
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <Link to="/create-debate" className="w-full sm:w-auto">
              <Button
                size="lg"
                variant="outline"
                className="h-11 w-full rounded-xl border-white/25 bg-white/10 px-6 font-semibold text-white backdrop-blur-sm hover:bg-white/20 hover:text-white sm:w-auto"
              >
                Create a Debate
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
