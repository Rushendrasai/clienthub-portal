import { FileIcon } from "@/components/FileIcon";
import { Button } from "@/components/ui/button";
import { useAddFileRecord, useDeleteFile } from "@/hooks/useQueries";
import { FileCategory, formatFileSize, formatTimestamp } from "@/types";
import type { WorkOrderView } from "@/types";
import {
  ExternalLink,
  FolderOpen,
  Loader2,
  Trash2,
  Upload,
} from "lucide-react";
import { useRef, useState } from "react";

interface AdminFileUploadProps {
  workOrder: WorkOrderView;
}

const CATEGORIES: { value: FileCategory; label: string }[] = [
  { value: FileCategory.Contracts, label: "Contracts" },
  { value: FileCategory.Photos, label: "Photos" },
  { value: FileCategory.Invoices, label: "Invoices" },
  { value: FileCategory.ClientUploads, label: "Client Uploads" },
];

export function AdminFileUpload({ workOrder }: AdminFileUploadProps) {
  const [activeCategory, setActiveCategory] = useState<FileCategory>(
    FileCategory.Contracts,
  );
  const [uploadCategory, setUploadCategory] = useState<FileCategory>(
    FileCategory.Contracts,
  );
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const addFileRecord = useAddFileRecord();
  const deleteFile = useDeleteFile();

  const filteredFiles = workOrder.files.filter(
    (f) => f.category === activeCategory,
  );

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    setUploadError(null);
    try {
      await addFileRecord.mutateAsync({
        workOrderId: workOrder.id,
        file: {
          id: `file-${Date.now()}`,
          name: file.name,
          size: BigInt(file.size),
          category: uploadCategory,
          storageKey: file.name,
          uploadedAt: BigInt(Date.now()) * BigInt(1_000_000),
          uploadedBy: "admin",
        },
      });
    } catch (err) {
      setUploadError(String(err));
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  }

  async function handleDelete(fileId: string) {
    if (!window.confirm("Delete this file record? This cannot be undone."))
      return;
    setDeletingId(fileId);
    try {
      await deleteFile.mutateAsync({ workOrderId: workOrder.id, fileId });
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <div
      className="bg-card border border-border rounded-[2.5rem] p-8 shadow-sm"
      data-ocid="file_upload.panel"
    >
      <h2 className="text-xl font-black text-foreground mb-6">
        Document Vault
      </h2>

      {/* Upload area */}
      <div
        className="bg-muted/40 border border-dashed border-border rounded-2xl p-6 mb-6"
        data-ocid="file_upload.dropzone"
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4">
          <div className="flex-1 space-y-2">
            <p className="text-xs font-black uppercase tracking-widest text-muted-foreground">
              Upload Category
            </p>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.value}
                  type="button"
                  onClick={() => setUploadCategory(cat.value)}
                  className={`px-3 py-1.5 rounded-full text-xs font-bold transition-smooth border ${
                    uploadCategory === cat.value
                      ? "bg-primary text-primary-foreground border-primary shadow-sm"
                      : "bg-background text-muted-foreground border-border hover:border-primary/40 hover:text-foreground"
                  }`}
                  data-ocid={`file_upload.category_button.${cat.label.toLowerCase().replace(/\s+/g, "_")}`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex-shrink-0">
            <input
              ref={fileInputRef}
              type="file"
              className="hidden"
              onChange={handleFileChange}
              data-ocid="file_upload.file_input"
            />
            <Button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isUploading}
              className="gap-2 font-bold h-10"
              data-ocid="file_upload.upload_button"
            >
              {isUploading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Upload className="w-4 h-4" />
              )}
              {isUploading ? "Uploading…" : "Upload File"}
            </Button>
          </div>
        </div>

        {uploadError && (
          <p
            className="text-xs text-destructive font-semibold mt-3"
            data-ocid="file_upload.error_state"
          >
            {uploadError}
          </p>
        )}
      </div>

      {/* Category tabs */}
      <div className="flex gap-1 mb-4 border-b border-border pb-1 overflow-x-auto">
        {CATEGORIES.map((cat) => {
          const count = workOrder.files.filter(
            (f) => f.category === cat.value,
          ).length;
          return (
            <button
              key={cat.value}
              type="button"
              onClick={() => setActiveCategory(cat.value)}
              className={`flex items-center gap-1.5 px-4 py-2 text-xs font-bold rounded-t-lg transition-smooth whitespace-nowrap border-b-2 -mb-px ${
                activeCategory === cat.value
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
              data-ocid={`file_upload.tab.${cat.label.toLowerCase().replace(/\s+/g, "_")}`}
            >
              {cat.label}
              {count > 0 && (
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-black ${
                    activeCategory === cat.value
                      ? "bg-primary/15 text-primary"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* File list */}
      {filteredFiles.length === 0 ? (
        <div
          className="py-10 flex flex-col items-center justify-center text-center"
          data-ocid="file_upload.empty_state"
        >
          <FolderOpen className="w-10 h-10 text-muted-foreground mb-3" />
          <p className="text-sm font-semibold text-muted-foreground">
            No files in this category
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Upload a file above to get started.
          </p>
        </div>
      ) : (
        <div className="space-y-3" data-ocid="file_upload.file_list">
          {filteredFiles.map((file, i) => (
            <div
              key={file.id}
              className="group flex items-center justify-between p-4 bg-muted/30 hover:bg-secondary/40 rounded-2xl transition-smooth"
              data-ocid={`file_upload.file.item.${i + 1}`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 bg-card rounded-xl flex items-center justify-center shadow-xs flex-shrink-0">
                  <FileIcon filename={file.name} className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <a
                    href={file.storageKey}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-sm font-bold text-foreground hover:text-primary transition-colors duration-200 flex items-center gap-1 truncate"
                    data-ocid={`file_upload.file.link.${i + 1}`}
                  >
                    <span className="truncate">{file.name}</span>
                    <ExternalLink className="w-3 h-3 flex-shrink-0 opacity-50" />
                  </a>
                  <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-tighter">
                    {formatFileSize(file.size)} · Uploaded{" "}
                    {formatTimestamp(file.uploadedAt)} by {file.uploadedBy}
                  </p>
                </div>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="ml-2 text-muted-foreground hover:text-destructive flex-shrink-0 opacity-0 group-hover:opacity-100 transition-smooth"
                onClick={() => handleDelete(file.id)}
                disabled={deletingId === file.id}
                data-ocid={`file_upload.delete_button.${i + 1}`}
              >
                {deletingId === file.id ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Trash2 className="w-4 h-4" />
                )}
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
