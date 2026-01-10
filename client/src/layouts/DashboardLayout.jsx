import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogOut, LayoutDashboard, Users, GraduationCap, Building, FileText, UserCog, Calendar, Table, Megaphone, Banknote, AlertCircle } from 'lucide-react';
import { useState, useEffect } from 'react';
import axios from 'axios';
import LanguageSwitcher from '../components/LanguageSwitcher';
import { useTranslation } from 'react-i18next';

const DashboardLayout = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [schoolName, setSchoolName] = useState('EduHub System');
    const [schoolLogo, setSchoolLogo] = useState('');
    const { t } = useTranslation();

    useEffect(() => {
        if (user) {
            fetchSchoolInfo();
        }
    }, [user]);

    const fetchSchoolInfo = async () => {
        try {
            // Fetch System Settings (Global Branding)
            const settingsRes = await axios.get('/api/settings');
            const settings = settingsRes.data;

            // Default to System Settings
            let name = settings.system_name || 'EduHub System';
            let logo = settings.system_logo || '';

            // If School Admin, override with School Settings
            if (user?.role === 'school_admin' && user.school_id) {
                const schoolRes = await axios.get(`/api/schools/${user.school_id}`);
                if (schoolRes.data.name) name = schoolRes.data.name;
                if (schoolRes.data.logo) logo = schoolRes.data.logo;
            }

            setSchoolName(name);
            setSchoolLogo(logo);
        } catch (error) {
            console.error('Failed to fetch info', error);
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <div className="flex h-screen bg-gray-100">
            {/* Sidebar */}
            <div className="w-64 bg-white shadow-lg flex flex-col">
                <div className="p-6 border-b flex flex-col items-center text-center">
                    {schoolLogo ? (
                        <img src={schoolLogo} alt="Logo" className="w-16 h-16 rounded-full object-cover mb-3 border-2 border-blue-50" />
                    ) : (
                        // Fallback icon if no logo
                        <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 mb-3">
                            <Building size={24} />
                        </div>
                    )}
                    <h1 className="text-lg font-bold text-gray-800 leading-tight">{schoolName}</h1>
                    <p className="text-xs text-gray-500 mt-1 uppercase tracking-wide">{user?.role?.replace('_', ' ')}</p>
                </div>

                <nav className="p-4 space-y-2 flex-1 overflow-y-auto">
                    {[
                        { path: "", label: t('nav.dashboard'), icon: LayoutDashboard, roles: ['super_admin', 'school_admin', 'teacher'], gradient: "from-blue-500 to-indigo-600" },
                        { path: "schools", label: t('nav.schools'), icon: Building, roles: ['super_admin'], gradient: "from-slate-700 to-slate-900" },
                        { path: "users", label: "Users", icon: UserCog, roles: ['super_admin'], gradient: "from-gray-600 to-gray-800" },
                        { path: "reports", label: "Reports", icon: FileText, roles: ['super_admin'], gradient: "from-green-600 to-teal-700" },

                        // School Admin
                        { path: "teachers", label: t('nav.teachers'), icon: Users, roles: ['school_admin'], gradient: "from-emerald-500 to-teal-600" },
                        { path: "students", label: t('nav.students'), icon: GraduationCap, roles: ['school_admin'], gradient: "from-violet-500 to-purple-600" },
                        { path: "classes", label: t('nav.classes'), icon: Building, roles: ['school_admin'], gradient: "from-orange-400 to-amber-600" },
                        { path: "attendance", label: t('nav.attendance'), icon: Calendar, roles: ['school_admin'], gradient: "from-rose-500 to-red-600" },
                        { path: "timetable", label: t('nav.timetable'), icon: Table, roles: ['school_admin'], gradient: "from-cyan-500 to-blue-600" },
                        { path: "grades", label: t('nav.grades'), icon: FileText, roles: ['school_admin', 'teacher'], gradient: "from-fuchsia-500 to-pink-600" },
                        { path: "fees", label: t('nav.fees'), icon: Banknote, roles: ['super_admin', 'school_admin'], gradient: "from-yellow-500 to-orange-600" },
                        { path: "announcements", label: t('nav.announcements'), icon: Megaphone, roles: ['school_admin'], gradient: "from-sky-500 to-blue-600" },
                        { path: "discipline", label: t('nav.discipline'), icon: AlertCircle, roles: ['school_admin'], gradient: "from-red-500 to-orange-600" },

                    ].map((item, index) => {
                        if (!item.roles.includes(user?.role)) return null;

                        // Check if active (simple check)
                        const isActive = location.pathname.endsWith(item.path) || (item.path === "" && location.pathname.endsWith("/"));

                        return (
                            <Link
                                key={index}
                                to={item.path}
                                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 group ${isActive
                                    ? `bg-gradient-to-r ${item.gradient} text-white shadow-md`
                                    : 'hover:bg-gray-100'
                                    }`}
                            >
                                <item.icon size={20} className={isActive ? 'text-white' : `text-gray-500 group-hover:text-gray-700`} />
                                <span className="font-medium">{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>

                <div className="p-4 border-t space-y-2">
                    <LanguageSwitcher />
                    <button
                        onClick={() => {
                            logout();
                            navigate('/login');
                        }}
                        className="w-full flex items-center gap-3 p-3 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 transition-colors"
                    >
                        <LogOut size={20} />
                        <span className="font-medium">{t('common.logout') || 'Logout'}</span>
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 overflow-auto p-8 relative">
                {/* Top Bar for Mobile/Settings Access */}
                <div className="absolute top-4 right-4 flex gap-2">
                    <Link to="settings" className="p-2 bg-white rounded-full shadow hover:bg-gray-100 text-gray-600" title="Settings">
                        <UserCog size={20} />
                    </Link>
                </div>
                <Outlet />
            </div>
        </div>
    );
};

export default DashboardLayout;
