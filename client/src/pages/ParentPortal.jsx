import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { LogOut, User, ChevronDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const ParentPortal = () => {
    const { user, logout } = useAuth();
    const [children, setChildren] = useState([]);
    const [selectedChild, setSelectedChild] = useState(null);
    const [disciplineRecords, setDisciplineRecords] = useState([]);
    const [grades, setGrades] = useState([]);
    const [attendance, setAttendance] = useState([]);
    const navigate = useNavigate();

    // 1. Fetch all linked children on mount
    useEffect(() => {
        if (user) {
            fetchChildren();
        }
    }, [user]);

    // 2. Fetch specific data when selected child changes
    useEffect(() => {
        if (selectedChild) {
            fetchChildDetails(selectedChild.id);
        }
    }, [selectedChild]);

    const fetchChildren = async () => {
        try {
            const res = await axios.get('/api/parents/children');
            if (res.data.length > 0) {
                setChildren(res.data);
                setSelectedChild(res.data[0]); // Default to first child
            }
        } catch (error) {
            console.error('Error fetching children:', error);
        }
    };

    const fetchChildDetails = async (studentId) => {
        try {
            // Fetch discipline
            const disciplineRes = await axios.get(`/api/discipline/student/${studentId}`);
            setDisciplineRecords(disciplineRes.data);

            // Placeholder for grades/attendance if endpoints existed specific to student
            // For now, valid endpoints might be missing, so we'll keep empty or mock if needed
            // Assuming grades/attendance endpoints might exist or need to be added. 
            // Previous code had: setChildData({ student: firstStudent, grades: [], attendance: [] });
            // So we'll keep them empty for now unless we find endpoints.
            setGrades([]);
            setAttendance([]);
        } catch (error) {
            console.error('Error fetching child details:', error);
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

    const getSeverityColor = (severity) => {
        switch (severity) {
            case 'low': return 'bg-yellow-100 text-yellow-800';
            case 'medium': return 'bg-orange-100 text-orange-800';
            case 'high': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const getMistakeLabel = (type) => {
        const labels = {
            late: 'Late Arrival',
            fighting: 'Fighting',
            homework_missing: 'Homework Missing',
            disruption: 'Class Disruption',
            disrespect: 'Disrespect',
            cheating: 'Cheating',
            uniform: 'Uniform Violation',
            other: 'Other'
        };
        return labels[type] || type;
    };

    if (!user) return null;

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-green-600 text-white p-4 sm:p-6 shadow-md">
                <div className="max-w-6xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-4">
                    <div>
                        <h1 className="text-2xl font-bold">Parent Portal</h1>
                        <p className="text-green-100 opacity-90">Welcome, {user.name}</p>
                    </div>

                    <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 bg-green-700 hover:bg-green-800 px-4 py-2 rounded transition-colors text-sm font-medium"
                    >
                        <LogOut size={18} />
                        Logout
                    </button>
                </div>
            </div>

            {/* Child Selector (only if > 1 child) */}
            {children.length > 1 && (
                <div className="bg-white border-b sticky top-0 z-10">
                    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 overflow-x-auto">
                        <div className="flex gap-2">
                            {children.map(child => (
                                <button
                                    key={child.id}
                                    onClick={() => setSelectedChild(child)}
                                    className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-colors whitespace-nowrap
                                        ${selectedChild?.id === child.id
                                            ? 'bg-green-100 text-green-700 border border-green-200'
                                            : 'bg-gray-50 text-gray-600 hover:bg-gray-100 border border-transparent'}`}
                                >
                                    <User size={16} />
                                    {child.name}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* Content */}
            <div className="max-w-6xl mx-auto p-4 sm:p-6">
                {!selectedChild ? (
                    <div className="text-center py-12">
                        <p className="text-gray-500">Loading student data...</p>
                    </div>
                ) : (
                    <>
                        {/* Child Info Card */}
                        <div className="bg-white p-6 rounded-lg shadow mb-6 border-l-4 border-green-500">
                            <div className="flex items-center gap-4">
                                <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center border border-green-100">
                                    <User className="text-green-600" size={32} />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-bold text-gray-800">{selectedChild.name}</h2>
                                    <p className="text-gray-500">Roll Number: <span className="font-mono bg-gray-100 px-1 rounded">{selectedChild.roll_number}</span></p>
                                </div>
                            </div>
                        </div>

                        {/* Stats */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                            <div className="bg-white p-6 rounded-lg shadow hover:shadow-md transition-shadow">
                                <h3 className="font-semibold mb-2 text-gray-700">Attendance</h3>
                                {attendance.length > 0 ? (
                                    <>
                                        <p className="text-4xl font-bold text-green-600">
                                            {calculateAttendancePercentage()}%
                                        </p>
                                        <p className="text-sm text-gray-500 mt-1">
                                            {attendance.filter(a => a.status === 'present').length} / {attendance.length} days
                                        </p>
                                    </>
                                ) : (
                                    <p className="text-gray-400 italic">No attendance data recorded</p>
                                )}
                            </div>

                            <div className="bg-white p-6 rounded-lg shadow hover:shadow-md transition-shadow">
                                <h3 className="font-semibold mb-2 text-gray-700">Subjects Enrolled</h3>
                                <p className="text-4xl font-bold text-blue-600">{grades.length}</p>
                                <p className="text-sm text-gray-500 mt-1">Active courses</p>
                            </div>
                        </div>

                        {/* Grades */}
                        <div className="bg-white rounded-lg shadow mb-6 overflow-hidden">
                            <div className="p-4 border-b bg-gray-50">
                                <h2 className="text-lg font-bold text-gray-800">Academic Performance</h2>
                            </div>
                            <div className="p-6">
                                {grades.length === 0 ? (
                                    <div className="text-center py-6 text-gray-500 border-2 border-dashed rounded-lg">
                                        No grades available yet for this term
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                        {grades.map((grade, index) => (
                                            <div key={index} className="border rounded-lg p-4 text-center bg-gray-50">
                                                <h3 className="font-semibold mb-2">{grade.subject || 'Subject'}</h3>
                                                <p className="text-3xl font-bold text-blue-600">
                                                    {grade.marks_obtained}/{grade.total_marks || 100}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Discipline History */}
                        <div className="bg-white rounded-lg shadow overflow-hidden">
                            <div className="p-4 border-b bg-gray-50 flex justify-between items-center">
                                <h2 className="text-lg font-bold text-gray-800">Discipline History</h2>
                                {disciplineRecords.length > 0 && (
                                    <span className="bg-red-100 text-red-800 text-xs px-2 py-1 rounded-full font-medium">
                                        {disciplineRecords.length} Incidents
                                    </span>
                                )}
                            </div>
                            <div className="p-0">
                                {disciplineRecords.length === 0 ? (
                                    <div className="text-center py-12">
                                        <div className="inline-block p-3 rounded-full bg-green-100 mb-3">
                                            <span className="text-green-600 text-2xl">✓</span>
                                        </div>
                                        <p className="text-gray-800 font-medium">Excellent Behavior!</p>
                                        <p className="text-gray-500 text-sm mt-1">No discipline records found for {selectedChild.name}.</p>
                                    </div>
                                ) : (
                                    <div className="overflow-x-auto">
                                        <table className="w-full">
                                            <thead className="bg-gray-50 border-b">
                                                <tr>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Issue</th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Severity</th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Action Taken</th>
                                                </tr>
                                            </thead>
                                            <tbody className="bg-white divide-y divide-gray-200">
                                                {disciplineRecords.map((record, index) => (
                                                    <tr key={index} className="hover:bg-gray-50 transition-colors">
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{new Date(record.incident_date).toLocaleDateString()}</td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{getMistakeLabel(record.mistake_type)}</td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <span className={`px-2 py-1 rounded-full text-xs font-bold ${getSeverityColor(record.severity)}`}>
                                                                {record.severity.toUpperCase()}
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate" title={record.description}>{record.description}</td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600 capitalize">{record.action_taken.replace('_', ' ')}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                )}
                            </div>
                        </div>
                    </>
                )}
            </div>
        </div >
    );
};

export default ParentPortal;
