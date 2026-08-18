const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*", // İleride site adresinle sınırlayabilirsin, şimdilik herkese açık
    methods: ["GET", "POST"]
  }
});

io.on('connection', (socket) => {
  console.log(`Bir oyuncu bağlandı: ${socket.id}`);

  // Odaya katılım
  socket.on('join_room', (roomId) => {
    socket.join(roomId);
    console.log(`Oyuncu ${socket.id}, ${roomId} odasına katıldı.`);
  });

  // Oyuncu hareketi
  socket.on('player_move', (data) => {
    socket.to(data.roomId).emit('player_move', data);
  });

  // Mermi atışı
  socket.on('player_shoot', (data) => {
    socket.to(data.roomId).emit('player_shoot', data);
  });

  // Vurulma olayı
  socket.on('player_hit', (data) => {
    socket.to(data.roomId).emit('player_hit', data);
  });

  // Round kazanma
  socket.on('round_won', (data) => {
    socket.to(data.roomId).emit('round_won', data);
  });

  // Oyun bitti senkronizasyonu
  socket.on('game_over_sync', (data) => {
    socket.to(data.roomId).emit('game_over_sync', data);
  });

  // Oyundan erken ayrılma
  socket.on('player_quit', (data) => {
    socket.to(data.roomId).emit('player_quit', data);
  });

  socket.on('disconnect', () => {
    console.log(`Oyuncu ayrıldı: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`Sunucu ${PORT} portunda çalışıyor.`);
});