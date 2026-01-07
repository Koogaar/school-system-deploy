import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { Calendar, Save, Calculator } from 'lucide-react';

const Attendance = () => {
  const { user } = useAuth();
  const [students, setStudents] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendance, setAttendance] = useState({});
  const [loading, setLoading] = useState(false);

  const periods = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6'];

  useEffect(() => {
    if (user?.school_id) {
      fetchData();
    }
  }, [user, selectedDate]);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch students
      const studentsRes = await axios.get(`/api/students/school/${user.school_id}`);
      setStudents(studentsRes.data);

      // Fetch attendance for selected date
      // We reuse the existing API but for a single day range
      const attendanceRes = await axios.get(`/api/attendance?classId=${user.school_id}&startDate=${selectedDate}&endDate=${selectedDate}`);

      const attendanceMap = {};
      attendanceRes.data.forEach(record => {
        const key = `${record.student_id}-${record.period}`;
        attendanceMap[key] = record.status;
      });
      setAttendance(attendanceMap);
    } catch (error) {
      console.error('Error:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleAttendance = (studentId, period) => {
    const key = `${studentId}-${period}`;
    const current = attendance[key] || 'absent';
    // Toggle logic: If present -> absent, if absent (or undefined) -> present
    // You can add more statuses if needed (late, excused)
    const newStatus = current === 'present' ? 'absent' : 'present';
    setAttendance(prev => ({ ...prev, [key]: newStatus }));
  };

  const markAllPresent = () => {
    const newAttendance = { ...attendance };
    students.forEach(student => {
      periods.forEach(period => {
        newAttendance[`${student.id}-${period}`] = 'present';
      });
    });
    setAttendance(newAttendance);
  };

  const saveAttendance = async () => {
    try {
      const attendanceData = [];
      // Iterate through students and periods to ensure we capture all states
      students.forEach(student => {
        periods.forEach(period => {
          const key = `${student.id}-${period}`;
          const status = attendance[key] || 'absent'; // Default to absent if not set

          attendanceData.push({
            studentId: student.id,
            classId: user.school_id,
            date: selectedDate,
            period,
            status
          });
        });
      });

      await axios.post('/api/attendance/bulk', { attendanceData });
      alert('Attendance saved successfully!');
    } catch (error) {
      console.error('Error saving:', error);
      alert('Error saving attendance');
    }
  };

  const getStatus = (studentId, period) => {
    return attendance[`${studentId}-${period}`] || 'absent';
  };

  const calculateStats = (studentId) => {
    let present = 0;
    let absent = 0;
    periods.forEach(period => {
      const status = getStatus(studentId, period);
      if (status === 'present') present++;
      else absent++;
    });
    return { present, absent };
  };

  return (
    <div className="p-4">
      <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Daily Attendance</h2>
          <p className="text-gray-500 text-sm">Mark attendance by period for each student</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 bg-white px-3 py-2 rounded border shadow-sm">
            <Calendar size={18} className="text-gray-500" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-transparent focus:outline-none"
            />
          </div>

          <button
            onClick={markAllPresent}
            className="px-4 py-2 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 font-medium transition-colors"
          >
            Mark All Present
          </button>

          <button
            onClick={saveAttendance}
            disabled={loading}
            className="flex items-center gap-2 bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700 shadow-sm transition-colors disabled:opacity-50"
          >
            <Save size={20} />
            {loading ? 'Loading...' : 'Save Attendance'}
          </button>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden border">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-bold text-gray-500 uppercase tracking-wider sticky left-0 bg-gray-50 z-10 w-48 border-r">Student Info</th>
                {periods.map(period => (
                  <th key={period} className="px-2 py-3 text-center text-xs font-bold text-gray-500 uppercase border-r w-12">
                    {period}
                  </th>
                ))}
                <th className="px-4 py-3 text-center text-xs font-bold text-green-600 uppercase w-20 bg-green-50 border-r border-green-100">
                  Present
                </th>
                <th className="px-4 py-3 text-center text-xs font-bold text-red-600 uppercase w-20 bg-red-50">
                  Absent
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {students.length === 0 ? (
                <tr>
                  <td colSpan={periods.length + 3} className="px-6 py-10 text-center text-gray-500">
                    <div className="flex flex-col items-center gap-2">
                      <Calculator size={32} className="text-gray-300" />
                      <p>No students found in this school.</p>
                      <p className="text-xs">Go to "Students" page to add them first.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                students.map((student, index) => {
                  const stats = calculateStats(student.id);
                  return (
                    <tr key={student.id} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50 hover:bg-gray-100'}>
                      <td className="px-4 py-3 whitespace-nowrap border-r sticky left-0 z-10 bg-inherit">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xs mr-3">
                            {student.name.charAt(0)}
                          </div>
                          <div>
                            <div className="text-sm font-medium text-gray-900">{student.name}</div>
                            <div className="text-xs text-gray-500">#{student.roll_number}</div>
                          </div>
                        </div>
                      </td>
                      {periods.map(period => {
                        const status = getStatus(student.id, period);
                        return (
                          <td key={period} className="p-0 border-r text-center">
                            <button
                              onClick={() => toggleAttendance(student.id, period)}
                              className={`w-full h-full py-4 focus:outline-none transition-colors ${status === 'present'
                                ? 'bg-green-100 hover:bg-green-200 text-green-700'
                                : 'bg-red-50 hover:bg-red-100 text-red-300 hover:text-red-500'
                                }`}
                            >
                              {status === 'present' ? '✓' : '•'}
                            </button>
                          </td>
                        );
                      })}
                      <td className="px-4 py-3 whitespace-nowrap text-center text-sm font-bold text-green-600 bg-green-50 border-r border-green-100">
                        {stats.present}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-center text-sm font-bold text-red-600 bg-red-50">
                        {stats.absent}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Legend & Summary */}
      <div className="mt-4 flex flex-wrap gap-4 text-sm text-gray-600 bg-white p-3 rounded shadow-sm border">
        <span className="font-semibold">Legend:</span>
        <div className="flex items-center gap-1"><span className="w-3 h-3 bg-green-100 border border-green-300 inline-block"></span> Present</div>
        <div className="flex items-center gap-1"><span className="w-3 h-3 bg-red-50 border border-red-200 inline-block"></span> Absent</div>
        <span className="ml-auto text-xs italic">Totals calculate automatically based on marked periods.</span>
      </div>
    </div>
  );
};

export default Attendance;
