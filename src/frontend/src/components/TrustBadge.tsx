import { Lock, ShieldCheck } from "lucide-react";

export function TrustBadge() {
  return (
    <div className="flex items-center gap-1.5 bg-accent/10 border border-accent/20 text-accent px-3 py-1 rounded-full text-xs font-semibold">
      <ShieldCheck className="w-3.5 h-3.5" />
      <Lock className="w-3 h-3" />
      <span>Secure Connection</span>
    </div>
  );
}
