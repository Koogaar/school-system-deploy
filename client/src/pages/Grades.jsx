import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const Grades = () => {
    const { user } = useAuth();
    const [classes, setClasses] = useState([]);
    const [selectedClassId, setSelectedClassId] = useState('');
    const [selectedSubject, setSelectedSubject] = useState('');
    const [selectedTerm, setSelectedTerm] = useState('Term 1');
    const [students, setStudents] = useState([]);
    const [grades, setGrades] = useState({}); // Map of studentId -> score

    const terms = ['Term 1', 'Term 2', 'Term 3'];
    // Hardcoded subjects for now, or fetch from DB if we had a subjects table
    const subjects = ['Mathematics', 'Science', 'English', 'Somali', 'Social Studies', 'Islamic Studies', 'Arabic', 'Technology'];

    useEffect(() => {
        if (user?.school_id) {
            fetchClasses();
        }
    }, [user]);

    const fetchClasses = async () => {
        try {
            let url = `/api/classes/school/${user.school_id}`;
            // If teacher, maybe restrict to their classes?
            // "getClassesByTeacher" exists.
            if (user.role === 'teacher') {
                url = `/api/classes/teacher/${user.id}`;
            }
            const res = await axios.get(url);
            setClasses(res.data);
            if (res.data.length > 0) setSelectedClassId(res.data[0].id);
        } catch (error) {
            console.error(error);
        }
    };

    useEffect(() => {
        if (selectedClassId && selectedSubject) {
            fetchClassGrades();
        }
    }, [selectedClassId, selectedSubject, selectedTerm]);

    const fetchClassGrades = async () => {
        try {
            // First fetch students in the class
            const studentsRes = await axios.get(`/api/students/school/${user.school_id}?classId=${selectedClassId}`);
            // Then fetch existing grades for this class/subject/term
            const gradesRes = await axios.get(`/api/grades/class/${selectedClassId}?subject=${selectedSubject}&term=${selectedTerm}`);

            const existingGrades = {};
            gradesRes.data.forEach(g => {
                existingGrades[g.student_id] = g.score;
            });

            setStudents(studentsRes.data);
            setGrades(existingGrades);
        } catch (error) {
            console.error(error);
        }
    };

    const handleGradeChange = (studentId, score) => {
        setGrades(prev => ({
            ...prev,
            [studentId]: score
        }));
    };

    const handleSave = async () => {
        if (!selectedSubject) {
            alert('Please select a subject');
            return;
        }

        const gradesToSave = students.map(student => ({
            student_id: student.id,
            subject: selectedSubject,
            term: selectedTerm,
            score: grades[student.id] || 0 // Default to 0 or null?
        }));

        try {
            await axios.post('/api/grades/bulk', { grades: gradesToSave });
            alert('Grades saved successfully!');
        } catch (error) {
            console.error(error);
            alert('Error saving grades');
        }
    };

    return (
        <div className="p-6">
            <h2 className="text-2xl font-bold mb-6 text-gray-800">Manage Grades</h2>

            {/* Filters */}
            <div className="bg-white p-4 rounded-lg shadow mb-6 grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                    <label className="block text-sm font-medium mb-1">Class</label>
                    <select
                        className="w-full p-2 border rounded"
                        value={selectedClassId}
                        onChange={e => setSelectedClassId(e.target.value)}
                    >
                        {classes.map(cls => (
                            <option key={cls.id} value={cls.id}>{cls.name}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1">Subject</label>
                    <select
                        className="w-full p-2 border rounded"
                        value={selectedSubject}
                        onChange={e => setSelectedSubject(e.target.value)}
                    >
                        <option value="">Select Subject</option>
                        {subjects.map(sub => (
                            <option key={sub} value={sub}>{sub}</option>
                        ))}
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1">Term</label>
                    <select
                        className="w-full p-2 border rounded"
                        value={selectedTerm}
                        onChange={e => setSelectedTerm(e.target.value)}
                    >
                        {terms.map(t => (
                            <option key={t} value={t}>{t}</option>
                        ))}
                    </select>
                </div>
                <div className="flex items-end">
                    <button
                        onClick={fetchClassGrades}
                        className="bg-gray-100 text-gray-700 w-full py-2 rounded hover:bg-gray-200"
                    >
                        Refresh List
                    </button>
                </div>
            </div>

            {/* Grades Table */}
            {selectedClassId && selectedSubject ? (
                <div className="bg-white rounded-lg shadow overflow-hidden">
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b">
                            <tr>
                                <th className="p-4 text-left font-medium text-gray-600">Student Name</th>
                                <th className="p-4 text-left font-medium text-gray-600">Score (%)</th>
                                <th className="p-4 text-left font-medium text-gray-600">Comment</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {students.map(student => (
                                <tr key={student.id} className="hover:bg-gray-50">
                                    <td className="p-4 font-medium">{student.name}</td>
                                    <td className="p-4">
                                        <input
                                            type="number"
                                            min="0" max="100"
                                            className="w-24 p-2 border rounded focus:ring-2 focus:ring-blue-500"
                                            value={grades[student.id] || ''}
                                            onChange={e => handleGradeChange(student.id, e.target.value)}
                                            placeholder="0"
                                        />
                                    </td>
                                    <td className="p-4 text-gray-400 text-sm">
                                        {/* Placeholder for comment field if we add it to DB later */}
                                        -
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    <div className="p-4 bg-gray-50 border-t flex justify-end">
                        <button
                            onClick={handleSave}
                            className="bg-green-600 text-white px-8 py-2 rounded shadow hover:bg-green-700 font-medium"
                        >
                            Save Grades
                        </button>
                    </div>
                </div>
            ) : (
                <div className="text-center py-12 bg-white rounded-lg border-2 border-dashed border-gray-200 text-gray-400">
                    Select a Class and Subject to enter grades
                </div>
            )}
        </div>
    );
};

export default Grades;
