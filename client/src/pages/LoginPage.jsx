import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import useStore from '../stores/userStore';
import './Pages.css'; // 공유 페이지 스타일 임포트
import './Form.css'; // 새로 만든 폼 스타일 임포트

function LoginPage() {
    const [email, setEmail] = useState('');
    const [passwd, setPasswd] = useState('');
    const navigate = useNavigate();
    const { login } = useStore();

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const response = await axios.post('http://localhost:7777/api/auth/login', { email, passwd });
            const { data, accessToken } = response.data;
            login(data, accessToken);
            navigate('/');
        } catch (error) {
            alert('로그인 실패: ' + (error.response?.data?.message || 'Server error'));
        }
    };

    return (
        <div className="page-container">
            <form onSubmit={handleSubmit} className="form-container">
                <h2>로그인</h2>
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
                <button type="submit">로그인</button>
            </form>
        </div>
    );
}

export default LoginPage;
