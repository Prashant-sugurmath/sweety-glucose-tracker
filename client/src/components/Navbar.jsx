import {
    NavLink,
    useNavigate
} from "react-router-dom";

import {
    Droplet,
    LayoutDashboard,
    ClipboardList,
    ChartColumn,
    LogOut
} from "lucide-react";

import { useAuth } from "../context/AuthContext";

function Navbar() {
    const { user, logout } = useAuth();

    const navigate = useNavigate();

    const handleLogout = () => {
        logout();

        navigate("/login", { replace: true });
    };

    return (
        <header className="navbar">
            <div className="navbar-inner">

                <NavLink
                    to="/dashboard"
                    className="navbar-brand"
                >
                    <Droplet size={26} />
                    <span>Sweety</span>
                </NavLink>

                <nav className="nav-links">
                    <NavLink to="/dashboard">
                        <LayoutDashboard size={18} />
                        Dashboard
                    </NavLink>

                    <NavLink to="/readings">
                        <ClipboardList size={18} />
                        Readings
                    </NavLink>

                    <NavLink to="/reports">
                        <ChartColumn size={18} />
                        Reports
                    </NavLink>
                </nav>

                <div className="nav-user">
                    <div className="user-avatar">
                        {user?.name?.charAt(0).toUpperCase() || "U"}
                    </div>

                    <span className="nav-username">
                        {user?.name}
                    </span>

                    <button
                        className="btn btn-secondary"
                        onClick={handleLogout}
                    >
                        <LogOut size={17} />
                        Logout
                    </button>
                </div>
            </div>
        </header>
    );
}

export default Navbar;