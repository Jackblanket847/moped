/*
 * MOPED Media Manager
 * Admin-only file upload and management UI backed by S3 storage
 */
import { useRef, useState } from "react";
import { Upload, Trash2, FileImage, File, Loader2, X, HardDrive } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

interface Props {
  open: boolean;
  onClose: () => void;
}

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatDate(date: Date | string) {
  return new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

export default function MediaManager({ open, onClose }: Props) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const utils = trpc.useUtils();

  const { data: files = [], isLoading } = trpc.storage.list.useQuery(undefined, { enabled: open });

  const upload = trpc.storage.upload.useMutation({
    onSuccess: () => {
      utils.storage.list.invalidate();
      toast.success("File uploaded successfully.");
      setUploading(false);
    },
    onError: (err) => {
      toast.error(err.message || "Upload failed.");
      setUploading(false);
    },
  });

  const deleteFile = trpc.storage.delete.useMutation({
    onSuccess: () => {
      utils.storage.list.invalidate();
      toast.success("File deleted.");
    },
  });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      toast.error("File must be under 10 MB.");
      return;
    }
    setUploading(true);
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = (reader.result as string).split(",")[1];
      upload.mutate({
        filename: file.name,
        mimeType: file.type,
        size: file.size,
        dataBase64: base64,
      });
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-[#1B3A2D] w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <HardDrive size={18} className="text-[#C9A84C]" />
            <span className="font-label text-white font-semibold tracking-[0.1em] uppercase text-sm">
              Media Manager
            </span>
          </div>
          <button onClick={onClose} className="text-white/50 hover:text-white transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Upload area */}
        <div className="px-6 py-4 border-b border-white/10">
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            accept="image/*,application/pdf,.doc,.docx"
            onChange={handleFileChange}
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
            className="w-full border-2 border-dashed border-white/20 hover:border-[#C9A84C]/60 text-white/50 hover:text-white/80 py-6 flex flex-col items-center gap-2 transition-colors duration-200 disabled:opacity-50"
          >
            {uploading ? (
              <>
                <Loader2 size={24} className="animate-spin text-[#C9A84C]" />
                <span className="font-label text-xs tracking-wide uppercase">Uploading...</span>
              </>
            ) : (
              <>
                <Upload size={24} />
                <span className="font-label text-xs tracking-wide uppercase">Click to Upload File</span>
                <span className="font-body text-xs text-white/30">Images, PDFs, Documents — max 10 MB</span>
              </>
            )}
          </button>
        </div>

        {/* File list */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 size={24} className="animate-spin text-[#C9A84C]" />
            </div>
          ) : files.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 gap-3">
              <File size={32} className="text-white/20" />
              <p className="font-body text-white/40 text-sm">No files uploaded yet</p>
            </div>
          ) : (
            <div className="space-y-2">
              {files.map((file) => (
                <div
                  key={file.id}
                  className="flex items-center gap-4 p-3 bg-white/5 hover:bg-white/8 transition-colors group"
                >
                  <div className="w-8 h-8 bg-[#C9A84C]/10 flex items-center justify-center shrink-0">
                    {file.mimeType.startsWith("image/") ? (
                      <FileImage size={16} className="text-[#C9A84C]" />
                    ) : (
                      <File size={16} className="text-[#C9A84C]" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-body text-white/80 text-sm truncate">{file.originalName}</p>
                    <div className="flex items-center gap-3 mt-0.5">
                      <span className="font-label text-white/30 text-xs">{formatSize(file.size)}</span>
                      <span className="font-label text-white/20 text-xs">·</span>
                      <span className="font-label text-white/30 text-xs">{formatDate(file.createdAt)}</span>
                    </div>
                  </div>
                  <a
                    href={file.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-label text-[#C9A84C] text-xs tracking-wide uppercase opacity-0 group-hover:opacity-100 transition-opacity hover:underline"
                  >
                    View
                  </a>
                  <button
                    onClick={() => deleteFile.mutate({ id: file.id })}
                    className="text-white/20 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100 p-1"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-white/10">
          <p className="font-label text-white/30 text-xs tracking-wide text-center uppercase">
            {files.length} file{files.length !== 1 ? "s" : ""} stored in S3
          </p>
        </div>
      </div>
    </div>
  );
}
