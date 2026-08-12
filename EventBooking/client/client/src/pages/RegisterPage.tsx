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

import { registerUser } from '../store/authSlice';
import {
    useAppDispatch,
    useAppSelector,
} from '../store/hooks';

import '../style.css';

const DEFAULT_REDIRECT = '/events';

const getSafeRedirect = (search: string) => {
    const redirect = new URLSearchParams(search).get('redirect');

    if (
        redirect &&
        redirect.startsWith('/') &&
        !redirect.startsWith('//')
    ) {
        return redirect;
    }

    return DEFAULT_REDIRECT;
};

const RegisterPage = () => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const location = useLocation();

    const { loading, error, user } = useAppSelector(
        (state) => state.auth,
    );

    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [validationError, setValidationError] = useState('');

    const redirectPath = getSafeRedirect(location.search);

    useEffect(() => {
        if (user) {
            navigate(redirectPath, { replace: true });
        }
    }, [navigate, redirectPath, user]);

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>,
    ) => {
        event.preventDefault();
        setValidationError('');

        const normalizedName = name.trim();
        const normalizedEmail = email.trim().toLowerCase();

        if (password.length < 6) {
            setValidationError(
                'Password must contain at least 6 characters.',
            );
            return;
        }

        if (password !== confirmPassword) {
            setValidationError('The passwords do not match.');
            return;
        }

        const result = await dispatch(
            registerUser({
                name: normalizedName,
                email: normalizedEmail,
                password,
            }),
        );

        if (registerUser.fulfilled.match(result)) {
            navigate(redirectPath, { replace: true });
        }
    };

    if (user) {
        return null;
    }

    return (
        <main className="register-page">
            <div className="register-shape register-shape-one" />
            <div className="register-shape register-shape-two" />

            <section className="register-layout">
                <aside className="register-visual-panel">
                    <Link className="register-brand" to="/events">
                        <span className="register-brand-icon">
                            <svg aria-hidden="true" viewBox="0 0 24 24">
                                <path d="M4 7a2 2 0 0 0 2-2h12a2 2 0 0 0 2 2v3a2.5 2.5 0 0 0 0 5v3a2 2 0 0 0-2 2H6a2 2 0 0 0-2-2v-3a2.5 2.5 0 0 0 0-5Z" />
                                <path d="M13 7v2M13 11v2M13 15v2" />
                            </svg>
                        </span>

                        <span>Evently</span>
                    </Link>

                    <div className="register-visual-content">
                        <p className="register-eyebrow">
                            Join the experience
                        </p>

                        <h1>
                            Discover events.
                            <br />
                            Make memories.
                        </h1>

                        <p>
                            Create your Evently account to reserve seats, manage
                            bookings and discover experiences you’ll love.
                        </p>

                        <div className="register-benefits">
                            <div>
                                <span>
                                    <svg aria-hidden="true" viewBox="0 0 24 24">
                                        <path d="m5 12 4 4L19 6" />
                                    </svg>
                                </span>
                                Explore upcoming events
                            </div>

                            <div>
                                <span>
                                    <svg aria-hidden="true" viewBox="0 0 24 24">
                                        <path d="m5 12 4 4L19 6" />
                                    </svg>
                                </span>
                                Reserve seats in seconds
                            </div>

                            <div>
                                <span>
                                    <svg aria-hidden="true" viewBox="0 0 24 24">
                                        <path d="m5 12 4 4L19 6" />
                                    </svg>
                                </span>
                                Manage all your bookings
                            </div>
                        </div>
                    </div>

                    <p className="register-visual-footer">
                        Your next unforgettable experience starts here.
                    </p>
                </aside>

                <section className="register-form-panel">
                    <div className="register-mobile-brand">
                        <Link className="register-brand" to="/events">
                            <span className="register-brand-icon">
                                <svg aria-hidden="true" viewBox="0 0 24 24">
                                    <path d="M4 7a2 2 0 0 0 2-2h12a2 2 0 0 0 2 2v3a2.5 2.5 0 0 0 0 5v3a2 2 0 0 0-2 2H6a2 2 0 0 0-2-2v-3a2.5 2.5 0 0 0 0-5Z" />
                                    <path d="M13 7v2M13 11v2M13 15v2" />
                                </svg>
                            </span>

                            <span>Evently</span>
                        </Link>
                    </div>

                    <div className="register-form-container">
                        <header className="register-form-header">
                            <p>Create your account</p>
                            <h2>Start your Evently journey</h2>
                            <span>
                                Enter your details to discover and book events.
                            </span>
                        </header>

                        <form
                            className="register-form"
                            noValidate
                            onSubmit={handleSubmit}
                        >
                            <div className="register-field">
                                <label htmlFor="register-name">Full name</label>

                                <div className="register-input-wrapper">
                                    <span className="register-input-icon">
                                        <svg aria-hidden="true" viewBox="0 0 24 24">
                                            <circle cx="12" cy="8" r="4" />
                                            <path d="M4 21a8 8 0 0 1 16 0" />
                                        </svg>
                                    </span>

                                    <input
                                        autoComplete="name"
                                        autoFocus
                                        id="register-name"
                                        minLength={2}
                                        onChange={(event) =>
                                            setName(event.target.value)
                                        }
                                        placeholder="Enter your full name"
                                        required
                                        type="text"
                                        value={name}
                                    />
                                </div>
                            </div>

                            <div className="register-field">
                                <label htmlFor="register-email">
                                    Email address
                                </label>

                                <div className="register-input-wrapper">
                                    <span className="register-input-icon">
                                        <svg aria-hidden="true" viewBox="0 0 24 24">
                                            <path d="M4 5h16v14H4Z" />
                                            <path d="m4 7 8 6 8-6" />
                                        </svg>
                                    </span>

                                    <input
                                        autoComplete="email"
                                        id="register-email"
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

                            <div className="register-field">
                                <label htmlFor="register-password">Password</label>

                                <div className="register-input-wrapper">
                                    <span className="register-input-icon">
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
                                        autoComplete="new-password"
                                        id="register-password"
                                        minLength={6}
                                        onChange={(event) =>
                                            setPassword(event.target.value)
                                        }
                                        placeholder="Minimum 6 characters"
                                        required
                                        type={showPassword ? 'text' : 'password'}
                                        value={password}
                                    />

                                    <button
                                        aria-label={
                                            showPassword
                                                ? 'Hide passwords'
                                                : 'Show passwords'
                                        }
                                        className="register-visibility-button"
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

                            <div className="register-field">
                                <label htmlFor="register-confirm-password">
                                    Confirm password
                                </label>

                                <div className="register-input-wrapper">
                                    <span className="register-input-icon">
                                        <svg aria-hidden="true" viewBox="0 0 24 24">
                                            <path d="M12 3 5 6v5c0 4.7 2.7 8.1 7 10 4.3-1.9 7-5.3 7-10V6Z" />
                                            <path d="m9 12 2 2 4-4" />
                                        </svg>
                                    </span>

                                    <input
                                        autoComplete="new-password"
                                        id="register-confirm-password"
                                        minLength={6}
                                        onChange={(event) =>
                                            setConfirmPassword(event.target.value)
                                        }
                                        placeholder="Enter your password again"
                                        required
                                        type={showPassword ? 'text' : 'password'}
                                        value={confirmPassword}
                                    />
                                </div>
                            </div>

                            {(validationError || error) && (
                                <div
                                    aria-live="polite"
                                    className="register-error"
                                    role="alert"
                                >
                                    <svg aria-hidden="true" viewBox="0 0 24 24">
                                        <circle cx="12" cy="12" r="9" />
                                        <path d="M12 7v6M12 17h.01" />
                                    </svg>

                                    <span>{validationError || error}</span>
                                </div>
                            )}

                            <button
                                className="register-submit-button"
                                disabled={loading}
                                type="submit"
                            >
                                {loading ? (
                                    <>
                                        <span className="register-spinner" />
                                        Creating account...
                                    </>
                                ) : (
                                    <>
                                        Create account

                                        <svg aria-hidden="true" viewBox="0 0 24 24">
                                            <path d="m9 18 6-6-6-6" />
                                        </svg>
                                    </>
                                )}
                            </button>
                        </form>

                        <p className="register-login-note">
                            Already have an account?{' '}
                            <Link
                                to={`/login${location.search
                                    ? location.search
                                    : ''
                                    }`}
                            >
                                Sign in
                            </Link>
                        </p>

                        <div className="register-security-note">
                            <svg aria-hidden="true" viewBox="0 0 24 24">
                                <path d="M12 3 5 6v5c0 4.7 2.7 8.1 7 10 4.3-1.9 7-5.3 7-10V6Z" />
                                <path d="m9 12 2 2 4-4" />
                            </svg>

                            Your information is securely protected.
                        </div>
                    </div>
                </section>
            </section>
        </main>
    );
};

export default RegisterPage;