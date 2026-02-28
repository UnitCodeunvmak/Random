import { Server } from 'socket.io';
import { createClient } from 'redis';
import { createAdapter } from '@socket.io/redis-adapter';
import http from 'http';

export class WebSocketService {
    private static io: Server;

    static async init(server: http.Server) {
        const pubClient = createClient({ url: process.env.REDIS_URL || 'redis://localhost:6379' });
        const subClient = pubClient.duplicate();

        await Promise.all([pubClient.connect(), subClient.connect()]);

        this.io = new Server(server, {
            cors: {
                origin: "*",
                methods: ["GET", "POST"]
            },
            adapter: createAdapter(pubClient, subClient)
        });

        this.io.on('connection', (socket) => {
            console.log(`Socket connected: ${socket.id}`);

            socket.on('join_room', (room) => {
                socket.join(room);
            });

            socket.on('disconnect', () => {
                console.log(`Socket disconnected: ${socket.id}`);
            });
        });

        return this.io;
    }

    static getIO() {
        if (!this.io) throw new Error('WebSocket IO not initialized');
        return this.io;
    }

    static emitToUser(userId: string, event: string, data: any) {
        this.io.to(`user:${userId}`).emit(event, data);
    }

    static emitToRoom(room: string, event: string, data: any) {
        this.io.to(room).emit(event, data);
    }
}
