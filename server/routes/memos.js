const express = require('express');
const jwt = require('jsonwebtoken');
const router = express.Router();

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

// 특정 사용자의 모든 메모 가져오기 (수정됨)
router.get('/', verifyAccessToken, async (req, res) => {
    const member_id = req.user.id;
    const pool = req.pool;
    try {
        // is_locked가 true이면 content를 숨김
        const sql =
            'SELECT id, IF(is_locked, "잠긴 메모입니다.", content) as content, createdAt, is_locked FROM memos WHERE member_id = ? ORDER BY createdAt DESC';
        const [memos] = await pool.query(sql, [member_id]);
        res.json(memos);
    } catch (err) {
        res.status(500).json({ error: 'DB 오류', details: err.message });
    }
});

// 새 메모 추가 (수정됨)
router.post('/', verifyAccessToken, async (req, res) => {
    const { content, isLocked } = req.body;
    const member_id = req.user.id;
    const pool = req.pool;
    try {
        const sql = 'INSERT INTO memos (content, member_id, is_locked) VALUES (?, ?, ?)';
        const [result] = await pool.query(sql, [content, member_id, isLocked]);
        res.status(201).json({
            id: result.insertId,
            content,
            member_id,
            is_locked: isLocked,
            message: '메모 추가 성공',
        });
    } catch (err) {
        res.status(500).json({ error: 'DB 오류', details: err.message });
    }
});

// 잠긴 메모 내용 보기/삭제를 위한 2차 비밀번호 확인 API (새로 추가)
router.post('/verify-secondary', verifyAccessToken, async (req, res) => {
    const { secondaryPassword } = req.body;
    const userId = req.user.id;
    const pool = req.pool;
    try {
        const [rows] = await pool.query('SELECT secondary_passwd FROM members WHERE id = ?', [userId]);
        if (rows.length > 0 && rows[0].secondary_passwd === secondaryPassword) {
            res.json({ success: true, message: '2차 비밀번호 인증 성공' });
        } else {
            res.status(403).json({ success: false, message: '2차 비밀번호가 일치하지 않습니다.' });
        }
    } catch (err) {
        res.status(500).json({ error: 'DB 오류', details: err.message });
    }
});

// 잠긴 메모 내용 가져오기 API (새로 추가)
router.get('/:id/content', verifyAccessToken, async (req, res) => {
    const memoId = req.params.id;
    const pool = req.pool;
    try {
        const [rows] = await pool.query('SELECT content FROM memos WHERE id = ?', [memoId]);
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: 'DB 오류', details: err.message });
    }
});

// 메모 삭제 (수정됨)
router.delete('/:id', verifyAccessToken, async (req, res) => {
    const memo_id = req.params.id;
    const member_id = req.user.id;
    const pool = req.pool;
    try {
        const sql = 'DELETE FROM memos WHERE id = ? AND member_id = ?';
        const [result] = await pool.query(sql, [memo_id, member_id]);
        if (result.affectedRows > 0) {
            res.json({ message: '메모 삭제 성공' });
        } else {
            res.status(403).json({ message: '삭제 권한이 없거나 메모가 존재하지 않습니다.' });
        }
    } catch (err) {
        res.status(500).json({ error: 'DB 오류', details: err.message });
    }
});

module.exports = router;
