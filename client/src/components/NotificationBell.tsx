// client/src/components/NotificationBell.tsx
import { useState, useEffect } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import {
  Bell,
  CheckCheck,
  Briefcase,
  MessageSquare,
  Star,
  CreditCard,
  Clock,
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { useSocket } from "@/contexts/SocketContext";
import { useLocation } from "wouter";
import { formatDistanceToNow } from "date-fns";

export default function NotificationBell() {
  const [isOpen, setIsOpen] = useState(false);
  const [, setLocation] = useLocation();
  const { socket } = useSocket();
  const utils = trpc.useUtils();

  const { data: notifications, isLoading } = trpc.notifications.list.useQuery();
  const { data: unreadCount = 0 } = trpc.notifications.unreadCount.useQuery();

  const markAsReadMutation = trpc.notifications.markAsRead.useMutation({
    onSuccess: () => {
      utils.notifications.list.invalidate();
      utils.notifications.unreadCount.invalidate();
    },
  });

  const markAllAsReadMutation = trpc.notifications.markAllAsRead.useMutation({
    onSuccess: () => {
      utils.notifications.list.invalidate();
      utils.notifications.unreadCount.invalidate();
    },
  });

  useEffect(() => {
    if (!socket) return;

    // Automatically refresh notifications when a socket event is received
    const handleNotification = () => {
      utils.notifications.list.invalidate();
      utils.notifications.unreadCount.invalidate();
    };

    socket.on("notification", handleNotification);
    return () => {
      socket.off("notification", handleNotification);
    };
  }, [socket, utils]);

  const handleNotificationClick = (notification: any) => {
    if (!notification.isRead) {
      markAsReadMutation.mutate({ id: String(notification._id) });
    }
    setIsOpen(false);

    // Route dynamically based on the notification type
    if (notification.type === "new_message" && notification.senderId) {
      setLocation(`/chat/${notification.senderId}`);
    } else if (notification.jobId) {
      setLocation(`/jobs/${notification.jobId}`);
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "new_application":
      case "application_accepted":
      case "job_completed":
        return <Briefcase className="h-4 w-4 text-blue-500" />;
      case "new_message":
        return <MessageSquare className="h-4 w-4 text-green-500" />;
      case "new_review":
        return <Star className="h-4 w-4 text-yellow-500" />;
      case "payment_received":
        return <CreditCard className="h-4 w-4 text-emerald-500" />;
      default:
        return <Bell className="h-4 w-4 text-primary" />;
    }
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="relative rounded-full hover:bg-accent border border-transparent hover:border-border transition-colors"
        >
          <Bell className="h-[1.15rem] w-[1.15rem] text-muted-foreground" />
          {unreadCount > 0 && (
            <span className="absolute top-0.5 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-white shadow-sm ring-2 ring-background">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="w-[360px] sm:w-[400px] p-0 shadow-xl border-border bg-card"
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-border bg-muted/20">
          <h4 className="font-semibold text-sm flex items-center gap-2 text-foreground">
            Notifications
            {unreadCount > 0 && (
              <Badge
                variant="secondary"
                className="text-xs bg-primary/10 text-primary hover:bg-primary/20 border-primary/20"
              >
                {unreadCount} new
              </Badge>
            )}
          </h4>
          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="h-auto p-1 px-2 text-xs text-muted-foreground hover:text-primary transition-colors"
              onClick={() => markAllAsReadMutation.mutate()}
              disabled={markAllAsReadMutation.isPending}
            >
              <CheckCheck className="h-3.5 w-3.5 mr-1" />
              Mark all read
            </Button>
          )}
        </div>

        <ScrollArea className="h-[400px] max-h-[60vh] overflow-y-auto">
          {isLoading ? (
            <div className="flex items-center justify-center h-32">
              <span className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></span>
            </div>
          ) : !notifications || notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-48 text-center px-4">
              <div className="bg-muted p-4 rounded-full mb-3 shadow-inner border border-border">
                <Bell className="h-6 w-6 text-muted-foreground/50" />
              </div>
              <p className="text-sm font-medium text-foreground">
                All caught up!
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                You have no new notifications right now.
              </p>
            </div>
          ) : (
            <div className="flex flex-col divide-y divide-border">
              {notifications.map((notification: any) => (
                <div
                  key={String(notification._id)}
                  onClick={() => handleNotificationClick(notification)}
                  className={`flex gap-3 p-4 cursor-pointer transition-colors ${
                    !notification.isRead
                      ? "bg-primary/5 hover:bg-primary/10"
                      : "hover:bg-accent/50"
                  }`}
                >
                  <div className="mt-1 flex-shrink-0 bg-background border border-border/60 p-2 rounded-full shadow-sm h-8 w-8 flex items-center justify-center">
                    {getIcon(notification.type)}
                  </div>
                  <div className="flex-1 space-y-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p
                        className={`text-sm leading-tight truncate ${
                          !notification.isRead
                            ? "font-semibold text-foreground"
                            : "font-medium text-foreground/80"
                        }`}
                      >
                        {notification.title}
                      </p>
                      {!notification.isRead && (
                        <span className="flex-shrink-0 w-2 h-2 rounded-full bg-primary mt-1 shadow-sm" />
                      )}
                    </div>
                    <p
                      className={`text-xs line-clamp-2 ${!notification.isRead ? "text-foreground/90" : "text-muted-foreground"}`}
                    >
                      {notification.message}
                    </p>
                    <p className="text-[10px] text-muted-foreground flex items-center gap-1 pt-1 font-medium">
                      <Clock className="w-3 h-3" />
                      {formatDistanceToNow(new Date(notification.createdAt), {
                        addSuffix: true,
                      })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>

        {notifications && notifications.length > 0 && (
          <div className="p-2 border-t border-border bg-muted/20 text-center">
            <p className="text-[10px] text-muted-foreground py-0.5 uppercase tracking-wider font-semibold">
              End of notifications
            </p>
          </div>
        )}
      </PopoverContent>
    </Popover>
  );
}
