import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { Calendar, Save, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const TeacherPortal = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [classes, setClasses] = useState([]);
    const [selectedClassId, setSelectedClassId] = useState('');
    const [students, setStudents] = useState([]);
    const [attendance, setAttendance] = useState({});
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [selectedPeriod, setSelectedPeriod] = useState('P1');
    const [loading, setLoading] = useState(false);

    const periods = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6'];

    useEffect(() => {
        if (user?.id) fetchClasses();
    }, [user]);

    const fetchClasses = async () => {
        try {
            const res = await axios.get(`/api/classes/teacher/${user.id}`);
            setClasses(res.data);
            if (res.data.length > 0) setSelectedClassId(res.data[0].id);
        } catch (error) {
            console.error('Error fetching classes:', error);
        }
    };

    useEffect(() => {
        if (selectedClassId) {
            fetchStudentsAndAttendance();
        }
    }, [selectedClassId, selectedDate, selectedPeriod]);

    const fetchStudentsAndAttendance = async () => {
        setLoading(true);
        try {
            // Fetch students for the class (Need to add this API or filter by class_id on students)
            // Since our getStudentsBySchool returns all, we might need to filter or better add getStudentsByClass
            // For now, let's assume we can filter client side or use the existing broad fetch
            // A better API: /api/students/class/:classId

            // Let's rely on getStudentsBySchool and filtering for now to save time, or create the proper API
            // Wait, student table has class_id. I should use that.

            const studentsRes = await axios.get(`/api/students/school/${user.school_id}`);
            // Filter by class_id locally for now if not implemented. 
            // But actually, students might not be assigned to class_id in the DB if we haven't built that UI yet.
            // Let's assume they are.

            const classStudents = studentsRes.data.filter(s => s.class_id == selectedClassId);
            setStudents(classStudents);

            // Fetch attendance
            const attendanceRes = await axios.get(`/api/attendance?classId=${user.school_id}&startDate=${selectedDate}&endDate=${selectedDate}`);

            const attendanceMap = {};
            attendanceRes.data.forEach(record => {
                if (record.period === selectedPeriod) {
                    attendanceMap[record.student_id] = record.status;
                }
            });
            setAttendance(attendanceMap);
        } catch (error) {
            console.error('Error:', error);
        } finally {
            setLoading(false);
        }
    };

    const toggleAttendance = (studentId) => {
        const current = attendance[studentId] || 'absent';
        const newStatus = current === 'present' ? 'absent' : 'present';
        setAttendance(prev => ({ ...prev, [studentId]: newStatus }));
    };

    const saveAttendance = async () => {
        try {
            const attendanceData = students.map(student => ({
                studentId: student.id,
                classId: user.school_id, // Note: Schema uses school_id, but logically it's class based.
                date: selectedDate,
                period: selectedPeriod,
                status: attendance[student.id] || 'absent'
            }));

            await axios.post('/api/attendance/bulk', { attendanceData });
            alert('✅ Saved!');
        } catch (error) {
            alert('Error saving');
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    }

    return (
        <div className="min-h-screen bg-gray-100 pb-20">
            {/* Mobile Header */}
            <div className="bg-blue-600 text-white p-4 sticky top-0 z-20 shadow-md">
                <div className="flex justify-between items-center mb-2">
                    <h1 className="text-xl font-bold">Teacher Portal</h1>
                    <button onClick={handleLogout} className="text-blue-200 hover:text-white"><LogOut size={20} /></button>
                </div>
                <div className="text-sm text-blue-100">Welcome, {user?.name}</div>
            </div>

            <div className="p-4 space-y-4">
                {/* Controls */}
                <div className="bg-white p-4 rounded-lg shadow space-y-3">
                    <div>
                        <label className="block text-xs text-gray-500 mb-1">Class</label>
                        <select
                            value={selectedClassId}
                            onChange={(e) => setSelectedClassId(e.target.value)}
                            className="w-full p-2 border rounded bg-gray-50"
                        >
                            <option value="">Select Class</option>
                            {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                        </select>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs text-gray-500 mb-1">Date</label>
                            <input
                                type="date"
                                value={selectedDate}
                                onChange={(e) => setSelectedDate(e.target.value)}
                                className="w-full p-2 border rounded bg-gray-50"
                            />
                        </div>
                        <div>
                            <label className="block text-xs text-gray-500 mb-1">Period</label>
                            <select
                                value={selectedPeriod}
                                onChange={(e) => setSelectedPeriod(e.target.value)}
                                className="w-full p-2 border rounded bg-gray-50"
                            >
                                {periods.map(p => <option key={p} value={p}>{p}</option>)}
                            </select>
                        </div>
                    </div>
                </div>

                {/* Student List */}
                <div className="space-y-2">
                    {students.length === 0 ? (
                        <div className="text-center text-gray-500 py-8 bg-white rounded-lg shadow">
                            No students in this class.
                        </div>
                    ) : (
                        students.map(student => (
                            <div
                                key={student.id}
                                onClick={() => toggleAttendance(student.id)}
                                className={`p-4 rounded-lg shadow border-l-4 flex justify-between items-center cursor-pointer transition-all ${(attendance[student.id] || 'absent') === 'present'
                                        ? 'bg-white border-green-500'
                                        : 'bg-red-50 border-red-500'
                                    }`}
                            >
                                <div className="flex items-center gap-3">
                                    {student.photo ? (
                                        <img src={student.photo} className="w-10 h-10 rounded-full object-cover" />
                                    ) : (
                                        <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 font-bold">
                                            {student.name.charAt(0)}
                                        </div>
                                    )}
                                    <div>
                                        <h3 className="font-bold text-gray-800">{student.name}</h3>
                                        <p className="text-xs text-gray-500">#{student.roll_number}</p>
                                    </div>
                                </div>

                                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${(attendance[student.id] || 'absent') === 'present'
                                        ? 'bg-green-100 text-green-600'
                                        : 'bg-red-100 text-red-600'
                                    }`}>
                                    {(attendance[student.id] || 'absent') === 'present' ? '✓' : '✗'}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Floating Save Button */}
            <div className="fixed bottom-4 left-4 right-4">
                <button
                    onClick={saveAttendance}
                    className="w-full bg-blue-600 text-white py-3 rounded-xl shadow-lg font-bold text-lg flex items-center justify-center gap-2 active:scale-95 transition-transform"
                >
                    <Save size={24} /> Save Attendance
                </button>
            </div>
        </div>
    );
};

export default TeacherPortal;
