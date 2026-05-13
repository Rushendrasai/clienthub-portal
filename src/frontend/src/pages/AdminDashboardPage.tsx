import { Layout } from "@/components/Layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  useDeleteWorkOrder,
  useListWorkOrders,
  useSetAdminPrincipal,
} from "@/hooks/useQueries";
import { formatTimestamp } from "@/types";
import type { WorkOrderView } from "@/types";
import { useInternetIdentity } from "@caffeineai/core-infrastructure";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  ClipboardList,
  Edit2,
  Eye,
  Loader2,
  LogIn,
  Plus,
  ShieldCheck,
  Trash2,
  UserCheck,
} from "lucide-react";
import { useState } from "react";

const STATUS_CONFIG: Record<string, { label: string; className: string }> = {
  Consultation: {
    label: "Consultation",
    className: "bg-muted text-muted-foreground border-border",
  },
  Approval: {
    label: "Approval",
    className: "bg-secondary text-secondary-foreground border-secondary",
  },
  WorkInProgress: {
    label: "In Progress",
    className: "bg-primary/10 text-primary border-primary/20",
  },
  FinalReview: {
    label: "Final Review",
    className: "bg-chart-4/20 text-chart-4 border-chart-4/30",
  },
  Completed: {
    label: "Completed",
    className: "bg-accent/15 text-accent border-accent/25",
  },
};

