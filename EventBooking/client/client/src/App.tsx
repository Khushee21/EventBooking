import { type ReactNode, useEffect } from 'react';
import {
    Navigate,
    NavLink,
    Route,
    Routes,
    useLocation,
} from 'react-router-dom';

import { useAppDispatch, useAppSelector } from './store/hooks';
import { fetchEvents } from './store/eventSlice';

import BookingConfirmationPage from './pages/BookingConfirmationPage';
import BookingHistoryPage from './pages/BookingHistoryPage';
import EventDetailsPage from './pages/EventDetailsPage';
import EventListingPage from './pages/EventListingPage';
import LoginPage from './pages/LoginPage';
import LogoutPage from './pages/LogoutPage';
import RegisterPage from './pages/RegisterPage';
import { SeatSelectionPage } from './pages/SeatSelectionPage';

import './style.css';

interface RequireAuthProps {
    children: ReactNode;
}

const RequireAuth = ({ children }: RequireAuthProps) => {
    const location = useLocation();
    const { user } = useAppSelector((state) => state.auth);

    if (!user) {
        const redirect = `${location.pathname}${location.search}`;

        return (
            <Navigate
                replace
                state={{ from: location }}
                to={`/login?redirect=${encodeURIComponent(redirect)}`}
            />
        );
    }

    return children;
};

const Brand = () => (
    <NavLink aria-label="Evently home" className="app-brand" to="/events">
        <span className="app-brand-icon">
            <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="M4 7a2 2 0 0 0 2-2h12a2 2 0 0 0 2 2v3a2.5 2.5 0 0 0 0 5v3a2 2 0 0 0-2 2H6a2 2 0 0 0-2-2v-3a2.5 2.5 0 0 0 0-5Z" />
                <path d="M13 7v2M13 11v2M13 15v2" />
            </svg>
        </span>

        <span>Evently</span>
    </NavLink>
);

const AppNavigation = () => {
    const { user } = useAppSelector((state) => state.auth);

    const getNavLinkClass = ({
        isActive,
    }: {
        isActive: boolean;
    }) => `app-nav-link${isActive ? ' app-nav-link-active' : ''}`;

    return (
        <header className="app-header">
            <div className="app-header-inner">
                <Brand />

                <nav aria-label="Main navigation" className="app-navigation">
                    <NavLink className={getNavLinkClass} to="/events">
                        <svg aria-hidden="true" viewBox="0 0 24 24">
                            <rect height="16" rx="2" width="18" x="3" y="5" />
                            <path d="M7 3v4M17 3v4M3 10h18" />
                        </svg>
                        <span>Events</span>
                    </NavLink>

                    {user && (
                        <NavLink className={getNavLinkClass} to="/history">
                            <svg aria-hidden="true" viewBox="0 0 24 24">
                                <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
                                <path d="M3 3v5h5M12 7v5l3 2" />
                            </svg>
                            <span>My bookings</span>
                        </NavLink>
                    )}
                </nav>

                <div className="app-account-actions">
                    {user ? (
                        <>
                            <div className="app-user">
                                <span className="app-user-avatar">
                                    {user.name?.trim().charAt(0).toUpperCase() || 'U'}
                                </span>

                                <span className="app-user-details">
                                    <strong>{user.name || 'Evently user'}</strong>
                                    <small>{user.email}</small>
                                </span>
                            </div>

                            <NavLink className="app-logout-button" to="/logout">
                                <svg aria-hidden="true" viewBox="0 0 24 24">
                                    <path d="M10 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h5" />
                                    <path d="m16 8 4 4-4 4M20 12H9" />
                                </svg>
                                <span>Logout</span>
                            </NavLink>
                        </>
                    ) : (
                        <>
                            <NavLink className="app-login-link" to="/login">
                                Sign in
                            </NavLink>

                            <NavLink className="app-register-button" to="/register">
                                Create account
                            </NavLink>
                        </>
                    )}
                </div>
            </div>
        </header>
    );
};

const AppRoutes = () => (
    <Routes>
        <Route element={<Navigate replace to="/events" />} path="/" />

        <Route element={<LoginPage />} path="/login" />
        <Route element={<RegisterPage />} path="/register" />

        <Route element={<EventListingPage />} path="/events" />
        <Route element={<EventDetailsPage />} path="/events/:id" />

        <Route
            element={
                <RequireAuth>
                    <SeatSelectionPage />
                </RequireAuth>
            }
            path="/events/:id/select-seats"
        />

        <Route
            element={
                <RequireAuth>
                    <BookingConfirmationPage />
                </RequireAuth>
            }
            path="/confirmation"
        />

        <Route
            element={
                <RequireAuth>
                    <BookingHistoryPage />
                </RequireAuth>
            }
            path="/history"
        />

        <Route element={<LogoutPage />} path="/logout" />

        <Route
            element={
                <section className="app-not-found">
                    <span>404</span>
                    <h1>Page not found</h1>
                    <p>
                        The page you’re looking for may have moved or no longer
                        exists.
                    </p>
                    <NavLink to="/events">Explore events</NavLink>
                </section>
            }
            path="*"
        />
    </Routes>
);

const App = () => {
    const dispatch = useAppDispatch();
    const location = useLocation();

    useEffect(() => {
        dispatch(fetchEvents());
    }, [dispatch]);

    const isAuthenticationPage = [
        '/login',
        '/register',
        '/logout',
    ].includes(location.pathname);

    if (isAuthenticationPage) {
        return <AppRoutes />;
    }

    return (
        <div className="app-shell">
            <AppNavigation />

            <main className="app-content">
                <AppRoutes />
            </main>

            <footer className="app-footer">
                <Brand />
                <p>
                    © {new Date().getFullYear()} Evently. Discover experiences
                    worth remembering.
                </p>
            </footer>
        </div>
    );
};

export default App;