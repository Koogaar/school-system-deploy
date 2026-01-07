import { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Edit, Trash2, Users as UsersIcon, Key } from 'lucide-react';

const Users = () => {
    const [users, setUsers] = useState([]);
    const [schools, setSchools] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [currentUser, setCurrentUser] = useState(null);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        role: 'school_admin',
        schoolId: ''
    });

    useEffect(() => {
        fetchUsers();
        fetchSchools();
    }, []);

    const fetchUsers = async () => {
        try {
            const res = await axios.get('/api/users');
            setUsers(res.data);
        } catch (error) {
            console.error('Error fetching users:', error);
        }
    };

    const fetchSchools = async () => {
        try {
            const res = await axios.get('/api/schools');
            setSchools(res.data);
        } catch (error) {
            console.error('Error fetching schools:', error);
        }
    };

    const handleEdit = (user) => {
        setCurrentUser(user);
        setEditMode(true);
        setFormData({
            name: user.name,
            email: user.email,
            password: '',
            role: user.role,
            schoolId: user.school_id || ''
        });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this user?')) {
            try {
                await axios.delete(`/api/users/${id}`);
                alert('User deleted successfully!');
                fetchUsers();
            } catch (error) {
                alert('Error: ' + (error.response?.data?.message || error.message));
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editMode) {
                await axios.put(`/api/users/${currentUser.id}`, {
                    name: formData.name,
                    email: formData.email,
                    password: formData.password || undefined,
                    role: formData.role,
                    school_id: formData.schoolId || null
                });
                alert('User updated successfully!');
            } else {
                await axios.post('/api/auth/register', {
                    name: formData.name,
                    email: formData.email,
                    password: formData.password,
                    role: formData.role,
                    school_id: formData.schoolId || null
                });
                alert('User created successfully!');
            }

            setShowModal(false);
            setEditMode(false);
            setCurrentUser(null);
            setFormData({ name: '', email: '', password: '', role: 'school_admin', schoolId: '' });
            fetchUsers();
        } catch (error) {
            alert('Error: ' + (error.response?.data?.message || error.message));
        }
    };

    const openCreateModal = () => {
        setEditMode(false);
        setCurrentUser(null);
        setFormData({ name: '', email: '', password: '', role: 'school_admin', schoolId: '' });
        setShowModal(true);
    };

    const getSchoolName = (schoolId) => {
        const school = schools.find(s => s.id === schoolId);
        return school ? school.name : 'N/A';
    };

    const getRoleBadge = (role) => {
        const colors = {
            super_admin: 'bg-purple-100 text-purple-800',
            school_admin: 'bg-blue-100 text-blue-800',
            teacher: 'bg-green-100 text-green-800',
            student: 'bg-yellow-100 text-yellow-800',
            parent: 'bg-orange-100 text-orange-800'
        };
        return (
            <span className={`px-2 py-1 text-xs rounded-full ${colors[role] || 'bg-gray-100 text-gray-800'}`}>
                {role.replace('_', ' ')}
            </span>
        );
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">User Management</h2>
                <button
                    onClick={openCreateModal}
                    className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                >
                    <Plus size={20} />
                    Add New User
                </button>
            </div>

            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Name</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Role</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">School</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {users.map((user) => (
                            <tr key={user.id}>
                                <td className="px-6 py-4 font-medium">{user.name}</td>
                                <td className="px-6 py-4 text-sm text-gray-500">{user.email}</td>
                                <td className="px-6 py-4">{getRoleBadge(user.role)}</td>
                                <td className="px-6 py-4 text-sm text-gray-500">{getSchoolName(user.school_id)}</td>
                                <td className="px-6 py-4">
                                    <div className="flex gap-2">
                                        <button onClick={() => handleEdit(user)} className="text-blue-600 hover:text-blue-800" title="Edit User">
                                            <Edit size={18} />
                                        </button>
                                        <button onClick={() => handleDelete(user.id)} className="text-red-600 hover:text-red-800" title="Delete User">
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-8 max-w-md w-full">
                        <h3 className="text-2xl font-bold mb-6">{editMode ? 'Edit User' : 'Add New User'}</h3>
                        <form onSubmit={handleSubmit}>
                            <div className="mb-4">
                                <label className="block text-sm font-medium mb-1">Name *</label>
                                <input type="text" required className="w-full p-2 border rounded"
                                    value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
                            </div>
                            <div className="mb-4">
                                <label className="block text-sm font-medium mb-1">Email *</label>
                                <input type="email" required className="w-full p-2 border rounded"
                                    value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
                            </div>
                            <div className="mb-4">
                                <label className="block text-sm font-medium mb-1">
                                    Password {editMode && '(leave blank to keep current)'}
                                </label>
                                <input type="password" required={!editMode} className="w-full p-2 border rounded"
                                    value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} />
                            </div>
                            <div className="mb-4">
                                <label className="block text-sm font-medium mb-1">Role *</label>
                                <select className="w-full p-2 border rounded" value={formData.role}
                                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}>
                                    <option value="school_admin">School Admin</option>
                                    <option value="teacher">Teacher</option>
                                    <option value="student">Student</option>
                                    <option value="parent">Parent</option>
                                    <option value="super_admin">Super Admin</option>
                                </select>
                            </div>
                            <div className="mb-6">
                                <label className="block text-sm font-medium mb-1">School</label>
                                <select className="w-full p-2 border rounded" value={formData.schoolId}
                                    onChange={(e) => setFormData({ ...formData, schoolId: e.target.value })}>
                                    <option value="">No School</option>
                                    {schools.map(school => (
                                        <option key={school.id} value={school.id}>{school.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="flex justify-end gap-3">
                                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border rounded hover:bg-gray-100">
                                    Cancel
                                </button>
                                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">
                                    {editMode ? 'Update User' : 'Create User'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Users;
