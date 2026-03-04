import { Server } from 'socket.io';
import type { Server as HTTPServer } from 'http';
export declare const initSocket: (server: HTTPServer) => Server<import("socket.io").DefaultEventsMap, import("socket.io").DefaultEventsMap, import("socket.io").DefaultEventsMap, any>;
export declare const getIO: () => Server<import("socket.io").DefaultEventsMap, import("socket.io").DefaultEventsMap, import("socket.io").DefaultEventsMap, any>;
export declare const emitNotification: (userId: string, notification: any) => void;
//# sourceMappingURL=socket.d.ts.map