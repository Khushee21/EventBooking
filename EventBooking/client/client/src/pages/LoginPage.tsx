import {
    type FormEvent,
    useEffect,
    useState,
} from 'react';
import {
    Link,
    useLocation,
    useNavigate,
} from 'react-router-dom';

import { loginUser } from '../store/authSlice';
import {
    useAppDispatch,
    useAppSelector,
} from '../store/hooks';

import '../style.css';

const DEFAULT_REDIRECT = '/events';

const getSafeRedirect = (search: string) => {
    const redirect = new URLSearchParams(search).get('redirect');

    // Only allow internal application paths.
    if (
        redirect &&
        redirect.startsWith('/') &&
        !redirect.startsWith('//')
    ) {
        return redirect;
    }

    return DEFAULT_REDIRECT;
};

const LoginPage = () => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const location = useLocation();

    const { loading, error, user } = useAppSelector(
        (state) => state.auth,
    );

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);

    const redirectPath = getSafeRedirect(location.search);

    useEffect(() => {
        if (user) {
            navigate(redirectPath, { replace: true });
        }
    }, [navigate, redirectPath, user]);

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();

        const normalizedEmail = email.trim().toLowerCase();

        const result = await dispatch(
            loginUser({
                email: normalizedEmail,
                password,
            }),
        );

        if (loginUser.fulfilled.match(result)) {
            navigate(redirectPath, { replace: true });
        }
    };

    if (user) {
        return null;
    }

    return (
        <main className="login-page">
            <div className="login-background-shape login-shape-one" />
            <div className="login-background-shape login-shape-two" />

            <section className="login-layout">
                <aside className="login-visual-panel">
                    <Link className="login-brand" to="/events">
                        <span className="login-brand-icon">
                            <svg aria-hidden="true" viewBox="0 0 24 24">
                                <path d="M4 7a2 2 0 0 0 2-2h12a2 2 0 0 0 2 2v3a2.5 2.5 0 0 0 0 5v3a2 2 0 0 0-2 2H6a2 2 0 0 0-2-2v-3a2.5 2.5 0 0 0 0-5Z" />
                                <path d="M13 7v2M13 11v2M13 15v2" />
                            </svg>
                        </span>

                        <span>Evently</span>
                    </Link>

                    <div className="login-visual-content">
                        <p className="login-visual-eyebrow">
                            Your next experience awaits
                        </p>

                        <h1>
                            Find events.
                            <br />
                            Reserve your seat.
                        </h1>

                        <p>
                            Sign in to select your seats, manage bookings and
                            enjoy unforgettable experiences.
                        </p>

                        <div className="login-feature-list">
                            <div>
                                <span className="login-feature-icon">
                                    <svg aria-hidden="true" viewBox="0 0 24 24">
                                        <path d="m5 12 4 4L19 6" />
                                    </svg>
                                </span>

                                <span>Secure seat reservations</span>
                            </div>

                            <div>
                                <span className="login-feature-icon">
                                    <svg aria-hidden="true" viewBox="0 0 24 24">
                                        <path d="m5 12 4 4L19 6" />
                                    </svg>
                                </span>

                                <span>Quick booking management</span>
                            </div>

                            <div>
                                <span className="login-feature-icon">
                                    <svg aria-hidden="true" viewBox="0 0 24 24">
                                        <path d="m5 12 4 4L19 6" />
                                    </svg>
                                </span>

                                <span>Real-time seat availability</span>
                            </div>
                        </div>
                    </div>

                    <p className="login-visual-footer">
                        A simple and secure event-booking experience.
                    </p>
                </aside>

                <section className="login-form-panel">
                    <div className="login-mobile-brand">
                        <Link className="login-brand" to="/events">
                            <span className="login-brand-icon">
                                <svg aria-hidden="true" viewBox="0 0 24 24">
                                    <path d="M4 7a2 2 0 0 0 2-2h12a2 2 0 0 0 2 2v3a2.5 2.5 0 0 0 0 5v3a2 2 0 0 0-2 2H6a2 2 0 0 0-2-2v-3a2.5 2.5 0 0 0 0-5Z" />
                                    <path d="M13 7v2M13 11v2M13 15v2" />
                                </svg>
                            </span>

                            <span>Evently</span>
                        </Link>
                    </div>

                    <div className="login-form-container">
                        <header className="login-form-header">
                            <p>Welcome back</p>
                            <h2>Sign in to your account</h2>

                            <span>
                                Enter your details to continue with your booking.
                            </span>
                        </header>

                        <form
                            className="login-form"
                            noValidate
                            onSubmit={handleSubmit}
                        >
                            <div className="login-field">
                                <label htmlFor="login-email">Email address</label>

                                <div className="login-input-wrapper">
                                    <span className="login-input-icon">
                                        <svg aria-hidden="true" viewBox="0 0 24 24">
                                            <path d="M4 5h16v14H4Z" />
                                            <path d="m4 7 8 6 8-6" />
                                        </svg>
                                    </span>

                                    <input
                                        autoComplete="email"
                                        autoFocus
                                        id="login-email"
                                        onChange={(event) =>
                                            setEmail(event.target.value)
                                        }
                                        placeholder="you@example.com"
                                        required
                                        type="email"
                                        value={email}
                                    />
                                </div>
                            </div>

                            <div className="login-field">
                                <div className="login-label-row">
                                    <label htmlFor="login-password">Password</label>

                                    <Link to="/forgot-password">
                                        Forgot password?
                                    </Link>
                                </div>

                                <div className="login-input-wrapper">
                                    <span className="login-input-icon">
                                        <svg aria-hidden="true" viewBox="0 0 24 24">
                                            <rect
                                                height="11"
                                                rx="2"
                                                width="16"
                                                x="4"
                                                y="10"
                                            />
                                            <path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3" />
                                        </svg>
                                    </span>

                                    <input
                                        autoComplete="current-password"
                                        id="login-password"
                                        minLength={6}
                                        onChange={(event) =>
                                            setPassword(event.target.value)
                                        }
                                        placeholder="Enter your password"
                                        required
                                        type={showPassword ? 'text' : 'password'}
                                        value={password}
                                    />

                                    <button
                                        aria-label={
                                            showPassword
                                                ? 'Hide password'
                                                : 'Show password'
                                        }
                                        className="password-visibility-button"
                                        onClick={() =>
                                            setShowPassword((current) => !current)
                                        }
                                        type="button"
                                    >
                                        {showPassword ? (
                                            <svg aria-hidden="true" viewBox="0 0 24 24">
                                                <path d="m3 3 18 18M10.6 10.7a2 2 0 0 0 2.7 2.7M9.9 4.2A10.8 10.8 0 0 1 12 4c6 0 9 8 9 8a15.7 15.7 0 0 1-2 3.2M6.6 6.6C4.2 8.2 3 12 3 12s3 8 9 8a9 9 0 0 0 4-.9" />
                                            </svg>
                                        ) : (
                                            <svg aria-hidden="true" viewBox="0 0 24 24">
                                                <path d="M3 12s3-8 9-8 9 8 9 8-3 8-9 8-9-8-9-8Z" />
                                                <circle cx="12" cy="12" r="3" />
                                            </svg>
                                        )}
                                    </button>
                                </div>
                            </div>

                            {error && (
                                <div
                                    aria-live="polite"
                                    className="login-error"
                                    role="alert"
                                >
                                    <svg aria-hidden="true" viewBox="0 0 24 24">
                                        <circle cx="12" cy="12" r="9" />
                                        <path d="M12 7v6M12 17h.01" />
                                    </svg>

                                    <span>{error}</span>
                                </div>
                            )}

                            <button
                                className="login-submit-button"
                                disabled={loading}
                                type="submit"
                            >
                                {loading ? (
                                    <>
                                        <span className="login-spinner" />
                                        Signing in...
                                    </>
                                ) : (
                                    <>
                                        Sign in

                                        <svg aria-hidden="true" viewBox="0 0 24 24">
                                            <path d="m9 18 6-6-6-6" />
                                        </svg>
                                    </>
                                )}
                            </button>
                        </form>

                        <p className="login-register-note">
                            Don’t have an account?{' '}
                            <Link to="/register">Create an account</Link>
                        </p>

                        <div className="login-security-note">
                            <svg aria-hidden="true" viewBox="0 0 24 24">
                                <path d="M12 3 5 6v5c0 4.7 2.7 8.1 7 10 4.3-1.9 7-5.3 7-10V6Z" />
                                <path d="m9 12 2 2 4-4" />
                            </svg>

                            Your account information is securely protected.
                        </div>
                    </div>
                </section>
            </section>
        </main>
    );
};

export default LoginPage;