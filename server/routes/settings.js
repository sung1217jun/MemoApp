const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');

// Access Token 검증 미들웨어
const verifyAccessToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ message: 'Access Token이 필요합니다.' });

    jwt.verify(token, process.env.ACCESS_SECRET, (err, user) => {
        if (err) return res.status(403).json({ message: '유효하지 않은 Access Token입니다.' });
        req.user = user;
        next();
    });
};

// 2차 비밀번호 설정 상태 확인 API
router.get('/secondary-password/status', verifyAccessToken, async (req, res) => {
    const userId = req.user.id;
    const pool = req.pool;
    try {
        const [rows] = await pool.query('SELECT secondary_passwd FROM members WHERE id = ?', [userId]);
        const hasSecondaryPassword = !!rows[0]?.secondary_passwd;
        res.json({ hasSecondaryPassword });
    } catch (err) {
        res.status(500).json({ error: 'DB 오류', details: err.message });
    }
});

// 2차 비밀번호 설정/변경 API
router.post('/secondary-password', verifyAccessToken, async (req, res) => {
    // 프론트엔드에서는 'currentPassword' 키로 현재 비밀번호 또는 현재 2차 비밀번호를 보냅니다.
    const { currentPassword, newSecondaryPassword } = req.body;
    const userId = req.user.id;
    const pool = req.pool;

    try {
        const [rows] = await pool.query('SELECT passwd, secondary_passwd FROM members WHERE id = ?', [userId]);
        if (rows.length === 0) {
            return res.status(404).json({ message: '사용자를 찾을 수 없습니다.' });
        }

        const user = rows[0];

        // 시나리오 1: 2차 비밀번호가 이미 설정된 경우 (변경)
        if (user.secondary_passwd) {
            if (user.secondary_passwd !== currentPassword) {
                return res.status(403).json({ message: '현재 2차 비밀번호가 일치하지 않습니다.' });
            }
        }
        // 시나리오 2: 2차 비밀번호가 없는 경우 (최초 설정)
        else {
            // DB의 'passwd'(로그인 비번)와 프론트에서 받은 'currentPassword'를 비교합니다.
            if (user.passwd !== currentPassword) {
                return res.status(403).json({ message: '현재 비밀번호가 일치하지 않습니다.' });
            }
        }

        // 인증 성공 시, 새로운 2차 비밀번호로 업데이트
        await pool.query('UPDATE members SET secondary_passwd = ? WHERE id = ?', [newSecondaryPassword, userId]);

        res.json({ message: '2차 비밀번호가 성공적으로 처리되었습니다.' });
    } catch (err) {
        res.status(500).json({ error: 'DB 오류', details: err.message });
    }
});

module.exports = router;
