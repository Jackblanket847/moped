/*
 * MOPED Notification Panel
 * Slide-in panel showing all notifications with mark-read and delete actions
 * Admin-only: visible only when user.role === 'admin'
 */
import { useEffect, useRef } from "react";
import { X, CheckCheck, Trash2, Bell, Info, CheckCircle, AlertTriangle, AlertCircle } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

interface Props {
  open: boolean;
  onClose: () => void;
}

const typeIcon = {
  info: <Info size={14} className="text-blue-400" />,
  success: <CheckCircle size={14} className="text-green-400" />,
  warning: <AlertTriangle size={14} className="text-amber-400" />,
  alert: <AlertCircle size={14} className="text-red-400" />,
};

const typeBorder = {
  info: "border-l-blue-400",
  success: "border-l-green-400",
  warning: "border-l-amber-400",
  alert: "border-l-red-400",
};

function formatTime(date: Date | string) {
  const d = new Date(date);
  const now = new Date();
  const diff = (now.getTime() - d.getTime()) / 1000;
  if (diff < 60) return "Just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

export default function NotificationPanel({ open, onClose }: Props) {
  const panelRef = useRef<HTMLDivElement>(null);
  const utils = trpc.useUtils();

  const { data: notifs = [], isLoading } = trpc.notifications.list.useQuery(undefined, {
    enabled: open,
    refetchInterval: open ? 15000 : false,
  });

  const markRead = trpc.notifications.markRead.useMutation({
    onSuccess: () => utils.notifications.list.invalidate(),
  });

  const markAllRead = trpc.notifications.markAllRead.useMutation({
    onSuccess: () => {
      utils.notifications.list.invalidate();
      utils.notifications.unreadCount.invalidate();
      toast.success("All notifications marked as read.");
    },
  });

  const deleteNotif = trpc.notifications.delete.useMutation({
    onSuccess: () => {
      utils.notifications.list.invalidate();
      utils.notifications.unreadCount.invalidate();
    },
  });

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open, onClose]);

  const unread = notifs.filter((n) => !n.isRead).length;

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-40 bg-black/20 backdrop-blur-sm transition-opacity duration-300 ${
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        onClick={onClose}
      />

      {/* Panel */}
      <div
        ref={panelRef}
        className={`fixed top-0 right-0 h-full w-full max-w-sm z-50 bg-[#1B3A2D] shadow-2xl flex flex-col transition-transform duration-400 ease-in-out ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <Bell size={18} className="text-[#C9A84C]" />
            <span className="font-label text-white font-semibold tracking-[0.1em] uppercase text-sm">
              Notifications
            </span>
            {unread > 0 && (
              <span className="bg-[#C9A84C] text-[#1B3A2D] text-xs font-bold px-2 py-0.5 rounded-full font-label">
                {unread}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {unread > 0 && (
              <button
                onClick={() => markAllRead.mutate()}
                className="text-white/50 hover:text-[#C9A84C] transition-colors duration-200 p-1"
                title="Mark all as read"
              >
                <CheckCheck size={16} />
              </button>
            )}
            <button
              onClick={onClose}
              className="text-white/50 hover:text-white transition-colors duration-200 p-1"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Notification List */}
        <div className="flex-1 overflow-y-auto">
          {isLoading ? (
            <div className="flex items-center justify-center h-32">
              <div className="w-6 h-6 border-2 border-[#C9A84C]/30 border-t-[#C9A84C] rounded-full animate-spin" />
            </div>
          ) : notifs.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 gap-3">
              <Bell size={32} className="text-white/20" />
              <p className="font-body text-white/40 text-sm">No notifications yet</p>
            </div>
          ) : (
            <div className="divide-y divide-white/5">
              {notifs.map((notif) => (
                <div
                  key={notif.id}
                  className={`relative px-6 py-4 border-l-2 ${typeBorder[notif.type]} ${
                    notif.isRead ? "opacity-60" : "bg-white/5"
                  } hover:bg-white/8 transition-colors duration-200 group`}
                  onClick={() => {
                    if (!notif.isRead) {
                      markRead.mutate({ id: notif.id });
                      utils.notifications.unreadCount.invalidate();
                    }
                  }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2 flex-1 min-w-0">
                      <span className="mt-0.5 shrink-0">{typeIcon[notif.type]}</span>
                      <div className="min-w-0">
                        <p className={`font-label text-sm tracking-wide ${notif.isRead ? "text-white/60" : "text-white"}`}>
                          {notif.title}
                        </p>
                        <p className="font-body text-white/50 text-xs mt-1 leading-relaxed line-clamp-2">
                          {notif.content}
                        </p>
                        <p className="font-label text-white/30 text-xs mt-2 tracking-wide">
                          {formatTime(notif.createdAt)}
                        </p>
                      </div>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteNotif.mutate({ id: notif.id });
                      }}
                      className="shrink-0 text-white/20 hover:text-red-400 transition-colors duration-200 opacity-0 group-hover:opacity-100 p-1"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                  {!notif.isRead && (
                    <div className="absolute top-4 right-10 w-2 h-2 bg-[#C9A84C] rounded-full" />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-white/10">
          <p className="font-label text-white/30 text-xs tracking-wide text-center uppercase">
            {notifs.length} total · {unread} unread
          </p>
        </div>
      </div>
    </>
  );
}
