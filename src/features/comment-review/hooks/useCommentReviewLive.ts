"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useSocket } from "@/providers/SocketProvider";
import { commentReviewKeys } from "./query-keys";

/**
 * Live updates: when the backend emits comment events over Socket.io, refresh
 * the affected queries. No-op while the socket isn't connected (mock mode).
 */
export function useCommentReviewLive() {
  const socket = useSocket();
  const qc = useQueryClient();

  useEffect(() => {
    if (!socket) return;
    const onListChange = () => qc.invalidateQueries({ queryKey: commentReviewKeys.lists() });
    const onCommentUpdated = ({ id }: { id: string }) => {
      qc.invalidateQueries({ queryKey: commentReviewKeys.detail(id) });
      onListChange();
    };
    const onRulesChange = () => qc.invalidateQueries({ queryKey: commentReviewKeys.rules() });

    // The backend's events (Socket.io, store room)
    socket.on("comment.created", onListChange);
    socket.on("comment.updated", onCommentUpdated);
    socket.on("comment-rules:updated", onRulesChange);
    return () => {
      socket.off("comment.created", onListChange);
      socket.off("comment.updated", onCommentUpdated);
      socket.off("comment-rules:updated", onRulesChange);
    };
  }, [socket, qc]);
}
