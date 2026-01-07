import { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Edit, Trash2, DollarSign, Clock, CheckCircle } from 'lucide-react';

const Schools = () => {
    const [schools, setSchools] = useState([]);
    const [showModal, setShowModal] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [currentSchool, setCurrentSchool] = useState(null);
    const [formData, setFormData] = useState({
        schoolName: '',
        address: '',
        contactEmail: '',
        contactPhone: '',
        adminName: '',
        adminEmail: '',
        adminPassword: ''
    });

    // Subscription State
    const [showRentModal, setShowRentModal] = useState(false);
    const [selectedSchoolForRent, setSelectedSchoolForRent] = useState(null);
    const [rentHistory, setRentHistory] = useState([]);
    const [rentFormData, setRentFormData] = useState({
        amount: '100',
        customAmount: '',
        dueDate: '',
        description: 'Monthly System Rent'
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

    // --- Subscription Logic ---
    const openRentModal = async (school) => {
        setSelectedSchoolForRent(school);
        setShowRentModal(true);
        // Set default due date to 30 days from now
        const date = new Date();
        date.setDate(date.getDate() + 30);
        setRentFormData({
            amount: '100',
            customAmount: '',
            dueDate: date.toISOString().split('T')[0],
            description: `Rent for ${new Date().toLocaleString('default', { month: 'long' })} ${new Date().getFullYear()}`
        });
        fetchRentHistory(school.id);
    };

    const fetchRentHistory = async (schoolId) => {
        try {
            const res = await axios.get(`/api/subscriptions/school/${schoolId}`);
            setRentHistory(res.data);
        } catch (error) {
            console.error('Error fetching rent history:', error);
        }
    };

    const handleCreateRent = async (e) => {
        e.preventDefault();
        try {
            await axios.post('/api/subscriptions', {
                schoolId: selectedSchoolForRent.id,
                ...rentFormData
            });
            alert('Rent invoice created successfully');
            fetchRentHistory(selectedSchoolForRent.id); // Refresh list
        } catch (error) {
            alert('Error creating rent: ' + (error.response?.data?.message || error.message));
        }
    };

    const handleMarkPaid = async (paymentId) => {
        if (!confirm('Mark this invoice as PAID?')) return;
        try {
            await axios.put(`/api/subscriptions/${paymentId}`, { status: 'paid' });
            fetchRentHistory(selectedSchoolForRent.id);
        } catch (error) {
            alert('Error updating payment');
        }
    };
    // --------------------------

    const handleEdit = (school) => {
        setCurrentSchool(school);
        setEditMode(true);
        setFormData({
            schoolName: school.name,
            address: school.address || '',
            contactEmail: school.contact_email || '',
            contactPhone: school.contact_phone || '',
            adminName: '',
            adminEmail: '',
            adminPassword: ''
        });
        setShowModal(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this school? This will also delete all associated users!')) {
            try {
                await axios.delete(`/api/schools/${id}`);
                alert('School deleted successfully!');
                fetchSchools();
            } catch (error) {
                alert('Error deleting school: ' + (error.response?.data?.message || error.message));
            }
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editMode) {
                // Update existing school
                await axios.put(`/api/schools/${currentSchool.id}`, {
                    name: formData.schoolName,
                    address: formData.address,
                    contact_email: formData.contactEmail,
                    contact_phone: formData.contactPhone
                });
                alert('School updated successfully!');
            } else {
                // Create new school
                const schoolRes = await axios.post('/api/schools', {
                    name: formData.schoolName,
                    address: formData.address,
                    contact_email: formData.contactEmail,
                    contact_phone: formData.contactPhone
                });

                // Create school admin if provided
                if (formData.adminEmail && formData.adminPassword) {
                    await axios.post('/api/auth/register', {
                        name: formData.adminName,
                        email: formData.adminEmail,
                        password: formData.adminPassword,
                        role: 'school_admin',
                        school_id: schoolRes.data.schoolId
                    });
                }
                alert('School and admin created successfully!');
            }

            setShowModal(false);
            setEditMode(false);
            setCurrentSchool(null);
            setFormData({
                schoolName: '', address: '', contactEmail: '', contactPhone: '',
                adminName: '', adminEmail: '', adminPassword: ''
            });
            fetchSchools();
        } catch (error) {
            alert('Error: ' + (error.response?.data?.message || error.message));
        }
    };

    const openCreateModal = () => {
        setEditMode(false);
        setCurrentSchool(null);
        setFormData({
            schoolName: '', address: '', contactEmail: '', contactPhone: '',
            adminName: '', adminEmail: '', adminPassword: ''
        });
        setShowModal(true);
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-2xl font-bold">Schools Management</h2>
                    <p className="text-gray-500">Manage all schools and collect subscriptions.</p>
                </div>
                <button
                    onClick={openCreateModal}
                    className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 shadow-sm"
                >
                    <Plus size={20} />
                    Add New School
                </button>
            </div>

            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">School Name</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Contact</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Subscription</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                        {schools.map((school) => (
                            <tr key={school.id} className="hover:bg-gray-50 transition-colors">
                                <td className="px-6 py-4 font-medium">
                                    <div className="text-gray-900 font-semibold">{school.name}</div>
                                    <div className="text-gray-500 text-xs">{school.address}</div>
                                </td>
                                <td className="px-6 py-4 text-sm text-gray-500">
                                    <div>{school.contact_email}</div>
                                    <div>{school.contact_phone}</div>
                                </td>
                                <td className="px-6 py-4">
                                    <button
                                        onClick={() => openRentModal(school)}
                                        className="inline-flex items-center gap-1 bg-green-50 text-green-700 border border-green-200 px-3 py-1 rounded-full text-xs font-medium hover:bg-green-100 transition-colors"
                                    >
                                        <DollarSign size={14} />
                                        Manage Rent
                                    </button>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => handleEdit(school)}
                                            className="text-blue-600 hover:text-blue-800 p-1 rounded hover:bg-blue-50"
                                            title="Edit School"
                                        >
                                            <Edit size={18} />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(school.id)}
                                            className="text-red-600 hover:text-red-800 p-1 rounded hover:bg-red-50"
                                            title="Delete School"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* School Edit/Create Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
                        <h3 className="text-2xl font-bold mb-6">
                            {editMode ? 'Edit School' : 'Add New School & Admin'}
                        </h3>
                        <form onSubmit={handleSubmit}>
                            <div className="mb-6">
                                <h4 className="font-semibold text-lg mb-3 text-blue-600">School Information</h4>
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="col-span-2">
                                        <label className="block text-sm font-medium mb-1">School Name *</label>
                                        <input type="text" required className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500"
                                            value={formData.schoolName} onChange={(e) => setFormData({ ...formData, schoolName: e.target.value })} />
                                    </div>
                                    <div className="col-span-2">
                                        <label className="block text-sm font-medium mb-1">Address</label>
                                        <input type="text" className="w-full p-2 border rounded"
                                            value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-1">Contact Email</label>
                                        <input type="email" className="w-full p-2 border rounded"
                                            value={formData.contactEmail} onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })} />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-1">Phone</label>
                                        <input type="tel" className="w-full p-2 border rounded"
                                            value={formData.contactPhone} onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })} />
                                    </div>
                                </div>
                            </div>

                            {!editMode && (
                                <div className="mb-6">
                                    <div className="p-4 bg-gray-50 rounded border border-gray-200">
                                        <h4 className="font-semibold text-lg mb-3 text-green-600">School Admin Account (Optional)</h4>
                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="col-span-2">
                                                <label className="block text-sm font-medium mb-1">Admin Name</label>
                                                <input type="text" className="w-full p-2 border rounded bg-white"
                                                    value={formData.adminName} onChange={(e) => setFormData({ ...formData, adminName: e.target.value })} />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium mb-1">Admin Email</label>
                                                <input type="email" className="w-full p-2 border rounded bg-white"
                                                    value={formData.adminEmail} onChange={(e) => setFormData({ ...formData, adminEmail: e.target.value })} />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium mb-1">Password</label>
                                                <input type="password" className="w-full p-2 border rounded bg-white"
                                                    value={formData.adminPassword} onChange={(e) => setFormData({ ...formData, adminPassword: e.target.value })} />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div className="flex justify-end gap-3 pt-4 border-t">
                                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 border rounded hover:bg-gray-100">
                                    Cancel
                                </button>
                                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 font-medium">
                                    {editMode ? 'Update School' : 'Create School'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Rent Management Modal */}
            {showRentModal && selectedSchoolForRent && (
                <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
                        <div className="p-6 bg-gradient-to-r from-green-600 to-green-700 text-white">
                            <h3 className="text-2xl font-bold flex items-center gap-2">
                                <DollarSign size={28} />
                                Rent Management
                            </h3>
                            <p className="opacity-90 mt-1">For {selectedSchoolForRent.name}</p>
                        </div>

                        <div className="flex-1 overflow-y-auto p-6 md:flex gap-8">
                            {/* Left: Create Invoice */}
                            <div className="md:w-1/3 border-r pr-6">
                                <h4 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                                    <Plus className="text-green-600" size={18} />
                                    Create New Invoice
                                </h4>
                                <form onSubmit={handleCreateRent} className="space-y-4">
                                    <div>
                                        <label className="block text-sm font-medium mb-1">Amount ($)</label>
                                        <select
                                            className="w-full border p-2 rounded bg-gray-50 focus:bg-white transition-colors"
                                            value={rentFormData.amount}
                                            onChange={(e) => setRentFormData({ ...rentFormData, amount: e.target.value })}
                                        >
                                            <option value="100">$100 (Standard Rent)</option>
                                            <option value="200">$200 (Premium)</option>
                                            <option value="custom">Custom Amount</option>
                                        </select>
                                    </div>
                                    {rentFormData.amount === 'custom' && (
                                        <div>
                                            <label className="block text-sm font-medium mb-1">Enter Custom Amount</label>
                                            <input
                                                type="number"
                                                className="w-full border p-2 rounded"
                                                value={rentFormData.customAmount}
                                                onChange={(e) => setRentFormData({ ...rentFormData, customAmount: e.target.value })}
                                                placeholder="0.00"
                                            />
                                        </div>
                                    )}
                                    <div>
                                        <label className="block text-sm font-medium mb-1">Due Date</label>
                                        <input
                                            type="date"
                                            className="w-full border p-2 rounded"
                                            value={rentFormData.dueDate}
                                            onChange={(e) => setRentFormData({ ...rentFormData, dueDate: e.target.value })}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-1">Description</label>
                                        <textarea
                                            className="w-full border p-2 rounded"
                                            rows="2"
                                            value={rentFormData.description}
                                            onChange={(e) => setRentFormData({ ...rentFormData, description: e.target.value })}
                                        ></textarea>
                                    </div>
                                    <button
                                        type="submit"
                                        className="w-full py-2 bg-green-600 text-white rounded font-medium hover:bg-green-700 flex justify-center items-center gap-2"
                                    >
                                        Create Invoice
                                    </button>
                                </form>
                            </div>

                            {/* Right: History */}
                            <div className="md:w-2/3 mt-6 md:mt-0 pl-2">
                                <h4 className="font-bold text-gray-800 mb-4 flex items-center gap-2">
                                    <Clock className="text-blue-600" size={18} />
                                    Payment History
                                </h4>
                                <div className="bg-gray-50 rounded-lg overflow-hidden border">
                                    <table className="min-w-full text-left">
                                        <thead className="bg-gray-100 border-b">
                                            <tr>
                                                <th className="px-4 py-3 text-xs font-semibold text-gray-600 uppercase">Date Due</th>
                                                <th className="px-4 py-3 text-xs font-semibold text-gray-600 uppercase">Description</th>
                                                <th className="px-4 py-3 text-xs font-semibold text-gray-600 uppercase">Amount</th>
                                                <th className="px-4 py-3 text-xs font-semibold text-gray-600 uppercase">Status</th>
                                                <th className="px-4 py-3 text-xs font-semibold text-gray-600 uppercase">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y">
                                            {rentHistory.length === 0 ? (
                                                <tr>
                                                    <td colSpan="5" className="p-8 text-center text-gray-400">
                                                        No invoices found
                                                    </td>
                                                </tr>
                                            ) : rentHistory.map(invoice => (
                                                <tr key={invoice.id} className="bg-white hover:bg-gray-50">
                                                    <td className="px-4 py-3 text-sm">{invoice.due_date}</td>
                                                    <td className="px-4 py-3 text-sm">{invoice.description}</td>
                                                    <td className="px-4 py-3 font-mono font-medium">${invoice.amount}</td>
                                                    <td className="px-4 py-3">
                                                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${invoice.status === 'paid' ? 'bg-green-100 text-green-700' :
                                                            invoice.status === 'overdue' ? 'bg-red-100 text-red-700' :
                                                                'bg-yellow-100 text-yellow-800'
                                                            }`}>
                                                            {invoice.status.toUpperCase()}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        {invoice.status !== 'paid' && (
                                                            <button
                                                                onClick={() => handleMarkPaid(invoice.id)}
                                                                className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded hover:bg-blue-200 font-medium"
                                                            >
                                                                Mark Paid
                                                            </button>
                                                        )}
                                                        {invoice.status === 'paid' && (
                                                            <span className="text-green-600 text-xs flex items-center gap-1">
                                                                <CheckCircle size={12} /> Paid
                                                            </span>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>

                        <div className="p-4 bg-gray-50 border-t flex justify-end">
                            <button
                                onClick={() => setShowRentModal(false)}
                                className="px-6 py-2 bg-gray-200 text-gray-800 rounded hover:bg-gray-300 font-medium"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Schools;
