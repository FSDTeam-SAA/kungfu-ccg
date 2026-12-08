import type { ReactNode } from "react";
import { ArrowLeft, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function StepCard({
  title,
  description,
  children,
  className,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn("rounded-lg border bg-white p-5 shadow-sm sm:p-6", className)}
    >
      <h2 className="text-primary text-xl font-semibold sm:text-2xl">{title}</h2>
      {description && (
        <p className="text-muted-foreground mt-1 text-sm">{description}</p>
      )}
      <div className="mt-5 grid gap-5">{children}</div>
    </section>
  );
}

export function StepActions({
  onBack,
  backDisabled,
  nextLabel = "Next",
  pending,
}: {
  onBack?: () => void;
  backDisabled?: boolean;
  nextLabel?: string;
  pending?: boolean;
}) {
  return (
    <div className="flex items-center justify-between gap-4">
      <Button
        type="button"
        variant="outline"
        size="lg"
        className="min-w-28"
        onClick={onBack}
        disabled={backDisabled || !onBack || pending}
      >
        <ArrowLeft />
        Back
      </Button>
      <Button type="submit" size="lg" className="min-w-36" disabled={pending}>
        {pending ? <Loader2 className="animate-spin" /> : null}
        {nextLabel}
        {!pending && <ArrowRight />}
      </Button>
    </div>
  );
}
