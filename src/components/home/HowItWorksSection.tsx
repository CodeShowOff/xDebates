import { useState, useEffect } from "react";
import { Link } from "react-router";
import { ArrowRight, CheckCircle, MessageSquare, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

const steps = [
  {
    number: "01",
    title: "State your case",
    description:
      "Propose a clear, well-defined claim for the community to analyze and discuss.",
  },
  {
    number: "02",
    title: "Engage in structured discourse",
    description:
      "Respond directly to specific points with counterarguments, evidence, and clear reasoning.",
  },
  {
    number: "03",
    title: "Compare perspectives",
    description:
      "Review arguments for and against side by side in a clean, structured debate view.",
  },
];

export default function HowItWorksSection() {
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveStep((prev) => (prev + 1) % steps.length);
    }, 5000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className="border-b border-border/60 bg-background pt-8 pb-16 sm:pt-12 sm:pb-24">
      <div className="container mx-auto px-4 md:px-8 max-w-6xl">
        <div className="flex sm:hidden justify-center mb-8">
          <Link to="/my-debates" className="w-full">
            <Button size="lg" className="w-full h-12 rounded-xl text-base font-semibold">
              Open My Dashboard
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>

        <div className="mx-auto max-w-2xl text-center mb-16 md:mb-24">
          <p className="text-xs font-semibold uppercase tracking-[0.17em] text-primary/70">
            How xDebates works
          </p>
          <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl md:text-5xl text-foreground">
            Less noise. More intellectual progress.
          </h2>
          <p className="mt-4 text-base leading-relaxed text-muted-foreground">
            Every stage gives an idea a fair chance to be understood, challenged, and improved.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24 items-center">
          <div className="flex flex-col gap-6 relative">
            <div className="absolute left-6 top-6 bottom-6 w-0.5 bg-border/40 hidden sm:block" />

            {steps.map((step, index) => {
              const isActive = activeStep === index;
              return (
                <button
                  key={step.number}
                  onClick={() => setActiveStep(index)}
                  className={`relative flex items-start text-left gap-6 p-4 md:p-6 rounded-2xl transition-all duration-300 group ${
                    isActive ? "bg-primary/5 shadow-sm" : "hover:bg-muted/50"
                  }`}
                >
                  <div
                    className={`relative z-10 flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-2 transition-colors duration-300 ${
                      isActive
                        ? "border-primary bg-background text-primary"
                        : "border-transparent bg-muted text-muted-foreground group-hover:bg-border/50 group-hover:text-foreground"
                    }`}
                  >
                    <span className="text-sm font-bold tracking-tighter">{step.number}</span>
                  </div>

                  <div className="flex flex-col gap-2 mt-1">
                    <h3
                      className={`text-xl font-semibold transition-colors duration-300 ${
                        isActive
                          ? "text-foreground"
                          : "text-muted-foreground group-hover:text-foreground"
                      }`}
                    >
                      {step.title}
                    </h3>
                    <div
                      className={`grid transition-all duration-300 ease-in-out ${
                        isActive ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
                      }`}
                    >
                      <p className="overflow-hidden text-sm leading-relaxed text-muted-foreground/90">
                        {step.description}
                      </p>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="relative h-[320px] sm:h-[400px] w-full rounded-3xl bg-slate-900/5 dark:bg-slate-800/20 border border-border/50 overflow-hidden flex items-center justify-center p-4 sm:p-8 shadow-inner">
            <div
              className={`absolute inset-0 flex items-center justify-center p-6 transition-all duration-700 ${
                activeStep === 0
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-8 pointer-events-none"
              }`}
            >
              <div className="w-full max-w-sm bg-background border border-border rounded-xl shadow-2xl p-5">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                    <MessageSquare className="w-4 h-4 text-primary" />
                  </div>
                  <div className="text-sm font-semibold">New Debate</div>
                </div>
                <h4 className="text-lg font-bold leading-tight mb-2">
                  Universal Basic Income is an economic necessity.
                </h4>
                <p className="text-sm text-muted-foreground line-clamp-2">
                  Automation will displace millions of jobs. We must establish a safety net.
                </p>
              </div>
            </div>

            <div
              className={`absolute inset-0 flex items-center justify-center p-6 transition-all duration-700 ${
                activeStep === 1
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-8 pointer-events-none"
              }`}
            >
              <div className="w-full max-w-sm bg-background border border-border rounded-xl shadow-2xl p-5 space-y-3">
                <p className="text-xs font-bold uppercase tracking-wider text-primary">
                  Structured Counterpoint
                </p>
                <p className="text-sm font-semibold">
                  New industries offset displaced roles over time.
                </p>
                <p className="text-xs text-muted-foreground">
                  Linked directly to the opening claim with supporting data.
                </p>
              </div>
            </div>

            <div
              className={`absolute inset-0 flex items-center justify-center p-6 transition-all duration-700 ${
                activeStep === 2
                  ? "opacity-100 translate-y-0"
                  : "opacity-0 translate-y-8 pointer-events-none"
              }`}
            >
              <div className="w-full max-w-sm bg-background border border-primary/20 rounded-2xl shadow-2xl p-6">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-10 h-10 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                    <CheckCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold">Structured View</h4>
                    <p className="text-xs text-muted-foreground">For & Against Sides</p>
                  </div>
                </div>
                <div className="mt-4 pt-3 border-t border-border/50 flex items-center gap-2 text-sm font-medium text-emerald-500">
                  <ShieldCheck className="w-4 h-4" />
                  Evidence Attached
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
