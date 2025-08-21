import { io } from "socket.io-client";
const backend = process.env.REACT_APP_BACKEND_URL || "http://localhost:5000";
export const socket = io(backend, { transports: ['websocket'] });
