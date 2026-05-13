import { FileCategory, WorkOrderStatus } from "@/backend";
export type {
  WorkOrderId,
  FileRecord,
  WorkOrderView,
  ActivityEntry,
} from "@/backend";
export { FileCategory, WorkOrderStatus };

export interface WorkOrderStep {
  label: string;
  status: WorkOrderStatus;
}

export const WORK_ORDER_STEPS: WorkOrderStep[] = [
  { label: "Consultation", status: WorkOrderStatus.Consultation },
  { label: "Approval", status: WorkOrderStatus.Approval },
  { label: "Work in Progress", status: WorkOrderStatus.WorkInProgress },
  { label: "Final Review", status: WorkOrderStatus.FinalReview },
  { label: "Completed", status: WorkOrderStatus.Completed },
];

export function getActiveStepIndex(status: WorkOrderStatus): number {
  return WORK_ORDER_STEPS.findIndex((s) => s.status === status);
}

export function formatFileSize(bytes: bigint): string {
  const n = Number(bytes);
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatTimestamp(ts: bigint): string {
  const date = new Date(Number(ts / BigInt(1_000_000)));
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
