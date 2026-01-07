import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { LogOut, BookOpen, Calendar, TrendingUp } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const StudentPortal = () => {
    const { user, logout } = useAuth();
    const [grades, setGrades] = useState([]);
    const [attendance, setAttendance] = useState([]);
    const navigate = useNavigate();

    useEffect(() => {
        if (user) {
            fetchData();
        }
    }, [user]);


    const fetchData = async () => {
        try {
            // For demo: showing placeholder data until backend is configured
            setGrades([]);
            setAttendance([]);
        } catch (error) {
            console.error('Error fetching data:', error);
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const calculateAttendancePercentage = () => {
        if (attendance.length === 0) return 0;
        const present = attendance.filter(a => a.status === 'present').length;
        return Math.round((present / attendance.length) * 100);
    };

    const getAverageGrade = () => {
        if (grades.length === 0) return 'N/A';
        const total = grades.reduce((sum, g) => sum + g.marks_obtained, 0);
        return Math.round(total / grades.length);
    };

    if (!student) return null;

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-blue-600 text-white p-6">
                <div className="max-w-6xl mx-auto flex justify-between items-center">
                    <div>
                        <h1 className="text-xl sm:text-2xl font-bold">{user.name}</h1>
                        <p className="text-blue-100 text-sm sm:text-base">Welcome, Student</p>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 bg-blue-700 px-6 py-3 rounded hover:bg-blue-800 text-base font-medium min-h-[44px]"
                    >
                        <LogOut size={20} />
                        Logout
                    </button>
                </div>
            </div>

            {/* Content */}
            <div className="max-w-6xl mx-auto p-4 sm:p-6">
                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                    <div className="bg-white p-6 rounded-lg shadow">
                        <div className="flex items-center gap-3 mb-2">
                            <Calendar className="text-blue-600" size={24} />
                            <h3 className="font-semibold">Attendance</h3>
                        </div>
                        <p className="text-3xl font-bold text-blue-600">
                            {calculateAttendancePercentage()}%
                        </p>
                        <p className="text-sm text-gray-500 mt-1">Overall Attendance</p>
                    </div>

                    <div className="bg-white p-6 rounded-lg shadow">
                        <div className="flex items-center gap-3 mb-2">
                            <TrendingUp className="text-green-600" size={24} />
                            <h3 className="font-semibold">Average Grade</h3>
                        </div>
                        <p className="text-3xl font-bold text-green-600">{getAverageGrade()}</p>
                        <p className="text-sm text-gray-500 mt-1">Out of 100</p>
                    </div>

                    <div className="bg-white p-6 rounded-lg shadow">
                        <div className="flex items-center gap-3 mb-2">
                            <BookOpen className="text-purple-600" size={24} />
                            <h3 className="font-semibold">Total Subjects</h3>
                        </div>
                        <p className="text-3xl font-bold text-purple-600">{grades.length}</p>
                        <p className="text-sm text-gray-500 mt-1">Subjects Enrolled</p>
                    </div>
                </div>

                {/* Grades Section */}
                <div className="bg-white rounded-lg shadow mb-6">
                    <div className="p-6 border-b">
                        <h2 className="text-xl font-bold">My Grades</h2>
                    </div>
                    <div className="p-6">
                        {grades.length === 0 ? (
                            <p className="text-gray-500 text-center py-8">No grades available yet</p>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {grades.map((grade, index) => (
                                    <div key={index} className="border rounded-lg p-4">
                                        <div className="flex justify-between items-start mb-2">
                                            <h3 className="font-semibold">{grade.subject || 'Subject'}</h3>
                                            <span className="text-2xl font-bold text-blue-600">
                                                {grade.marks_obtained}
                                            </span>
                                        </div>
                                        <p className="text-sm text-gray-500">
                                            Out of {grade.total_marks || 100}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                {/* Attendance Section */}
                <div className="bg-white rounded-lg shadow">
                    <div className="p-6 border-b">
                        <h2 className="text-xl font-bold">Attendance Record</h2>
                    </div>
                    <div className="p-6">
                        {attendance.length === 0 ? (
                            <p className="text-gray-500 text-center py-8">No attendance records yet</p>
                        ) : (
                            <div className="space-y-2">
                                {attendance.slice(0, 10).map((record, index) => (
                                    <div key={index} className="flex justify-between items-center p-3 border rounded">
                                        <span>{new Date(record.date).toLocaleDateString()}</span>
                                        <span
                                            className={`px-3 py-1 rounded ${record.status === 'present'
                                                ? 'bg-green-100 text-green-800'
                                                : 'bg-red-100 text-red-800'
                                                }`}
                                        >
                                            {record.status}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default StudentPortal;
