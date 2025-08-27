import React, { useState, useEffect } from 'react';
import axios from 'axios';
import useStore from '../stores/userStore';
import './MemoList.css';
import ConfirmModal from './ConfirmModal';

function MemoList() {
    const [memos, setMemos] = useState([]);
    const [newMemo, setNewMemo] = useState('');
    const { accessToken } = useStore();
    const [showConfirm, setShowConfirm] = useState(false);

    const fetchMemos = async () => {
        try {
            const response = await axios.get('http://localhost:7777/api/memos', {
                headers: { Authorization: `Bearer ${accessToken}` },
            });
            setMemos(response.data);
        } catch (error) {
            console.error('메모 로딩 실패', error);
        }
    };

    useEffect(() => {
        if (accessToken) {
            fetchMemos();
        }
    }, [accessToken]);

    const verifySecondaryPassword = async () => {
        const secondaryPassword = prompt('2차 비밀번호를 입력하세요.');
        if (!secondaryPassword) return false;
        try {
            await axios.post(
                'http://localhost:7777/api/memos/verify-secondary',
                { secondaryPassword },
                { headers: { Authorization: `Bearer ${accessToken}` } }
            );
            return true;
        } catch (error) {
            alert('2차 비밀번호가 일치하지 않습니다.');
            return false;
        }
    };

    const createMemo = async (isLocked) => {
        try {
            await axios.post(
                'http://localhost:7777/api/memos',
                { content: newMemo, isLocked },
                { headers: { Authorization: `Bearer ${accessToken}` } }
            );
            setNewMemo('');
            fetchMemos();
        } catch (error) {
            alert('메모 추가 실패');
        }
    };

    const handleAddMemo = (e) => {
        e.preventDefault();
        if (!newMemo.trim()) return;
        setShowConfirm(true);
    };

    const handleConfirmLock = async () => {
        setShowConfirm(false);
        const hasVerified = await verifySecondaryPassword();
        if (hasVerified) {
            createMemo(true);
        }
    };

    const handleCancelLock = () => {
        setShowConfirm(false);
        createMemo(false);
    };

    const handleMemoClick = async (memo) => {
        if (!memo.is_locked) return;
        const hasVerified = await verifySecondaryPassword();
        if (hasVerified) {
            try {
                const res = await axios.get(`http://localhost:7777/api/memos/${memo.id}/content`, {
                    headers: { Authorization: `Bearer ${accessToken}` },
                });
                setMemos(
                    memos.map((m) => (m.id === memo.id ? { ...m, content: res.data.content, is_locked: false } : m))
                );
            } catch (error) {
                alert('메모 내용을 불러오는데 실패했습니다.');
            }
        }
    };

    const handleDeleteMemo = async (memo) => {
        if (memo.is_locked) {
            const hasVerified = await verifySecondaryPassword();
            if (!hasVerified) return;
        }
        if (window.confirm('정말로 이 메모를 삭제하시겠습니까?')) {
            try {
                await axios.delete(`http://localhost:7777/api/memos/${memo.id}`, {
                    headers: { Authorization: `Bearer ${accessToken}` },
                });
                fetchMemos();
            } catch (error) {
                alert('메모 삭제 실패');
            }
        }
    };

    return (
        <div className="memo-container">
            <ConfirmModal
                show={showConfirm}
                message="이 메모를 잠그시겠습니까?"
                onConfirm={handleConfirmLock}
                onCancel={handleCancelLock}
            />
            <h2>나의 메모</h2>
            <form onSubmit={handleAddMemo} className="memo-input-form">
                <textarea
                    className="memo-input"
                    value={newMemo}
                    onChange={(e) => setNewMemo(e.target.value)}
                    placeholder="새로운 메모를 작성하세요..."
                    rows="3"
                />
                <button type="submit" className="memo-add-button">
                    추가
                </button>
            </form>
            <ul className="memo-list">
                {memos.map((memo) => (
                    <li key={memo.id} className="memo-item" onClick={() => handleMemoClick(memo)}>
                        <p>{memo.is_locked ? '🔒 ' + memo.content : memo.content}</p>
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteMemo(memo);
                            }}
                            className="memo-delete-button"
                        >
                            삭제
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );
}

export default MemoList;
