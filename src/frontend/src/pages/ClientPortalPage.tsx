import { FileCategory } from "@/backend";
import type { FileRecord } from "@/backend";
import { ActivityLog } from "@/components/ActivityLog";
import { FileIcon } from "@/components/FileIcon";
import { Layout } from "@/components/Layout";
import { ProgressStepper } from "@/components/ProgressStepper";
import { TrustBadge } from "@/components/TrustBadge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  useAddFileRecord,
  useGetStorageUploadUrl,
  useWorkOrder,
} from "@/hooks/useQueries";
import {
  WORK_ORDER_STEPS,
  formatFileSize,
  formatTimestamp,
  getActiveStepIndex,
} from "@/types";
import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Download,
  FileText,
  FolderUp,
  Image as ImageIcon,
  Mail,
  Receipt,
  Upload,
} from "lucide-react";
import { useRef, useState } from "react";

const CATEGORY_DEFS: {
  cat: FileCategory;
  label: string;
  icon: React.ReactNode;
  color: string;
}[] = [
  {
    cat: FileCategory.Contracts,
    label: "Contracts",
    icon: <FileText className="w-4 h-4" />,
    color: "text-destructive",
  },
  {
    cat: FileCategory.Photos,
    label: "Photos",
    icon: <ImageIcon className="w-4 h-4" />,
    color: "text-primary",
  },
  {
    cat: FileCategory.Invoices,
    label: "Invoices",
    icon: <Receipt className="w-4 h-4" />,
    color: "text-accent",
  },
  {
    cat: FileCategory.ClientUploads,
    label: "Client Uploads",
    icon: <FolderUp className="w-4 h-4" />,
    color: "text-muted-foreground",
  },
];

function FileRow({ file }: { file: FileRecord }) {
  return (
    <a
      href={file.storageKey}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex items-center justify-between p-4 bg-muted/30 hover:bg-secondary rounded-2xl transition-smooth cursor-pointer"
      data-ocid="vault.file.item"
    >
      <div className="flex items-center gap-4 min-w-0">
        <div className="w-10 h-10 bg-card rounded-xl flex items-center justify-center shadow-sm flex-shrink-0">
          <FileIcon filename={file.name} className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-bold text-foreground truncate">
            {file.name}
          </p>
          <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-tighter">
            {formatTimestamp(file.uploadedAt)} &bull;{" "}
            {formatFileSize(file.size)}
          </p>
        </div>
      </div>
      <Download className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors duration-200" />
    </a>
  );
}

