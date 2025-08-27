import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './Pages.css'; // 공유 페이지 스타일 임포트
import './Form.css'; // 새로 만든 폼 스타일 임포트

function SignUpPage() {
    const [email, setEmail] = useState('');
    const [passwd, setPasswd] = useState('');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post('http://localhost:7777/api/auth/signup', { email, passwd });
            alert('회원가입 성공! 로그인 페이지로 이동합니다.');
            navigate('/login');
        } catch (error) {
            alert('회원가입 실패: ' + (error.response?.data?.message || 'Server error'));
        }
    };

    return (
        <div className="page-container">
            <form onSubmit={handleSubmit} className="form-container">
                <h2>회원가입</h2>
                <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="이메일"
                    required
                />
                <input
                    type="password"
                    value={passwd}
                    onChange={(e) => setPasswd(e.target.value)}
                    placeholder="비밀번호"
                    required
                />
                <button type="submit">가입하기</button>
            </form>
        </div>
    );
}

export default SignUpPage;
