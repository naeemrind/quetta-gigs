import { useParams, Link } from "wouter";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { useSocket } from "@/contexts/SocketContext";
import {
  Loader2,
  Send,
  User,
  ArrowLeft,
  Check,
  CheckCheck,
} from "lucide-react";
import { toast } from "sonner";

export default function Chat() {
  const { userId } = useParams();
  const { user } = useAuth();
  const { socket, connected } = useSocket();

  const [messages, setMessages] = useState<any[]>([]);
  const [messageText, setMessageText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const otherUserId = userId || "";

  // Load conversation history.
  // This backend call also marks unread messages from otherUserId as read and emits a socket event to them.
  const { data: conversation, isLoading } =
    trpc.messages.getConversation.useQuery(
      { userId: otherUserId },
      { enabled: !!otherUserId && !!user?._id }
    );

  // Fallback to determine the other user's name
  const otherUserName =
    messages.find(m => String(m.senderId) === otherUserId)?.senderName ||
    `User ${otherUserId.slice(-4).toUpperCase()}`;

  useEffect(() => {
    if (conversation) {
      setMessages(conversation);
    }
  }, [conversation]);

  // Socket event listeners for real-time messaging and read receipts
  useEffect(() => {
    if (!socket) return;

    const handleNewMessage = (msg: any) => {
      // If the incoming message belongs to this specific conversation
      if (
        String(msg.senderId) === otherUserId ||
        String(msg.receiverId) === otherUserId
      ) {
        setMessages(prev => {
          if (prev.some(m => String(m._id) === String(msg._id))) return prev;
          return [...prev, msg];
        });
      }
    };

    const handleMessagesRead = (data: { readerId: string }) => {
      // If the person we are chatting with just read our messages
      if (String(data.readerId) === otherUserId) {
        setMessages(prev =>
          prev.map(m =>
            String(m.senderId) === String(user?._id) ? { ...m, isRead: 1 } : m
          )
        );
      }
    };

    socket.on("new_message", handleNewMessage);
    socket.on("messages_read", handleMessagesRead);

    return () => {
      socket.off("new_message", handleNewMessage);
      socket.off("messages_read", handleMessagesRead);
    };
  }, [socket, otherUserId, user?._id]);

  // Auto scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMutation = trpc.messages.send.useMutation({
    onSuccess: newMessage => {
      if (newMessage) {
        setMessages(prev => {
          if (prev.some(m => String(m._id) === String(newMessage._id)))
            return prev;
          return [...prev, newMessage];
        });
      }
      setMessageText("");
    },
    onError: error => {
      toast.error(error.message || "Failed to send message");
    },
  });

  const handleSend = () => {
    if (!messageText.trim()) return;
    sendMutation.mutate({
      receiverId: otherUserId,
      message: messageText.trim(),
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Date formatting helpers
  const formatTime = (dateString: string | Date) => {
    return new Date(dateString).toLocaleTimeString("en-PK", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const formatDateLabel = (dateString: string | Date) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return "Today";
    } else if (date.toDateString() === yesterday.toDateString()) {
      return "Yesterday";
    } else {
      return date.toLocaleDateString("en-PK", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    }
  };

  // Group messages by date
  const groupedMessages: Record<string, any[]> = messages.reduce(
    (acc: Record<string, any[]>, msg: any) => {
      const dateLabel = formatDateLabel(msg.createdAt);
      if (!acc[dateLabel]) {
        acc[dateLabel] = [];
      }
      acc[dateLabel].push(msg);
      return acc;
    },
    {}
  );

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen bg-slate-50">
        <Loader2 className="animate-spin w-10 h-10 text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F7F7] flex flex-col">
      {/* Top bar */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="container mx-auto max-w-3xl px-4 h-16 flex items-center gap-4">
          <Link
            href={
              (user as any)?.userRole === "provider"
                ? "/provider-dashboard"
                : "/customer-dashboard"
            }
          >
            <Button
              variant="ghost"
              size="icon"
              className="shrink-0 rounded-full hover:bg-slate-100"
            >
              <ArrowLeft className="w-5 h-5 text-slate-700" />
            </Button>
          </Link>

          <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center shrink-0">
            <User className="w-5 h-5 text-primary" />
          </div>

          <div className="flex-1 min-w-0">
            <h2 className="font-bold text-slate-900 truncate">
              {otherUserName}
            </h2>
            <div className="flex items-center gap-1.5">
              {connected ? (
                <>
                  <div className="w-2 h-2 rounded-full bg-green-500" />
                  <span className="text-xs font-medium text-green-600">
                    Online
                  </span>
                </>
              ) : (
                <>
                  <div className="w-2 h-2 rounded-full bg-slate-300" />
                  <span className="text-xs font-medium text-slate-500">
                    Connecting…
                  </span>
                </>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Chat area */}
      <div className="flex-1 container mx-auto max-w-3xl flex flex-col h-[calc(100vh-64px)]">
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {messages.length === 0 ? (
            <div className="flex items-center justify-center h-full">
              <Card className="p-8 text-center bg-white shadow-sm border-dashed max-w-sm rounded-2xl">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Send className="w-8 h-8 text-primary ml-1" />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-2">
                  Start the Conversation
                </h3>
                <p className="text-slate-500 text-sm leading-relaxed">
                  Send a message to discuss details, negotiate prices, or
                  clarify requirements securely.
                </p>
              </Card>
            </div>
          ) : (
            (Object.entries(groupedMessages) as [string, any[]][]).map(
              ([dateLabel, msgs]) => (
                <div key={dateLabel} className="space-y-4">
                  {/* Date Divider */}
                  <div className="flex justify-center my-6">
                    <span className="bg-slate-200/70 text-slate-600 text-xs font-semibold px-4 py-1.5 rounded-full shadow-sm">
                      {dateLabel}
                    </span>
                  </div>

                  {/* Messages for this date */}
                  {msgs.map((msg: any) => {
                    const isMine = String(msg.senderId) === String(user?._id);
                    return (
                      <div
                        key={String(msg._id)}
                        className={`flex ${isMine ? "justify-end" : "justify-start"}`}
                      >
                        <div
                          className={`max-w-[85%] sm:max-w-[75%] px-4 py-3 shadow-sm relative group flex flex-col ${
                            isMine
                              ? "bg-primary text-primary-foreground rounded-2xl rounded-tr-sm"
                              : "bg-white text-slate-800 border border-slate-200 rounded-2xl rounded-tl-sm"
                          }`}
                        >
                          <p className="text-[15px] leading-relaxed whitespace-pre-wrap break-words">
                            {msg.message}
                          </p>

                          <div
                            className={`flex items-center justify-end gap-1.5 mt-1.5 ${
                              isMine
                                ? "text-primary-foreground/80"
                                : "text-slate-400"
                            }`}
                          >
                            <span className="text-[10px] font-medium tracking-wide">
                              {formatTime(msg.createdAt)}
                            </span>

                            {/* Read Receipts for Sender */}
                            {isMine && (
                              <span className="ml-0.5">
                                {msg.isRead === 1 ? (
                                  <CheckCheck className="w-3.5 h-3.5 text-blue-200" />
                                ) : (
                                  <Check className="w-3.5 h-3.5 opacity-70" />
                                )}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )
            )
          )}
          <div ref={messagesEndRef} className="h-4" />
        </div>

        {/* Input Area */}
        <div className="bg-[#F7F7F7] p-3 sm:p-4 pb-6">
          <div className="flex items-end gap-2 max-w-3xl mx-auto relative bg-white p-1.5 pl-4 pr-1.5 rounded-3xl border border-slate-200 shadow-sm focus-within:border-primary/50 focus-within:ring-2 focus-within:ring-primary/20 transition-all">
            <Input
              placeholder="Type your message here..."
              value={messageText}
              onChange={e => setMessageText(e.target.value)}
              onKeyDown={handleKeyDown}
              className="flex-1 border-0 bg-transparent shadow-none focus-visible:ring-0 px-0 py-6 text-[15px] rounded-none"
              disabled={sendMutation.isPending}
              autoComplete="off"
            />
            <Button
              onClick={handleSend}
              disabled={sendMutation.isPending || !messageText.trim()}
              size="icon"
              className={`h-11 w-11 rounded-full shrink-0 transition-all ${messageText.trim() ? "bg-primary shadow-md hover:shadow-lg" : "bg-slate-200 text-slate-400 hover:bg-slate-200 cursor-not-allowed"}`}
            >
              {sendMutation.isPending ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Send className="w-5 h-5 ml-0.5" />
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
