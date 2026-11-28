import { createServer } from 'node:http';
import { GAME_BALANCE } from '@cos/shared';
import cors from 'cors';
import express from 'express';
import { Server as SocketServer } from 'socket.io';

const port = Number(process.env.PORT ?? 3001);
const host = process.env.HOST ?? '0.0.0.0';
const corsOrigin = process.env.CORS_ORIGIN ?? 'http://localhost:5173';

const app = express();
app.use(cors({ origin: corsOrigin }));
app.use(express.json());

app.get('/health', (_req, res) => {
  res.json({
    ok: true,
    game: 'The Call of Sorrow',
    version: '0.1.0',
    balance: GAME_BALANCE,
  });
});

const httpServer = createServer(app);
const io = new SocketServer(httpServer, {
  cors: { origin: corsOrigin },
});

io.on('connection', (socket) => {
  socket.emit('server:hello', { message: 'GAME-05: комнаты и матчи ещё не подключены' });
});

httpServer.listen(port, host, () => {
  console.log(`[cos-server] http://${host}:${port}`);
});