import React, { useState, useEffect } from 'react';
import axios from 'axios';
import useStore from '../stores/userStore';
import './Pages.css';
import './Form.css';

function SettingsPage() {
    const { accessToken } = useStore();

    // 사용자의 2차 비밀번호 설정 여부를 저장하는 상태
    const [hasSecondaryPw, setHasSecondaryPw] = useState(null);

    // 입력 폼의 상태들
    const [currentPassword, setCurrentPassword] = useState('');
    const [currentSecondaryPw, setCurrentSecondaryPw] = useState('');
    const [newSecondaryPassword, setNewSecondaryPassword] = useState('');

    // 페이지가 처음 로드될 때 2차 비밀번호 상태를 서버에서 가져옴
    useEffect(() => {
        const checkStatus = async () => {
            try {
                const response = await axios.get('http://localhost:7777/api/settings/secondary-password/status', {
                    headers: { Authorization: `Bearer ${accessToken}` },
                });
                setHasSecondaryPw(response.data.hasSecondaryPassword);
            } catch (error) {
                console.error('상태 확인 실패', error);
            }
        };
        checkStatus();
    }, [accessToken]);

    // 폼 제출 핸들러
    const handleSubmit = async (e) => {
        e.preventDefault();
        const url = 'http://localhost:7777/api/settings/secondary-password';

        // 2차 비밀번호가 이미 설정된 경우와 아닌 경우를 구분하여 서버에 보낼 데이터 구성
        const payload = hasSecondaryPw
            ? { currentPassword: currentSecondaryPw, newSecondaryPassword } // 변경 시
            : { currentPassword, newSecondaryPassword }; // 최초 설정 시

        try {
            await axios.post(url, payload, {
                headers: { Authorization: `Bearer ${accessToken}` },
            });
            alert('2차 비밀번호가 성공적으로 처리되었습니다.');
            // 성공 후 입력 필드 초기화 및 상태 갱신
            setCurrentPassword('');
            setCurrentSecondaryPw('');
            setNewSecondaryPassword('');
            setHasSecondaryPw(true);
        } catch (error) {
            alert('오류: ' + (error.response?.data?.message || 'Server error'));
        }
    };

    // 로딩 중일 때 표시할 내용
    if (hasSecondaryPw === null) {
        return (
            <div className="page-container">
                <h2>로딩 중...</h2>
            </div>
        );
    }

    // 조건부 렌더링: 2차 비밀번호 설정 여부에 따라 다른 폼을 보여줌
    return (
        <div className="page-container">
            {hasSecondaryPw ? (
                // --- 2차 비밀번호 변경 폼 ---
                <form onSubmit={handleSubmit} className="form-container">
                    <h2>2차 비밀번호 변경</h2>
                    <input
                        type="password"
                        value={currentSecondaryPw}
                        onChange={(e) => setCurrentSecondaryPw(e.target.value)}
                        placeholder="현재 2차 비밀번호"
                        required
                    />
                    <input
                        type="password"
                        value={newSecondaryPassword}
                        onChange={(e) => setNewSecondaryPassword(e.target.value)}
                        placeholder="변경할 2차 비밀번호"
                        required
                    />
                    <button type="submit">변경</button>
                </form>
            ) : (
                // --- 2차 비밀번호 최초 설정 폼 ---
                <form onSubmit={handleSubmit} className="form-container">
                    <h2>2차 비밀번호 설정</h2>
                    <input
                        type="password"
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="비밀번호 (로그인 시)"
                        required
                    />
                    <input
                        type="password"
                        value={newSecondaryPassword}
                        onChange={(e) => setNewSecondaryPassword(e.target.value)}
                        placeholder="새 2차 비밀번호"
                        required
                    />
                    <button type="submit">설정</button>
                </form>
            )}
        </div>
    );
}

export default SettingsPage;
