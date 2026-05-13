import { createActor } from "@/backend";
import { Layout } from "@/components/Layout";
import { TrustBadge } from "@/components/TrustBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useActor } from "@caffeineai/core-infrastructure";
import { useNavigate } from "@tanstack/react-router";
import { KeyRound, Lock, Search, ShieldCheck } from "lucide-react";
import { useState } from "react";

const TRUST_ITEMS = [
  { icon: ShieldCheck, label: "Encrypted" },
  { icon: Lock, label: "Private" },
  { icon: KeyRound, label: "Secure" },
];

export default function ClientLookupPage() {
  const [workOrderId, setWorkOrderId] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { actor } = useActor(createActor);

  async function handleLookup(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = workOrderId.trim();
    if (!trimmed) {
      setError("Please enter a Work Order number.");
      return;
    }
    if (!actor) {
      setError("Connecting to server, please try again in a moment.");
      return;
    }
    setIsLoading(true);
    setError("");
    try {
      const res = await actor.getWorkOrder(trimmed);
      if (res.__kind__ === "ok") {
        navigate({ to: "/portal", search: { id: trimmed } });
      } else {
        setError(
          "Work Order not found. Please check your number and try again.",
        );
      }
    } catch {
      setError("Unable to reach the server. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Layout>
      <div
        className="flex flex-col items-center justify-center min-h-[55vh] px-6"
        data-ocid="lookup.page"
      >
        <div className="w-full max-w-md bg-card border border-border rounded-[2.5rem] p-10 shadow-sm">
          {/* Logo */}
          <div className="flex flex-col items-center gap-3 mb-8">
            <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center shadow-lg">
              <Lock className="w-7 h-7 text-primary-foreground" />
            </div>
            <h1 className="text-2xl font-black tracking-tight text-foreground uppercase">
              ClientHub
            </h1>
            <p className="text-sm text-muted-foreground text-center leading-relaxed">
              Secure Project Tracking Portal
            </p>
            <TrustBadge />
          </div>

          {/* Trust row */}
          <div className="flex items-center justify-center gap-6 mb-8 py-4 bg-muted/40 rounded-2xl">
            {TRUST_ITEMS.map((item, i) => (
              <div
                key={item.label}
                className="flex flex-col items-center gap-1"
              >
                <item.icon className="w-5 h-5 text-accent" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                  {item.label}
                </span>
                {i < TRUST_ITEMS.length - 1 && <div className="hidden" />}
              </div>
            ))}
          </div>

          {/* Form */}
          <form onSubmit={handleLookup} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="workOrderId"
                className="text-xs font-black uppercase tracking-widest text-muted-foreground"
              >
                Work Order Number
              </label>
              <Input
                id="workOrderId"
                data-ocid="lookup.input"
                placeholder="e.g. WO-44920"
                value={workOrderId}
                onChange={(e) => {
                  setWorkOrderId(e.target.value);
                  if (error) setError("");
                }}
                className="h-12 text-base font-semibold rounded-2xl"
                autoFocus
                autoComplete="off"
              />
            </div>

            {error && (
              <div
                className="px-4 py-3 bg-destructive/10 border border-destructive/20 rounded-2xl"
                data-ocid="lookup.error_state"
              >
                <span className="text-destructive text-xs font-semibold leading-snug">
                  {error}
                </span>
              </div>
            )}

            <Button
              type="submit"
              data-ocid="lookup.submit_button"
              className="w-full h-12 text-sm font-bold rounded-2xl gap-2"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <span className="w-4 h-4 border-2 border-primary-foreground/40 border-t-primary-foreground rounded-full animate-spin" />
                  Checking...
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  Track My Project
                </>
              )}
            </Button>
          </form>

          <p className="mt-6 text-center text-[11px] text-muted-foreground flex items-center justify-center gap-1.5">
            <Lock className="w-3 h-3" />
            Your data is encrypted and secure
          </p>
        </div>
      </div>
    </Layout>
  );
}
