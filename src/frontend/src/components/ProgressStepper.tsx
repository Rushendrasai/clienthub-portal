import { Check } from "lucide-react";

interface Step {
  label: string;
}

interface ProgressStepperProps {
  steps: Step[];
  activeStep: number;
}

export function ProgressStepper({ steps, activeStep }: ProgressStepperProps) {
  return (
    <div className="relative flex flex-col md:flex-row justify-between gap-6">
      {/* Connector line desktop */}
      <div className="hidden md:block absolute top-5 left-0 w-full h-0.5 bg-border z-0" />

      {steps.map((step, i) => {
        const isComplete = i < activeStep;
        const isActive = i === activeStep;
        const _isPending = i > activeStep;

        return (
          <div
            key={step.label}
            className="relative z-10 flex flex-row md:flex-col items-center gap-3 md:gap-2"
            data-ocid={`progress_stepper.item.${i + 1}`}
          >
            <div
              className={[
                "w-10 h-10 rounded-full flex items-center justify-center font-bold border-4 border-card shadow-md text-sm transition-smooth",
                isComplete
                  ? "bg-accent text-accent-foreground border-accent"
                  : isActive
                    ? "bg-primary text-primary-foreground border-primary animate-pulse"
                    : "bg-card text-muted-foreground border-muted",
              ].join(" ")}
            >
              {isComplete ? (
                <Check className="w-4 h-4" strokeWidth={3} />
              ) : (
                i + 1
              )}
            </div>
            <span
              className={[
                "text-xs font-bold uppercase tracking-wider text-center",
                isComplete
                  ? "text-accent"
                  : isActive
                    ? "text-primary"
                    : "text-muted-foreground",
              ].join(" ")}
            >
              {step.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
