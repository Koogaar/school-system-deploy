import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { Plus, Edit2, Trash2, AlertCircle } from 'lucide-react';

const Discipline = () => {
    const { user } = useAuth();
    const [records, setRecords] = useState([]);
    const [students, setStudents] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [editingRecord, setEditingRecord] = useState(null);
    const [filterStudent, setFilterStudent] = useState('');
    const [filterSeverity, setFilterSeverity] = useState('');

    const [formData, setFormData] = useState({
        student_id: '',
        mistake_type: '',
        severity: 'low',
        description: '',
        action_taken: '',
        incident_date: new Date().toISOString().split('T')[0]
    });

    const mistakeTypes = [
        { value: 'late', label: 'Late Arrival' },
        { value: 'fighting', label: 'Fighting' },
        { value: 'homework_missing', label: 'Homework Missing' },
        { value: 'disruption', label: 'Class Disruption' },
        { value: 'disrespect', label: 'Disrespect' },
        { value: 'cheating', label: 'Cheating' },
        { value: 'uniform', label: 'Uniform Violation' },
        { value: 'other', label: 'Other' }
    ];

    const actions = [
        { value: 'verbal_warning', label: 'Verbal Warning' },
        { value: 'written_warning', label: 'Written Warning' },
        { value: 'call_parent', label: 'Call Parent' },
        { value: 'detention', label: 'Detention' },
        { value: 'suspension', label: 'Suspension' },
        { value: 'expulsion', label: 'Expulsion' }
    ];

    useEffect(() => {
        fetchRecords();
        fetchStudents();
    }, [user]);

    const fetchRecords = async () => {
        try {
            const res = await axios.get(`/api/discipline/school/${user.school_id}`);
            setRecords(res.data);
        } catch (error) {
            console.error('Error fetching records:', error);
        }
    };

    const fetchStudents = async () => {
        try {
            const res = await axios.get(`/api/students/school/${user.school_id}`);
            setStudents(res.data);
        } catch (error) {
            console.error('Error fetching students:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingRecord) {
                await axios.put(`/api/discipline/${editingRecord.id}`, formData);
            } else {
                await axios.post('/api/discipline', { ...formData, school_id: user.school_id });
            }
            fetchRecords();
            closeModal();
        } catch (error) {
            console.error('Error saving record:', error);
            alert(error.response?.data?.message || 'Failed to save record');
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm('Are you sure you want to delete this record?')) return;
        try {
            await axios.delete(`/api/discipline/${id}`);
            fetchRecords();
        } catch (error) {
            console.error('Error deleting record:', error);
            alert(error.response?.data?.message || 'Failed to delete record');
        }
    };

    const openModal = (record = null) => {
        if (record) {
            setEditingRecord(record);
            setFormData({
                student_id: record.student_id,
                mistake_type: record.mistake_type,
                severity: record.severity,
                description: record.description,
                action_taken: record.action_taken,
                incident_date: record.incident_date
            });
        } else {
            setEditingRecord(null);
            setFormData({
                student_id: '',
                mistake_type: '',
                severity: 'low',
                description: '',
                action_taken: '',
                incident_date: new Date().toISOString().split('T')[0]
            });
        }
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingRecord(null);
    };

    const getSeverityColor = (severity) => {
        switch (severity) {
            case 'low': return 'bg-yellow-100 text-yellow-800';
            case 'medium': return 'bg-orange-100 text-orange-800';
            case 'high': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const filteredRecords = records.filter(record => {
        const matchesStudent = !filterStudent || record.student_id === parseInt(filterStudent);
        const matchesSeverity = !filterSeverity || record.severity === filterSeverity;
        return matchesStudent && matchesSeverity;
    });

    const isAdmin = user.role === 'school_admin';

    return (
        <div className="p-4 sm:p-6">
            <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <h1 className="text-2xl font-bold flex items-center gap-2">
                    <AlertCircle className="text-red-600" />
                    Discipline Records
                </h1>
                <button
                    onClick={() => openModal()}
                    className="flex items-center gap-2 bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
                >
                    <Plus size={20} />
                    Add Record
                </button>
            </div>

            {/* Filters */}
            <div className="bg-white p-4 rounded-lg shadow mb-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium mb-2">Filter by Student</label>
                        <select
                            value={filterStudent}
                            onChange={(e) => setFilterStudent(e.target.value)}
                            className="w-full border rounded px-3 py-2"
                        >
                            <option value="">All Students</option>
                            {students.map(student => (
                                <option key={student.id} value={student.id}>
                                    {student.name} ({student.roll_number})
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-2">Filter by Severity</label>
                        <select
                            value={filterSeverity}
                            onChange={(e) => setFilterSeverity(e.target.value)}
                            className="w-full border rounded px-3 py-2"
                        >
                            <option value="">All Severities</option>
                            <option value="low">Low</option>
                            <option value="medium">Medium</option>
                            <option value="high">High</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Records Table */}
            <div className="bg-white rounded-lg shadow overflow-x-auto">
                <table className="w-full">
                    <thead className="bg-gray-50 border-b">
                        <tr>
                            <th className="px-4 py-3 text-left text-sm font-semibold">Date</th>
                            <th className="px-4 py-3 text-left text-sm font-semibold">Student</th>
                            <th className="px-4 py-3 text-left text-sm font-semibold">Mistake</th>
                            <th className="px-4 py-3 text-left text-sm font-semibold">Severity</th>
                            <th className="px-4 py-3 text-left text-sm font-semibold">Action</th>
                            <th className="px-4 py-3 text-left text-sm font-semibold">Teacher</th>
                            {isAdmin && <th className="px-4 py-3 text-left text-sm font-semibold">Actions</th>}
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {filteredRecords.length === 0 ? (
                            <tr>
                                <td colSpan={isAdmin ? 7 : 6} className="px-4 py-8 text-center text-gray-500">
                                    No discipline records found
                                </td>
                            </tr>
                        ) : (
                            filteredRecords.map(record => (
                                <tr key={record.id} className="hover:bg-gray-50">
                                    <td className="px-4 py-3 text-sm">{new Date(record.incident_date).toLocaleDateString()}</td>
                                    <td className="px-4 py-3 text-sm font-medium">{record.student_name}</td>
                                    <td className="px-4 py-3 text-sm">
                                        <div>{mistakeTypes.find(m => m.value === record.mistake_type)?.label}</div>
                                        <div className="text-xs text-gray-500">{record.description}</div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className={`px-2 py-1 rounded text-xs font-medium ${getSeverityColor(record.severity)}`}>
                                            {record.severity.toUpperCase()}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3 text-sm">
                                        {actions.find(a => a.value === record.action_taken)?.label}
                                    </td>
                                    <td className="px-4 py-3 text-sm">{record.teacher_name}</td>
                                    {isAdmin && (
                                        <td className="px-4 py-3">
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => openModal(record)}
                                                    className="text-blue-600 hover:text-blue-800"
                                                >
                                                    <Edit2 size={16} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(record.id)}
                                                    className="text-red-600 hover:text-red-800"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    )}
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <h2 className="text-xl font-bold mb-4">
                            {editingRecord ? 'Edit Record' : 'Add Discipline Record'}
                        </h2>
                        <form onSubmit={handleSubmit}>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                                <div className="sm:col-span-2">
                                    <label className="block text-sm font-medium mb-2">Student *</label>
                                    <select
                                        value={formData.student_id}
                                        onChange={(e) => setFormData({ ...formData, student_id: e.target.value })}
                                        className="w-full border rounded px-3 py-2"
                                        required
                                    >
                                        <option value="">Select Student</option>
                                        {students.map(student => (
                                            <option key={student.id} value={student.id}>
                                                {student.name} ({student.roll_number})
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium mb-2">Mistake Type *</label>
                                    <select
                                        value={formData.mistake_type}
                                        onChange={(e) => setFormData({ ...formData, mistake_type: e.target.value })}
                                        className="w-full border rounded px-3 py-2"
                                        required
                                    >
                                        <option value="">Select Type</option>
                                        {mistakeTypes.map(type => (
                                            <option key={type.value} value={type.value}>{type.label}</option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium mb-2">Date *</label>
                                    <input
                                        type="date"
                                        value={formData.incident_date}
                                        onChange={(e) => setFormData({ ...formData, incident_date: e.target.value })}
                                        className="w-full border rounded px-3 py-2"
                                        required
                                    />
                                </div>

                                <div className="sm:col-span-2">
                                    <label className="block text-sm font-medium mb-2">Severity *</label>
                                    <div className="flex gap-4">
                                        {['low', 'medium', 'high'].map(severity => (
                                            <label key={severity} className="flex items-center gap-2">
                                                <input
                                                    type="radio"
                                                    name="severity"
                                                    value={severity}
                                                    checked={formData.severity === severity}
                                                    onChange={(e) => setFormData({ ...formData, severity: e.target.value })}
                                                    className="w-4 h-4"
                                                />
                                                <span className="capitalize">{severity}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>

                                <div className="sm:col-span-2">
                                    <label className="block text-sm font-medium mb-2">Description *</label>
                                    <textarea
                                        value={formData.description}
                                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                        className="w-full border rounded px-3 py-2"
                                        rows="3"
                                        required
                                    ></textarea>
                                </div>

                                <div className="sm:col-span-2">
                                    <label className="block text-sm font-medium mb-2">Action Taken *</label>
                                    <select
                                        value={formData.action_taken}
                                        onChange={(e) => setFormData({ ...formData, action_taken: e.target.value })}
                                        className="w-full border rounded px-3 py-2"
                                        required
                                    >
                                        <option value="">Select Action</option>
                                        {actions.map(action => (
                                            <option key={action.value} value={action.value}>{action.label}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>

                            <div className="flex gap-3 justify-end">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="px-4 py-2 border rounded hover:bg-gray-50"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
                                >
                                    {editingRecord ? 'Update' : 'Create'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Discipline;
