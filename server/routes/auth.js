const express = require('express');
const jwt = require('jsonwebtoken');
const router = express.Router();

// JWT 토큰 생성 함수
const generateToken = (payload, secret, expiresIn) => {
    return jwt.sign(payload, secret, { expiresIn });
};

// 회원가입
router.post('/signup', async (req, res) => {
    const { email, passwd } = req.body;
    const pool = req.pool;
    try {
        //  데이터베이스에 날짜를 직접 넣어주도록 수정된 SQL 구문입니다.
        const sql = 'INSERT INTO members (email, passwd, createdAt) VALUES (?, ?, NOW())';
        await pool.query(sql, [email, passwd]);
        res.status(201).json({ result: 'success', message: '회원가입 성공' });
    } catch (err) {
        res.status(500).json({ result: 'failure', message: 'DB 오류', error: err.message });
    }
});

// 로그인
router.post('/login', async (req, res) => {
    const { email, passwd } = req.body;
    const pool = req.pool;
    try {
        const sql = 'SELECT id, email FROM members WHERE email = ? AND passwd = ?';
        const [results] = await pool.query(sql, [email, passwd]);

        if (results.length > 0) {
            const user = results[0];
            const accessToken = generateToken({ id: user.id, email: user.email }, process.env.ACCESS_SECRET, '1h');
            const refreshToken = generateToken({ id: user.id }, process.env.REFRESH_SECRET, '1d');

            const updateSql = 'UPDATE members SET refreshtoken = ? WHERE id = ?';
            await pool.query(updateSql, [refreshToken, user.id]);

            res.json({
                result: 'success',
                data: { email: user.email },
                accessToken,
                refreshToken,
            });
        } else {
            res.status(401).json({ result: 'failure', message: '이메일 또는 비밀번호가 일치하지 않습니다.' });
        }
    } catch (err) {
        res.status(500).json({ error: 'DB 오류', details: err.message });
    }
});

module.exports = router;
