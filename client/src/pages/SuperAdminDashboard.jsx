import { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Building, Users, Trash2, Edit } from 'lucide-react';

const SuperAdminDashboard = () => {
    const [schools, setSchools] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [formData, setFormData] = useState({
        schoolName: '',
        address: '',
        contactEmail: '',
        contactPhone: '',
        adminName: '',
        adminEmail: '',
        adminPassword: ''
    });

    useEffect(() => {
        fetchSchools();
    }, []);

    const fetchSchools = async () => {
        try {
            const res = await axios.get('/api/schools');
            setSchools(res.data);
        } catch (error) {
            console.error('Error fetching schools:', error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            // Create school first
            const schoolRes = await axios.post('/api/schools', {
                name: formData.schoolName,
                address: formData.address,
                contact_email: formData.contactEmail,
                contact_phone: formData.contactPhone
            });

            // Then create school admin
            await axios.post('/api/auth/register', {
                name: formData.adminName,
                email: formData.adminEmail,
                password: formData.adminPassword,
                role: 'school_admin',
                school_id: schoolRes.data.schoolId
            });

            alert('School and admin created successfully!');
            setShowModal(false);
            setFormData({
                schoolName: '',
                address: '',
                contactEmail: '',
                contactPhone: '',
                adminName: '',
                adminEmail: '',
                adminPassword: ''
            });
            fetchSchools();
        } catch (error) {
            console.error('Error creating school:', error);
            alert('Error creating school: ' + (error.response?.data?.message || error.message));
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Schools Management</h2>
                <button
                    onClick={() => setShowModal(true)}
                    className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
                >
                    <Plus size={20} />
                    Add New School
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white p-6 rounded-lg shadow">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="text-gray-500 text-sm font-medium">Total Schools</h3>
                            <p className="text-3xl font-bold text-blue-600 mt-2">{schools.length}</p>
                        </div>
                        <Building className="text-blue-600" size={40} />
                    </div>
                </div>
                <div className="bg-white p-6 rounded-lg shadow">
                    <div className="flex items-center justify-between">
                        <div>
                            <h3 className="text-gray-500 text-sm font-medium">System Status</h3>
                            <p className="text-3xl font-bold text-green-600 mt-2">Active</p>
                        </div>
                        <Users className="text-green-600" size={40} />
                    </div>
                </div>
            </div>

            {/* Schools List */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                School Name
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Address
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Contact Email
                            </th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                Contact Phone
                            </th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {schools.map((school) => (
                            <tr key={school.id}>
                                <td className="px-6 py-4 whitespace-nowrap font-medium">{school.name}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{school.address}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{school.contact_email}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{school.contact_phone}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Add School Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <h3 className="text-2xl font-bold mb-6">Add New School & Admin</h3>
                        <form onSubmit={handleSubmit}>
                            <div className="mb-6">
                                <h4 className="font-semibold text-lg mb-3 text-blue-600">School Information</h4>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">School Name *</label>
                                        <input
                                            type="text"
                                            required
                                            className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            value={formData.schoolName}
                                            onChange={(e) => setFormData({ ...formData, schoolName: e.target.value })}
                                        />
                                    </div>
                                    <div className="col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                                        <input
                                            type="text"
                                            className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            value={formData.address}
                                            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Contact Email</label>
                                        <input
                                            type="email"
                                            className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            value={formData.contactEmail}
                                            onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Contact Phone</label>
                                        <input
                                            type="tel"
                                            className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            value={formData.contactPhone}
                                            onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="mb-6">
                                <h4 className="font-semibold text-lg mb-3 text-green-600">School Admin Account</h4>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="col-span-2">
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Admin Name *</label>
                                        <input
                                            type="text"
                                            required
                                            className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            value={formData.adminName}
                                            onChange={(e) => setFormData({ ...formData, adminName: e.target.value })}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Admin Email *</label>
                                        <input
                                            type="email"
                                            required
                                            className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            value={formData.adminEmail}
                                            onChange={(e) => setFormData({ ...formData, adminEmail: e.target.value })}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 mb-1">Admin Password *</label>
                                        <input
                                            type="password"
                                            required
                                            className="w-full p-2 border rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                                            value={formData.adminPassword}
                                            onChange={(e) => setFormData({ ...formData, adminPassword: e.target.value })}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="flex justify-end gap-3">
                                <button
                                    type="button"
                                    onClick={() => setShowModal(false)}
                                    className="px-4 py-2 border rounded hover:bg-gray-100"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                                >
                                    Create School & Admin
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SuperAdminDashboard;
