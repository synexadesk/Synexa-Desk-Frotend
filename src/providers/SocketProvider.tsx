"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { socket } from "@/lib/socket";
import type { Socket } from "socket.io-client";

const SocketContext = createContext<Socket | null>(null);

export function SocketProvider({ children }: { children: React.ReactNode }) {
  const [sock, setSock] = useState<Socket | null>(null);

  useEffect(() => {
    setSock(socket);
  }, []);

  return <SocketContext.Provider value={sock}>{children}</SocketContext.Provider>;
}

export const useSocket = () => useContext(SocketContext);