export default function ClientPortalPage() {
  const { id: workOrderId } = useSearch({ from: "/portal" });
  const navigate = useNavigate();

  // All hooks must be called unconditionally before any early returns
  const {
    data: workOrder,
    isLoading,
    isError,
    error,
  } = useWorkOrder(workOrderId ?? null);
  const addFileRecord = useAddFileRecord();
  const getUploadUrl = useGetStorageUploadUrl();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadState, setUploadState] = useState<
    "idle" | "uploading" | "success" | "error"
  >("idle");
  const [uploadMessage, setUploadMessage] = useState("");

  if (!workOrderId) {
    navigate({ to: "/" });
    return null;
  }

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !workOrderId) return;
    setUploadState("uploading");
    setUploadMessage("Uploading your file...");
    try {
      const uploadUrl = await getUploadUrl.mutateAsync({
        workOrderId,
        fileName: file.name,
      });
      await fetch(uploadUrl, { method: "PUT", body: file });
      const record: FileRecord = {
        id: `${Date.now()}-${file.name}`,
        name: file.name,
        size: BigInt(file.size),
        storageKey: uploadUrl.split("?")[0],
        category: FileCategory.ClientUploads,
        uploadedAt: BigInt(Date.now()) * BigInt(1_000_000),
        uploadedBy: "client",
      };
      await addFileRecord.mutateAsync({ workOrderId, file: record });
      setUploadState("success");
      setUploadMessage("File uploaded successfully!");
    } catch {
      setUploadState("error");
      setUploadMessage("Upload failed. Please try again.");
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
      setTimeout(() => {
        setUploadState("idle");
        setUploadMessage("");
      }, 4000);
    }
  }

  const activeStep = workOrder ? getActiveStepIndex(workOrder.status) : 0;

  if (isLoading) {
    return (
      <Layout>
        <div
          className="max-w-5xl mx-auto px-6 space-y-6"
          data-ocid="portal.loading_state"
        >
          <Skeleton className="h-8 w-40 rounded-full" />
          <Skeleton className="h-56 w-full rounded-[2.5rem]" />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Skeleton className="lg:col-span-2 h-72 rounded-[2.5rem]" />
            <Skeleton className="h-72 rounded-[2.5rem]" />
          </div>
        </div>
      </Layout>
    );
  }

  if (isError || !workOrder) {
    return (
      <Layout>
        <div className="max-w-5xl mx-auto px-6" data-ocid="portal.error_state">
          <div className="bg-destructive/10 border border-destructive/20 rounded-[2.5rem] p-10 text-center">
            <AlertCircle className="w-10 h-10 text-destructive mx-auto mb-4" />
            <p className="text-lg font-black text-foreground mb-2">
              Work Order Not Found
            </p>
            <p className="text-sm text-muted-foreground mb-6">
              {error instanceof Error
                ? error.message
                : `We couldn't find work order "${workOrderId}". Please check the number and try again.`}
            </p>
            <Link to="/">
              <Button
                variant="outline"
                className="rounded-full gap-2"
                data-ocid="portal.error.back_button"
              >
                <ArrowLeft className="w-4 h-4" /> Back to Lookup
              </Button>
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-5xl mx-auto px-6 space-y-8" data-ocid="portal.page">
        {/* HEADER AREA */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 flex-wrap">
            <Link
              to="/"
              className="flex items-center gap-1.5 text-sm font-semibold text-muted-foreground hover:text-primary transition-colors duration-200"
              data-ocid="portal.back_link"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Lookup
            </Link>
            <span className="text-border text-xs">|</span>
            <span
              className="bg-secondary text-secondary-foreground px-4 py-1 rounded-full text-xs font-black uppercase tracking-wider"
              data-ocid="portal.work_order_badge"
            >
              #{workOrder.id}
            </span>
          </div>
          {workOrder.estimatedFinishDate && (
            <div className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground">
              <Calendar className="w-4 h-4 text-primary" />
              <span>Est. Finish:</span>
              <span className="text-foreground">
                {workOrder.estimatedFinishDate}
              </span>
            </div>
          )}
        </div>

        {/* PROGRESS TRACKER */}
        <div
          className="bg-card border border-border rounded-[2.5rem] p-8 md:p-12 shadow-sm"
          data-ocid="portal.progress.card"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-xs font-black text-primary uppercase tracking-widest mb-2">
                Current Status
              </h2>
              <h3 className="text-3xl font-black text-foreground">
                {workOrder.clientName}
              </h3>
              <p className="text-sm text-muted-foreground mt-1">
                {workOrder.projectDescription}
              </p>
            </div>
            <span className="bg-secondary text-secondary-foreground px-4 py-1.5 rounded-full text-xs font-bold border border-border self-start sm:self-auto">
              {WORK_ORDER_STEPS[activeStep]?.label ?? workOrder.status}
            </span>
          </div>
          <ProgressStepper steps={WORK_ORDER_STEPS} activeStep={activeStep} />
        </div>

        {/* FILE VAULT + SIDEBAR */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* FILE VAULT */}
          <div
            className="lg:col-span-2 bg-card border border-border rounded-[2.5rem] p-8 shadow-sm space-y-8"
            data-ocid="vault.section"
          >
            <h3 className="text-xl font-black text-foreground">
              Document Vault
            </h3>

            {CATEGORY_DEFS.map(({ cat, label, icon, color }) => {
              const files = workOrder.files.filter((f) => f.category === cat);
              if (files.length === 0) return null;
              return (
                <div key={cat} className="space-y-2">
                  <div className={`flex items-center gap-2 ${color}`}>
                    {icon}
                    <h4 className="text-xs font-black uppercase tracking-widest">
                      {label}
                    </h4>
                    <span className="ml-auto text-xs font-bold text-muted-foreground">
                      {files.length}
                    </span>
                  </div>
                  {files.map((file) => (
                    <FileRow key={file.id} file={file} />
                  ))}
                </div>
              );
            })}

            {workOrder.files.length === 0 && (
              <div
                className="py-10 text-center text-sm text-muted-foreground"
                data-ocid="vault.empty_state"
              >
                No documents have been added yet.
              </div>
            )}

            {/* CLIENT UPLOAD */}
            <div className="border-t border-border pt-6">
              <h4 className="text-xs font-black uppercase tracking-widest text-muted-foreground mb-4">
                Upload Documents
              </h4>
              <div
                className="flex flex-col items-center gap-4 p-6 bg-muted/30 border-2 border-dashed border-border rounded-2xl"
                data-ocid="vault.dropzone"
              >
                <Upload className="w-8 h-8 text-muted-foreground" />
                <p className="text-sm text-muted-foreground text-center">
                  Drop signed documents or photos here
                </p>
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  id="client-upload-input"
                  onChange={handleFileUpload}
                  accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                />
                <Button
                  type="button"
                  variant="outline"
                  className="rounded-full gap-2 text-sm"
                  data-ocid="vault.upload_button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadState === "uploading"}
                >
                  {uploadState === "uploading" ? (
                    <>
                      <span className="w-4 h-4 border-2 border-muted-foreground/40 border-t-muted-foreground rounded-full animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4" />
                      Choose File
                    </>
                  )}
                </Button>
                {uploadMessage && (
                  <p
                    className={`text-xs font-semibold ${
                      uploadState === "success"
                        ? "text-accent"
                        : uploadState === "error"
                          ? "text-destructive"
                          : "text-muted-foreground"
                    }`}
                    data-ocid={
                      uploadState === "success"
                        ? "vault.upload.success_state"
                        : uploadState === "error"
                          ? "vault.upload.error_state"
                          : "vault.upload.loading_state"
                    }
                  >
                    {uploadMessage}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* SIDEBAR */}
          <div className="space-y-6">
            {/* NEED HELP */}
            <div
              className="bg-primary rounded-[2.5rem] p-8 text-primary-foreground shadow-lg"
              data-ocid="portal.help.card"
            >
              <h4 className="font-black text-lg mb-2">Need Help?</h4>
              <p className="text-primary-foreground/80 text-xs leading-relaxed mb-4">
                Contact your project manager directly for any updates or
                changes.
              </p>
              <div className="mb-6">
                <TrustBadge />
              </div>
              <a
                href="mailto:support@example.com"
                className="flex items-center justify-center gap-2 w-full bg-primary-foreground text-primary font-black py-3 rounded-2xl text-sm transition-smooth hover:bg-primary-foreground/90"
                data-ocid="portal.help.email_button"
              >
                <Mail className="w-4 h-4" />
                Email Support
              </a>
            </div>

            {/* ACTIVITY LOG */}
            <div
              className="bg-card border border-border rounded-[2.5rem] p-8 shadow-sm"
              data-ocid="portal.activity.card"
            >
              <h4 className="text-xs font-black text-muted-foreground uppercase tracking-widest mb-5">
                Activity Log
              </h4>
              <ActivityLog entries={workOrder.activityLog} />
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