export default function AdminDashboardPage() {
  const navigate = useNavigate();
  const { loginStatus, login, identity, clear, isAuthenticated } =
    useInternetIdentity();
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [registerError, setRegisterError] = useState<string | null>(null);

  const { data: workOrders, isLoading, isError, error } = useListWorkOrders();
  const deleteWorkOrder = useDeleteWorkOrder();
  const setAdminPrincipal = useSetAdminPrincipal();

  // Detect "not admin" error so we can offer registration
  const isNotAdminError =
    isError && String(error).toLowerCase().includes("admin");

  async function handleDelete(id: string) {
    if (!window.confirm(`Delete work order ${id}? This cannot be undone.`))
      return;
    setDeletingId(id);
    try {
      await deleteWorkOrder.mutateAsync(id);
    } finally {
      setDeletingId(null);
    }
  }

  async function handleRegisterAdmin() {
    if (!identity) return;
    setRegisterError(null);
    try {
      await setAdminPrincipal.mutateAsync(identity.getPrincipal());
    } catch (err) {
      setRegisterError(String(err));
    }
  }

  // NOT LOGGED IN — show login card
  if (!isAuthenticated) {
    return (
      <Layout>
        <div className="max-w-md mx-auto px-6 py-16 flex flex-col items-center">
          <div className="bg-card border border-border rounded-[2.5rem] p-12 shadow-sm w-full text-center">
            <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <ShieldCheck className="w-8 h-8 text-primary" />
            </div>
            <p className="text-xs font-black uppercase tracking-widest text-muted-foreground mb-2">
              Restricted Area
            </p>
            <h1 className="text-2xl font-black text-foreground mb-3">
              Admin Login
            </h1>
            <p className="text-sm text-muted-foreground mb-8 leading-relaxed">
              Authenticate with Internet Identity to access the admin dashboard.
            </p>
            <Button
              className="w-full h-12 font-black text-sm uppercase tracking-wider gap-2"
              onClick={() => login()}
              disabled={loginStatus === "logging-in"}
              data-ocid="admin.login_button"
            >
              {loginStatus === "logging-in" ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <LogIn className="w-4 h-4" />
              )}
              Login with Internet Identity
            </Button>
            <div className="mt-6 flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
              <ShieldCheck className="w-3.5 h-3.5 text-accent" />
              Secured by Internet Identity
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  // LOGGED IN — show dashboard
  return (
    <Layout>
      <div className="max-w-5xl mx-auto px-6">
        {/* Page header */}
        <div className="flex items-start justify-between mb-8 gap-4">
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-muted-foreground hover:text-primary transition-colors duration-200 mb-3"
              data-ocid="admin.back_link"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to Portal
            </Link>
            <div className="flex items-center gap-2 mb-1">
              <ShieldCheck className="w-5 h-5 text-accent" />
              <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">
                Admin Panel
              </p>
            </div>
            <h1 className="text-3xl font-black text-foreground tracking-tight">
              Work Orders
            </h1>
          </div>
          <div className="flex items-center gap-3 mt-1">
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 font-semibold text-xs"
              onClick={() => clear()}
              data-ocid="admin.logout_button"
            >
              Log Out
            </Button>
            <Link to="/admin/work-orders/new">
              <Button
                className="gap-2 font-bold"
                data-ocid="admin.new_work_order_button"
              >
                <Plus className="w-4 h-4" />
                New Work Order
              </Button>
            </Link>
          </div>
        </div>

        {/* Loading */}
        {isLoading && (
          <div
            className="flex justify-center py-24"
            data-ocid="admin.loading_state"
          >
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
          </div>
        )}

        {/* Not-admin error — offer registration */}
        {isNotAdminError && (
          <div
            className="bg-card border border-border rounded-[2.5rem] p-12 text-center"
            data-ocid="admin.not_admin_state"
          >
            <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mx-auto mb-6">
              <UserCheck className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-xl font-black text-foreground mb-2">
              Register as Admin
            </h3>
            <p className="text-sm text-muted-foreground mb-6 max-w-xs mx-auto leading-relaxed">
              No admin has been registered yet. Click below to register your
              identity as the admin.
            </p>
            {registerError && (
              <p
                className="text-sm text-destructive font-semibold mb-4"
                data-ocid="admin.register_error_state"
              >
                {registerError}
              </p>
            )}
            <Button
              onClick={handleRegisterAdmin}
              disabled={setAdminPrincipal.isPending}
              className="gap-2 font-bold"
              data-ocid="admin.register_admin_button"
            >
              {setAdminPrincipal.isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <UserCheck className="w-4 h-4" />
              )}
              Register as Admin
            </Button>
          </div>
        )}

        {/* Generic error */}
        {isError && !isNotAdminError && (
          <div
            className="bg-destructive/10 border border-destructive/20 rounded-[2rem] p-8 text-center"
            data-ocid="admin.error_state"
          >
            <p className="text-sm text-destructive font-semibold">
              {String(error)}
            </p>
          </div>
        )}

        {/* Empty state */}
        {!isLoading && !isError && workOrders && workOrders.length === 0 && (
          <div
            className="bg-card border border-border rounded-[2.5rem] p-16 text-center"
            data-ocid="admin.empty_state"
          >
            <ClipboardList className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-black text-foreground mb-2">
              No Work Orders Yet
            </h3>
            <p className="text-muted-foreground text-sm mb-6">
              Create your first work order to get started.
            </p>
            <Link to="/admin/work-orders/new">
              <Button data-ocid="admin.empty_create_button">
                Create Work Order
              </Button>
            </Link>
          </div>
        )}

        {/* Work orders list */}
        {!isLoading && !isError && workOrders && workOrders.length > 0 && (
          <div className="space-y-4" data-ocid="admin.work_orders_list">
            {workOrders.map((wo: WorkOrderView, i: number) => {
              const cfg =
                STATUS_CONFIG[wo.status] ?? STATUS_CONFIG.Consultation;
              return (
                <div
                  key={wo.id}
                  className="bg-card border border-border rounded-[2rem] p-6 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4 transition-smooth hover:border-primary/30"
                  data-ocid={`admin.work_order.item.${i + 1}`}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1 flex-wrap">
                      <p className="text-xs font-black text-muted-foreground uppercase tracking-widest font-mono">
                        #{wo.id}
                      </p>
                      <Badge
                        variant="outline"
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${cfg.className}`}
                      >
                        {cfg.label}
                      </Badge>
                    </div>
                    <h3 className="text-lg font-black text-foreground truncate">
                      {wo.clientName}
                    </h3>
                    {wo.projectDescription && (
                      <p className="text-sm text-muted-foreground truncate">
                        {wo.projectDescription}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground mt-1">
                      Created {formatTimestamp(wo.createdAt)}
                      {wo.estimatedFinishDate &&
                        ` · Est. finish: ${wo.estimatedFinishDate}`}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        navigate({ to: "/portal", search: { id: wo.id } })
                      }
                      className="gap-1.5 font-semibold"
                      data-ocid={`admin.view_portal_button.${i + 1}`}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      View
                    </Button>
                    <Link to="/admin/work-orders/$id" params={{ id: wo.id }}>
                      <Button
                        variant="outline"
                        size="sm"
                        className="gap-1.5 font-semibold"
                        data-ocid={`admin.edit_button.${i + 1}`}
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                        Edit
                      </Button>
                    </Link>
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-1.5 font-semibold text-destructive hover:bg-destructive/10 border-destructive/20"
                      onClick={() => handleDelete(wo.id)}
                      disabled={deletingId === wo.id}
                      data-ocid={`admin.delete_button.${i + 1}`}
                    >
                      {deletingId === wo.id ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="w-3.5 h-3.5" />
                      )}
                      Delete
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Layout>
  );
}
