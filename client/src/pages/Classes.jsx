import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { Building, Plus, Edit2, Trash2, X, Save } from 'lucide-react';

const Classes = () => {
    const { user } = useAuth();
    const [classes, setClasses] = useState([]);
    const [teachers, setTeachers] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingClass, setEditingClass] = useState(null);
    const [formData, setFormData] = useState({ name: '', teacherId: '' });

    useEffect(() => {
        if (user?.school_id) {
            fetchClasses();
            fetchTeachers();
        }
    }, [user]);

    const fetchClasses = async () => {
        try {
            const res = await axios.get(`/api/classes/school/${user.school_id}`);
            setClasses(res.data);
        } catch (error) {
            console.error(error);
        }
    };

    const fetchTeachers = async () => {
        try {
            const res = await axios.get(`/api/teachers/school/${user.school_id}`);
            setTeachers(res.data);
        } catch (error) {
            console.error(error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingClass) {
                await axios.put(`/api/classes/${editingClass.id}`, { ...formData, schoolId: user.school_id });
            } else {
                await axios.post('/api/classes', { ...formData, schoolId: user.school_id });
            }
            setIsModalOpen(false);
            setEditingClass(null);
            setFormData({ name: '', teacherId: '' });
            fetchClasses();
        } catch (error) {
            alert('Error saving class');
        }
    };

    const handleEdit = (cls) => {
        setEditingClass(cls);
        setFormData({ name: cls.name, teacherId: cls.teacher_id || '' });
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Delete this class?')) {
            try {
                await axios.delete(`/api/classes/${id}`);
                fetchClasses();
            } catch (error) {
                console.error(error);
            }
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Classes Management</h2>
                <button
                    onClick={() => {
                        setEditingClass(null);
                        setFormData({ name: '', teacherId: '' });
                        setIsModalOpen(true);
                    }}
                    className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                >
                    <Plus size={20} /> Add Class
                </button>
            </div>

            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Class Name</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Class Teacher</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {classes.length === 0 ? (
                            <tr><td colSpan="3" className="px-6 py-8 text-center text-gray-500">No classes found</td></tr>
                        ) : (
                            classes.map(cls => (
                                <tr key={cls.id}>
                                    <td className="px-6 py-4 font-medium">{cls.name}</td>
                                    <td className="px-6 py-4 text-gray-600">{cls.teacher_name || 'Not Assigned'}</td>
                                    <td className="px-6 py-4 text-right">
                                        <button onClick={() => handleEdit(cls)} className="text-blue-600 hover:text-blue-800 mr-3">
                                            <Edit2 size={18} />
                                        </button>
                                        <button onClick={() => handleDelete(cls.id)} className="text-red-600 hover:text-red-800">
                                            <Trash2 size={18} />
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 w-full max-w-md">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-bold">{editingClass ? 'Edit Class' : 'Add Class'}</h3>
                            <button onClick={() => setIsModalOpen(false)}><X size={24} /></button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium mb-1">Class Name</label>
                                    <input
                                        type="text"
                                        required
                                        placeholder="e.g. 1AAD"
                                        className="w-full p-2 border rounded"
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">Class Teacher</label>
                                    <select
                                        className="w-full p-2 border rounded"
                                        value={formData.teacherId}
                                        onChange={(e) => setFormData({ ...formData, teacherId: e.target.value })}
                                    >
                                        <option value="">Select Teacher (Optional)</option>
                                        {teachers.map(t => (
                                            <option key={t.id} value={t.id}>{t.name}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            <div className="flex justify-end gap-3 mt-6">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 border rounded">Cancel</button>
                                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center gap-2">
                                    <Save size={18} /> Save
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Classes;
