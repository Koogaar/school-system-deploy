import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { Plus, Edit, Trash2, X } from 'lucide-react';

const Teachers = () => {
    const { user } = useAuth();
    const [teachers, setTeachers] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({ name: '', email: '', password: '', subject: '', phone: '' });
    const [editMode, setEditMode] = useState(false);
    const [currentId, setCurrentId] = useState(null);

    useEffect(() => {
        if (user?.school_id) fetchTeachers();
    }, [user]);

    const fetchTeachers = async () => {
        try {
            const res = await axios.get(`/api/teachers/school/${user.school_id}`);
            setTeachers(res.data);
        } catch (error) {
            console.error('Error:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editMode) {
                await axios.put(`/api/teachers/${currentId}`, formData);
                alert('Teacher updated!');
            } else {
                await axios.post('/api/teachers', { ...formData, schoolId: user.school_id });
                alert('Teacher added!');
            }
            setShowModal(false);
            setFormData({ name: '', email: '', password: '', subject: '', phone: '' });
            fetchTeachers();
        } catch (error) {
            alert('Error: ' + (error.response?.data?.message || error.message));
        }
    };

    const handleEdit = (teacher) => {
        setEditMode(true);
        setCurrentId(teacher.id);
        setFormData({ name: teacher.name, email: teacher.email, subject: teacher.subject, phone: teacher.phone, password: '' });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Delete this teacher?')) {
            try {
                await axios.delete(`/api/teachers/${id}`);
                alert('Teacher deleted!');
                fetchTeachers();
            } catch (error) {
                alert('Error deleting teacher');
            }
        }
    };

    const openAddModal = () => {
        setEditMode(false);
        setFormData({ name: '', email: '', password: '', subject: '', phone: '' });
        setShowModal(true);
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Teachers Management</h2>
                <button onClick={openAddModal} className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
                    <Plus size={20} /> Add Teacher
                </button>
            </div>

            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Subject</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Phone</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {teachers.length === 0 ? (
                            <tr><td colSpan="5" className="px-6 py-8 text-center text-gray-500">No teachers yet. Click "Add Teacher"</td></tr>
                        ) : (
                            teachers.map((t) => (
                                <tr key={t.id}>
                                    <td className="px-6 py-4">{t.name}</td>
                                    <td className="px-6 py-4">{t.email}</td>
                                    <td className="px-6 py-4">{t.subject}</td>
                                    <td className="px-6 py-4">{t.phone}</td>
                                    <td className="px-6 py-4">
                                        <button onClick={() => handleEdit(t)} className="text-blue-600 hover:text-blue-800 mr-3"><Edit size={18} /></button>
                                        <button onClick={() => handleDelete(t.id)} className="text-red-600 hover:text-red-800"><Trash2 size={18} /></button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-8 max-w-md w-full">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold">{editMode ? 'Edit Teacher' : 'Add Teacher'}</h3>
                            <button onClick={() => setShowModal(false)}><X size={24} /></button>
                        </div>
                        <form onSubmit={handleSubmit}>
                            <input type="text" required placeholder="Name" className="w-full p-2 border rounded mb-3" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
                            <input type="email" required placeholder="Email" className="w-full p-2 border rounded mb-3" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
                            {!editMode && <input type="password" required placeholder="Password" className="w-full p-2 border rounded mb-3" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} />}
                            <input type="text" placeholder="Subject" className="w-full p-2 border rounded mb-3" value={formData.subject} onChange={(e) => setFormData({ ...formData, subject: e.target.value })} />
                            <input type="tel" placeholder="Phone" className="w-full p-2 border rounded mb-4" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} />
                            <div className="flex justify-end gap-3">
                                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border rounded">Cancel</button>
                                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">{editMode ? 'Update' : 'Add'}</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Teachers;
