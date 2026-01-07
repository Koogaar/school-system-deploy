import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { Save, Calendar } from 'lucide-react';

const Timetable = () => {
    const { user } = useAuth();
    const [selectedDay, setSelectedDay] = useState('Sabtida');
    const [scheduleData, setScheduleData] = useState({});
    const [loading, setLoading] = useState(false);

    // Classes as columns
    const classes = [
        '1AAD', '2AAD', '3AAD', '4AAD', '5AAD', '6AAD', '7AAD', '8AAD',
        'F:1', 'F:2', 'F:3', 'F:4'
    ];

    // Periods as rows
    const periods = [1, 2, 3, 4, 5, 6];

    const somaliDays = ['Sabtida', 'Axad', 'Isniin', 'Talaado', 'Arbaco'];

    useEffect(() => {
        if (user?.school_id) {
            fetchSchedules();
        }
    }, [user, selectedDay]);

    const fetchSchedules = async () => {
        setLoading(true);
        try {
            const res = await axios.get(`/api/schedules?schoolId=${user.school_id}&day=${selectedDay}`);
            const data = {};
            res.data.forEach(item => {
                data[`${item.class_name}-${item.period}`] = item.subject;
            });
            setScheduleData(data);
        } catch (error) {
            console.error('Error fetching schedules:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (className, period, value) => {
        setScheduleData(prev => ({
            ...prev,
            [`${className}-${period}`]: value
        }));
    };

    const saveSchedules = async () => {
        try {
            const dataToSave = [];
            Object.keys(scheduleData).forEach(key => {
                const [className, period] = key.split('-');
                dataToSave.push({
                    className,
                    period: parseInt(period),
                    subject: scheduleData[key]
                });
            });

            await axios.post('/api/schedules', {
                schoolId: user.school_id,
                day: selectedDay,
                schedulesData: dataToSave
            });
            alert('Timetable saved successfully!');
        } catch (error) {
            console.error('Error saving:', error);
            alert('Error saving timetable');
        }
    };

    return (
        <div className="p-4">
            <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                <h2 className="text-2xl font-bold text-gray-800">School Timetable</h2>

                <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2 bg-white px-3 py-2 rounded shadow">
                        <Calendar size={20} className="text-blue-600" />
                        <select
                            value={selectedDay}
                            onChange={(e) => setSelectedDay(e.target.value)}
                            className="bg-transparent text-gray-700 font-medium focus:outline-none"
                        >
                            {somaliDays.map(day => (
                                <option key={day} value={day}>{day}</option>
                            ))}
                        </select>
                    </div>

                    <button
                        onClick={saveSchedules}
                        className="flex items-center gap-2 bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 shadow transition-colors"
                    >
                        <Save size={20} />
                        Save Changes
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-lg shadow overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200 border-collapse">
                    <thead>
                        <tr className="bg-gray-100">
                            <th className="p-3 border text-center font-bold text-gray-700 w-20 sticky left-0 bg-gray-100 z-10">Period</th>
                            {classes.map(cls => (
                                <th key={cls} className="p-3 border text-center font-bold text-gray-700 min-w-[100px]">
                                    {cls}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {periods.map(period => (
                            <tr key={period} className="hover:bg-gray-50">
                                <td className="p-3 border text-center font-bold bg-gray-50 sticky left-0 z-10">
                                    {period}
                                </td>
                                {classes.map(cls => (
                                    <td key={`${cls}-${period}`} className="p-0 border relative">
                                        <input
                                            type="text"
                                            value={scheduleData[`${cls}-${period}`] || ''}
                                            onChange={(e) => handleInputChange(cls, period, e.target.value)}
                                            className="w-full h-full p-3 text-center focus:outline-none focus:bg-blue-50 focus:ring-2 focus:ring-inset focus:ring-blue-500 transition-colors"
                                            placeholder="-"
                                        />
                                    </td>
                                ))}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <p className="mt-4 text-sm text-gray-500 text-center">
                Tip: Select a day from the dropdown, fill in the subjects, and click Save.
            </p>
        </div>
    );
};

export default Timetable;
