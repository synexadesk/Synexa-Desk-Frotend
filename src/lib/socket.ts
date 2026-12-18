import { io } from "socket.io-client";
import { API_URL, getApiSession } from "./api-client";

// One live connection to the backend (Socket.io). AuthProvider connects it after login.
// It logs in with the same token + store as the API (read again on every reconnect, so a new token is used).
export const socket =
  typeof window !== "undefined"
    ? io(process.env.NEXT_PUBLIC_WS_URL || API_URL, {
        autoConnect: false,
        transports: ["websocket"],
        auth: (send) => {
          const session = getApiSession();
          send({ token: session?.accessToken, store: session?.storeId });
        },
      })
    : null;
