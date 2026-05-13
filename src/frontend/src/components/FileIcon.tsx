import { File, FileText, Image } from "lucide-react";

interface FileIconProps {
  filename: string;
  className?: string;
}

export function FileIcon({ filename, className = "w-6 h-6" }: FileIconProps) {
  const ext = filename.split(".").pop()?.toLowerCase() ?? "";

  if (["pdf", "doc", "docx", "txt", "contract"].includes(ext)) {
    return <FileText className={`${className} text-destructive`} />;
  }
  if (["jpg", "jpeg", "png", "gif", "webp", "svg", "heic"].includes(ext)) {
    return <Image className={`${className} text-primary`} />;
  }
  return <File className={`${className} text-muted-foreground`} />;
}
