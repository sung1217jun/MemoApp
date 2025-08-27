require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');

const authRoutes = require('./routes/auth');
const memoRoutes = require('./routes/memos');
const settingsRoutes = require('./routes/settings');

const app = express();
const port = 7777;

// DB 연결 풀 생성
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_DATABASE,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
});

// 미들웨어 설정
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 라우터에 DB 풀 전달
app.use((req, res, next) => {
    req.pool = pool;
    next();
});

// API 라우터 등록
app.use('/api/auth', authRoutes);
app.use('/api/memos', memoRoutes);
app.use('/api/settings', settingsRoutes);

app.listen(port, () => {
    console.log(`서버가 http://localhost:${port} 에서 실행 중입니다.`);
});
