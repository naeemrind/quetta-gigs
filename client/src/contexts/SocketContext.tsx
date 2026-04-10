import React, { createContext, useContext, useEffect, useState } from "react";
import { io as socketIO, Socket } from "socket.io-client";
import { useAuth } from "@/_core/hooks/useAuth";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";

interface SocketContextType {
  socket: Socket | null;
  connected: boolean;
}

const SocketContext = createContext<SocketContextType>({
  socket: null,
  connected: false,
});

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [connected, setConnected] = useState(false);
  const utils = trpc.useUtils();

  useEffect(() => {
    // If no user is logged in, clean up any existing socket
    if (!user?._id) {
      if (socket) {
        socket.disconnect();
        setSocket(null);
        setConnected(false);
      }
      return;
    }

    // Connect to the Socket.io server
    const newSocket = socketIO(window.location.origin, {
      query: { userId: String(user._id) },
      transports: ["websocket", "polling"],
    });

    newSocket.on("connect", () => setConnected(true));
    newSocket.on("disconnect", () => setConnected(false));

    // Global listener for Job Applications & Acceptances
    newSocket.on(
      "notification",
      (data: {
        type: string;
        title: string;
        message: string;
        jobId?: string;
      }) => {
        // Show a live toast notification
        toast.success(data.title, {
          description: data.message,
          duration: 6000,
        });

        // Invalidate tRPC queries to instantly refresh the Dashboard UI
        if (
          data.type === "new_application" ||
          data.type === "application_accepted"
        ) {
          utils.jobs.list.invalidate();
          utils.jobs.myApplications.invalidate();
          if (data.jobId) {
            utils.jobs.getDetail.invalidate({ id: data.jobId });
          }
        }
      }
    );

    // Global listener for new chat messages
    newSocket.on("new_message", (msg: any) => {
      const currentPath = window.location.pathname;
      // If we are already on the chat page with this specific user, do not show the toast
      if (!currentPath.includes(`/chat/${msg.senderId}`)) {
        toast("New Message Received", {
          description: "You have a new message waiting for you.",
          action: {
            label: "Reply",
            onClick: () => {
              window.location.href = `/chat/${msg.senderId}`;
            },
          },
        });
      }
      // Invalidate conversation query just in case it's mounted in the background
      utils.messages.getConversation.invalidate({ userId: msg.senderId });
    });

    setSocket(newSocket);

    return () => {
      newSocket.disconnect();
    };
  }, [user?._id, utils]);

  return (
    <SocketContext.Provider value={{ socket, connected }}>
      {children}
    </SocketContext.Provider>
  );
}

// Custom hook to use the socket anywhere in the app
export const useSocket = () => useContext(SocketContext);
