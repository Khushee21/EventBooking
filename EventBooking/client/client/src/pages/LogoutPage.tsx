import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import { logout } from '../store/authSlice';
import { useAppDispatch } from '../store/hooks';

import '../style.css';

const LogoutPage = () => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();

    useEffect(() => {
        dispatch(logout());
        navigate('/login', { replace: true });
    }, [dispatch, navigate]);

    return (
        <main
            aria-busy="true"
            aria-live="polite"
            className="logout-page"
        >
            <div className="logout-background logout-background-one" />
            <div className="logout-background logout-background-two" />

            <section className="logout-card">
                <div className="logout-icon-wrapper">
                    <svg aria-hidden="true" viewBox="0 0 24 24">
                        <path d="M10 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5" />
                        <path d="m16 8 4 4-4 4M20 12H9" />
                    </svg>
                </div>

                <span className="logout-spinner" />

                <p className="logout-eyebrow">Evently account</p>
                <h1>Signing you out</h1>

                <p className="logout-description">
                    Please wait while we securely end your session.
                </p>

                <div className="logout-progress">
                    <span />
                </div>
            </section>
        </main>
    );
};

export default LogoutPage;