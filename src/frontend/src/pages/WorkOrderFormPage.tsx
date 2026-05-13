import { AdminFileUpload } from "@/components/AdminFileUpload";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  useCreateWorkOrder,
  useUpdateWorkOrder,
  useWorkOrder,
} from "@/hooks/useQueries";
import { WorkOrderStatus } from "@/types";
import {
  Link,
  useNavigate,
  useParams,
  useRouterState,
} from "@tanstack/react-router";
import { ArrowLeft, Loader2, Save, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";

const STATUS_OPTIONS = [
  { value: WorkOrderStatus.Consultation, label: "Consultation" },
  { value: WorkOrderStatus.Approval, label: "Approval" },
  { value: WorkOrderStatus.WorkInProgress, label: "Work in Progress" },
  { value: WorkOrderStatus.FinalReview, label: "Final Review" },
  { value: WorkOrderStatus.Completed, label: "Completed" },
];

function generateId(): string {
  return `WO-${Date.now().toString(36).toUpperCase().slice(-6)}`;
}

export default function WorkOrderFormPage() {
  const navigate = useNavigate();
  const routerState = useRouterState();
  const pathname = routerState.location.pathname;
  const isEdit = !pathname.endsWith("/new");
  const params = useParams({ strict: false });
  const id: string | undefined = isEdit
    ? (params as { id?: string }).id
    : undefined;

  const { data: existing, isLoading: loadingExisting } = useWorkOrder(
    id ?? null,
  );
  const createWorkOrder = useCreateWorkOrder();
  const updateWorkOrder = useUpdateWorkOrder();

  const [form, setForm] = useState({
    id: generateId(),
    clientName: "",
    description: "",
    status: WorkOrderStatus.Consultation as WorkOrderStatus,
    estimatedFinish: "",
  });

  useEffect(() => {
    if (existing) {
      setForm({
        id: existing.id,
        clientName: existing.clientName,
        description: existing.projectDescription,
        status: existing.status,
        estimatedFinish: existing.estimatedFinishDate,
      });
    }
  }, [existing]);

  const isSubmitting = createWorkOrder.isPending || updateWorkOrder.isPending;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      if (isEdit) {
        await updateWorkOrder.mutateAsync(form);
      } else {
        await createWorkOrder.mutateAsync(form);
      }
      navigate({ to: "/admin" });
    } catch (err) {
      console.error(err);
    }
  }

  function set(key: string, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  return (
    <Layout>
      <div className="max-w-2xl mx-auto px-6">
        {/* Back */}
        <Link
          to="/admin"
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary font-semibold mb-6 transition-colors duration-200"
          data-ocid="work_order_form.back_link"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Admin
        </Link>

        {/* Form card */}
        <div className="bg-card border border-border rounded-[2.5rem] p-10 shadow-sm mb-8">
          <div className="flex items-center gap-2 mb-1">
            <ShieldCheck className="w-5 h-5 text-accent" />
            <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">
              Admin Panel
            </p>
          </div>
          <h1 className="text-3xl font-black text-foreground tracking-tight mb-8">
            {isEdit ? "Edit Work Order" : "New Work Order"}
          </h1>

          {isEdit && loadingExisting ? (
            <div
              className="flex justify-center py-10"
              data-ocid="work_order_form.loading_state"
            >
              <Loader2 className="w-8 h-8 text-primary animate-spin" />
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Work Order ID — only shown on create */}
              {!isEdit && (
                <div className="space-y-1.5">
                  <Label
                    htmlFor="wo-id"
                    className="text-xs font-black uppercase tracking-widest text-muted-foreground"
                  >
                    Work Order ID
                  </Label>
                  <Input
                    id="wo-id"
                    value={form.id}
                    onChange={(e) => set("id", e.target.value.toUpperCase())}
                    placeholder="WO-XXXXXX"
                    className="h-12 font-mono font-bold uppercase tracking-widest"
                    required
                    data-ocid="work_order_form.id_input"
                  />
                </div>
              )}

              {/* Client Name */}
              <div className="space-y-1.5">
                <Label
                  htmlFor="client-name"
                  className="text-xs font-black uppercase tracking-widest text-muted-foreground"
                >
                  Client Name
                </Label>
                <Input
                  id="client-name"
                  value={form.clientName}
                  onChange={(e) => set("clientName", e.target.value)}
                  placeholder="e.g. Smith Residence Project"
                  className="h-12"
                  required
                  data-ocid="work_order_form.client_name_input"
                />
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <Label
                  htmlFor="description"
                  className="text-xs font-black uppercase tracking-widest text-muted-foreground"
                >
                  Project Description
                </Label>
                <Textarea
                  id="description"
                  value={form.description}
                  onChange={(e) => set("description", e.target.value)}
                  placeholder="Brief description of the project…"
                  rows={3}
                  className="resize-none"
                  data-ocid="work_order_form.description_textarea"
                />
              </div>

              {/* Status + Estimated Finish */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-xs font-black uppercase tracking-widest text-muted-foreground">
                    Status
                  </Label>
                  <Select
                    value={form.status}
                    onValueChange={(v) => set("status", v)}
                  >
                    <SelectTrigger
                      className="h-12"
                      data-ocid="work_order_form.status_select"
                    >
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUS_OPTIONS.map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <Label
                    htmlFor="est-finish"
                    className="text-xs font-black uppercase tracking-widest text-muted-foreground"
                  >
                    Estimated Finish
                  </Label>
                  <Input
                    id="est-finish"
                    value={form.estimatedFinish}
                    onChange={(e) => set("estimatedFinish", e.target.value)}
                    placeholder="e.g. May 30, 2026"
                    className="h-12"
                    data-ocid="work_order_form.est_finish_input"
                  />
                </div>
              </div>

              {/* Error */}
              {(createWorkOrder.isError || updateWorkOrder.isError) && (
                <p
                  className="text-sm text-destructive font-semibold"
                  data-ocid="work_order_form.error_state"
                >
                  {String(
                    createWorkOrder.error ??
                      updateWorkOrder.error ??
                      "An error occurred",
                  )}
                </p>
              )}

              {/* Actions */}
              <div className="flex gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  className="flex-1 h-12 font-bold"
                  onClick={() => navigate({ to: "/admin" })}
                  data-ocid="work_order_form.cancel_button"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="flex-1 h-12 font-black text-sm uppercase tracking-wider gap-2"
                  disabled={isSubmitting}
                  data-ocid="work_order_form.submit_button"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Save className="w-4 h-4" />
                  )}
                  {isEdit ? "Save Changes" : "Create Work Order"}
                </Button>
              </div>
            </form>
          )}
        </div>

        {/* File uploads — only in edit mode and only when work order is loaded */}
        {isEdit && existing && <AdminFileUpload workOrder={existing} />}
      </div>
    </Layout>
  );
}
