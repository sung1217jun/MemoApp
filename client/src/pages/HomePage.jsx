import React from 'react';
import useStore from '../stores/userStore';
import MemoList from '../components/MemoList';
import './Pages.css'; // 새로 만든 CSS 파일을 임포트합니다.

function HomePage() {
    const { user } = useStore();

    return (
        <>
            {user ? (
                <MemoList />
            ) : (
                // 👇 이 div에 className을 추가하여 스타일을 적용합니다.
                <div className="page-container">
                    <h1>메모 앱에 오신 것을 환영합니다!</h1>
                    <p>로그인하여 메모를 작성하고 관리해보세요.</p>
                </div>
            )}
        </>
    );
}

export default HomePage;
