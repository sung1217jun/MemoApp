import { Routes, Route, Link, useNavigate } from 'react-router-dom';
import useStore from './stores/userStore';
import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import SignUpPage from './pages/SignUpPage';
import SettingsPage from './pages/SettingsPage'; // SettingsPage 임포트
import './App.css';

function App() {
    const { user, logout } = useStore();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="app-container">
            <header className="app-header">
                <div className="header-logo">
                    <Link to="/">MemoApp</Link>
                </div>
                <nav className="header-nav">
                    {user ? (
                        <>
                            <Link to="/settings">2차 비밀번호 설정</Link>
                            <span>
                                <strong>{user.email}</strong>님
                            </span>
                            <button onClick={handleLogout}>로그아웃</button>
                        </>
                    ) : (
                        <>
                            <Link to="/login">로그인</Link>
                            <Link to="/signup">회원가입</Link>
                        </>
                    )}
                </nav>
            </header>

            <main className="app-main">
                <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/signup" element={<SignUpPage />} />
                    <Route path="/settings" element={<SettingsPage />} />
                </Routes>
            </main>

            <footer className="app-footer">
                <p>&copy; 2025 MemoApp Project. All rights reserved.</p>
            </footer>
        </div>
    );
}

export default App;
