import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { DollarSign, Plus, Calendar, CheckCircle, AlertCircle, Clock } from 'lucide-react';

const Fees = () => {
    const { user } = useAuth();

    // --- SHARED STATE ---
    const [schools, setSchools] = useState([]);

    // --- SUPER ADMIN STATE (Subscriptions) ---
    const [subscriptions, setSubscriptions] = useState([]);
    const [showSubModal, setShowSubModal] = useState(false);
    const [subFormData, setSubFormData] = useState({
        schoolId: '',
        amount: '100',
        customAmount: '',
        dueDate: '',
        description: 'Monthly System Rent'
    });

    // --- SCHOOL ADMIN STATE (Student Fees) ---
    const [fees, setFees] = useState([]);
    const [classes, setClasses] = useState([]);
    const [selectedClassId, setSelectedClassId] = useState('');
    const [showAddModal, setShowAddModal] = useState(false);
    const [showPayModal, setShowPayModal] = useState(false);
    const [selectedFee, setSelectedFee] = useState(null);
    const [newFee, setNewFee] = useState({
        classId: '', studentId: '', feeType: 'Tuition',
        month: new Date().toLocaleString('default', { month: 'long' }),
        year: new Date().getFullYear(), description: '', amount: '', dueDate: ''
    });
    const [paymentData, setPaymentData] = useState({ amount: '', date: new Date().toISOString().split('T')[0] });
    const [selectedSchoolId, setSelectedSchoolId] = useState(user?.school_id || '');


    useEffect(() => {
        if (user?.role === 'super_admin') {
            fetchSubscriptions();
            fetchSchools();
        } else if (user?.school_id) {
            setSelectedSchoolId(user.school_id);
        }
    }, [user]);

    useEffect(() => {
        if (selectedSchoolId && user?.role !== 'super_admin') {
            fetchClasses();
            fetchFees();
        }
    }, [selectedSchoolId, selectedClassId]);

    // --- SUPER ADMIN FUNCTIONS ---
    const fetchSubscriptions = async () => {
        try {
            const res = await axios.get('/api/subscriptions');
            setSubscriptions(res.data);
        } catch (error) {
            console.error(error);
        }
    };

    const fetchSchools = async () => {
        try {
            const res = await axios.get('/api/schools');
            setSchools(res.data);
        } catch (error) { console.error(error); }
    };

    const handleCreateSubscription = async (e) => {
        e.preventDefault();
        try {
            await axios.post('/api/subscriptions', subFormData);
            alert('Rent Invoice Created!');
            setShowSubModal(false);
            fetchSubscriptions();
        } catch (error) {
            alert('Error: ' + error.response?.data?.message);
        }
    };

    const handleMarkSubPaid = async (id) => {
        if (!confirm('Mark as PAID?')) return;
        try {
            await axios.put(`/api/subscriptions/${id}`, { status: 'paid' });
            fetchSubscriptions();
        } catch (error) { alert('Error updating status'); }
    };

    // --- SCHOOL ADMIN FUNCTIONS ---
    const fetchClasses = async () => {
        if (!selectedSchoolId) return;
        try {
            const res = await axios.get(`/api/classes/school/${selectedSchoolId}`);
            setClasses(res.data);
        } catch (error) { console.error(error); }
    };

    const fetchFees = async () => {
        if (!selectedSchoolId) return;
        try {
            let url = `/api/fees/school/${selectedSchoolId}`;
            if (selectedClassId) url += `?classId=${selectedClassId}`;
            const res = await axios.get(url);
            setFees(res.data);
        } catch (error) { console.error(error); }
    };

    const handleCreateFee = async (e) => {
        e.preventDefault();
        try {
            const title = `${newFee.feeType} - ${newFee.month} ${newFee.year}`;
            const payload = { ...newFee, title, schoolId: selectedSchoolId };
            if (!payload.classId && !payload.studentId) return alert('Select a class');
            await axios.post('/api/fees', payload);
            setShowAddModal(false);
            fetchFees();
            alert('Fees created!');
        } catch (error) { console.error(error); alert('Error creating fee'); }
    };

    const handleUpdatePayment = async (e) => {
        e.preventDefault();
        if (!selectedFee) return;
        const newPaid = (selectedFee.paid_amount || 0) + parseFloat(paymentData.amount);
        const status = newPaid >= selectedFee.amount ? 'paid' : 'pending';
        try {
            await axios.put(`/api/fees/${selectedFee.id}`, { paidAmount: newPaid, paidDate: paymentData.date, status });
            setShowPayModal(false);
            fetchFees();
        } catch (error) { console.error(error); alert('Error updating payment'); }
    };

    const handleDeleteFee = async (id) => {
        if (!confirm('Delete this fee?')) return;
        try { await axios.delete(`/api/fees/${id}`); fetchFees(); }
        catch (error) { alert('Error deleting fee'); }
    };

    const formatMoney = (a) => `$${parseFloat(a).toFixed(2)}`;

    // ================= VIEW FOR SUPER ADMIN (Rent Management) =================
    if (user?.role === 'super_admin') {
        return (
            <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800">School Subscriptions</h2>
                        <p className="text-gray-500">Manage rent collection from all schools</p>
                    </div>
                    <button
                        onClick={() => {
                            // Default due date = 30 days from now
                            const d = new Date(); d.setDate(d.getDate() + 30);
                            setSubFormData({ ...subFormData, dueDate: d.toISOString().split('T')[0] });
                            setShowSubModal(true);
                        }}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2 shadow-sm"
                    >
                        <Plus size={20} /> New Rent Invoice
                    </button>
                </div>

                {/* Dashboard Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                    <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-sm font-medium text-gray-500">Total Pending</p>
                                <h3 className="text-2xl font-bold text-orange-600">
                                    {formatMoney(subscriptions.filter(s => s.status === 'pending').reduce((acc, curr) => acc + curr.amount, 0))}
                                </h3>
                            </div>
                            <div className="p-2 bg-orange-50 rounded-lg text-orange-600"><Clock size={20} /></div>
                        </div>
                    </div>
                    <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-sm font-medium text-gray-500">Total Collected</p>
                                <h3 className="text-2xl font-bold text-green-600">
                                    {formatMoney(subscriptions.filter(s => s.status === 'paid').reduce((acc, curr) => acc + curr.amount, 0))}
                                </h3>
                            </div>
                            <div className="p-2 bg-green-50 rounded-lg text-green-600"><CheckCircle size={20} /></div>
                        </div>
                    </div>
                    <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-100">
                        <div className="flex justify-between items-start">
                            <div>
                                <p className="text-sm font-medium text-gray-500">Active Schools</p>
                                <h3 className="text-2xl font-bold text-blue-600">{schools.length}</h3>
                            </div>
                            <div className="p-2 bg-blue-50 rounded-lg text-blue-600"><DollarSign size={20} /></div>
                        </div>
                    </div>
                </div>

                <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 border-b">
                            <tr>
                                <th className="p-4 font-semibold text-gray-600">School</th>
                                <th className="p-4 font-semibold text-gray-600">Invoice Description</th>
                                <th className="p-4 font-semibold text-gray-600">Due Date</th>
                                <th className="p-4 font-semibold text-gray-600">Amount</th>
                                <th className="p-4 font-semibold text-gray-600">Status</th>
                                <th className="p-4 font-semibold text-gray-600">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y">
                            {subscriptions.length === 0 ? (
                                <tr><td colSpan="6" className="p-8 text-center text-gray-400">No invoices found.</td></tr>
                            ) : subscriptions.map(sub => (
                                <tr key={sub.id} className="hover:bg-gray-50">
                                    <td className="p-4 font-medium text-gray-800">{sub.school_name}</td>
                                    <td className="p-4 text-gray-600">{sub.description}</td>
                                    <td className="p-4 text-sm text-gray-500 flex items-center gap-2">
                                        <Calendar size={14} /> {sub.due_date}
                                    </td>
                                    <td className="p-4 font-mono font-medium">{formatMoney(sub.amount)}</td>
                                    <td className="p-4">
                                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${sub.status === 'paid' ? 'bg-green-100 text-green-700' :
                                                sub.status === 'overdue' ? 'bg-red-100 text-red-700' :
                                                    'bg-yellow-100 text-yellow-800'
                                            }`}>
                                            {sub.status.toUpperCase()}
                                        </span>
                                    </td>
                                    <td className="p-4">
                                        {sub.status !== 'paid' && (
                                            <button
                                                onClick={() => handleMarkSubPaid(sub.id)}
                                                className="text-xs bg-blue-50 text-blue-600 px-3 py-1 rounded-full hover:bg-blue-100 font-medium"
                                            >
                                                Mark Paid
                                            </button>
                                        )}
                                        {sub.status === 'paid' && <CheckCircle size={18} className="text-green-500" />}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Create Subscription Modal */}
                {showSubModal && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                        <div className="bg-white rounded-xl shadow-2xl max-w-md w-full p-6">
                            <h3 className="text-xl font-bold mb-4">New Rent Invoice</h3>
                            <form onSubmit={handleCreateSubscription} className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium mb-1">Select School</label>
                                    <select
                                        required
                                        className="w-full border p-2 rounded"
                                        value={subFormData.schoolId}
                                        onChange={e => setSubFormData({ ...subFormData, schoolId: e.target.value })}
                                    >
                                        <option value="">-- Choose School --</option>
                                        {schools.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                                    </select>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-sm font-medium mb-1">Amount</label>
                                        <select
                                            className="w-full border p-2 rounded"
                                            value={subFormData.amount}
                                            onChange={e => setSubFormData({ ...subFormData, amount: e.target.value })}
                                        >
                                            <option value="100">$100</option>
                                            <option value="200">$200</option>
                                            <option value="custom">Custom</option>
                                        </select>
                                    </div>
                                    {subFormData.amount === 'custom' && (
                                        <div>
                                            <label className="block text-sm font-medium mb-1">Value</label>
                                            <input type="number" className="w-full border p-2 rounded" placeholder="0.00"
                                                value={subFormData.customAmount} onChange={e => setSubFormData({ ...subFormData, customAmount: e.target.value })} />
                                        </div>
                                    )}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">Due Date</label>
                                    <input type="date" required className="w-full border p-2 rounded"
                                        value={subFormData.dueDate} onChange={e => setSubFormData({ ...subFormData, dueDate: e.target.value })} />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">Description</label>
                                    <input type="text" className="w-full border p-2 rounded"
                                        value={subFormData.description} onChange={e => setSubFormData({ ...subFormData, description: e.target.value })} />
                                </div>
                                <div className="flex justify-end gap-3 mt-6">
                                    <button type="button" onClick={() => setShowSubModal(false)} className="px-4 py-2 text-gray-600 hover:bg-gray-50 rounded">Cancel</button>
                                    <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">Create Invoice</button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
            </div>
        );
    }

    // ================= VIEW FOR SCHOOL ADMIN (Student Fees) =================
    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800">Student Fee Management</h2>
                <button
                    onClick={() => setShowAddModal(true)}
                    className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700 transition"
                >
                    + Add New Fee
                </button>
            </div>

            <div className="bg-white p-4 rounded-lg shadow mb-6 flex gap-4 items-center">
                <label className="font-medium text-gray-700">Filter by Class:</label>
                <select
                    className="border p-2 rounded"
                    value={selectedClassId}
                    onChange={(e) => setSelectedClassId(e.target.value)}
                >
                    <option value="">All Classes</option>
                    {classes.map(c => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                </select>
                <button onClick={fetchFees} className="text-blue-600 hover:underline text-sm ml-auto">Refresh</button>
            </div>

            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="w-full text-left border-collapse">
                    <thead className="bg-gray-50 border-b">
                        <tr>
                            <th className="p-4 font-medium text-gray-600">Student</th>
                            <th className="p-4 font-medium text-gray-600">Class</th>
                            <th className="p-4 font-medium text-gray-600">Title</th>
                            <th className="p-4 font-medium text-gray-600">Amount</th>
                            <th className="p-4 font-medium text-gray-600">Paid</th>
                            <th className="p-4 font-medium text-gray-600">Balance</th>
                            <th className="p-4 font-medium text-gray-600">Status</th>
                            <th className="p-4 font-medium text-gray-600">Due Date</th>
                            <th className="p-4 font-medium text-gray-600">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y">
                        {fees.length === 0 ? (
                            <tr><td colSpan="9" className="p-8 text-center text-gray-400">No fee records found.</td></tr>
                        ) : fees.map(fee => {
                            const balance = fee.amount - (fee.paid_amount || 0);
                            return (
                                <tr key={fee.id} className="hover:bg-gray-50">
                                    <td className="p-4 font-medium">{fee.student_name}</td>
                                    <td className="p-4 text-gray-600">{fee.class_name}</td>
                                    <td className="p-4">
                                        <div className="font-semibold text-gray-700">{fee.title}</div>
                                        <div className="text-xs text-gray-400">{fee.description}</div>
                                    </td>
                                    <td className="p-4 font-mono">{formatMoney(fee.amount)}</td>
                                    <td className="p-4 font-mono text-green-600">{formatMoney(fee.paid_amount || 0)}</td>
                                    <td className="p-4 font-mono text-red-500">{formatMoney(balance)}</td>
                                    <td className="p-4">
                                        <span className={`px-2 py-1 rounded-full text-xs font-bold ${fee.status === 'paid' ? 'bg-green-100 text-green-800' :
                                            balance <= 0 ? 'bg-green-100 text-green-800' :
                                                fee.status === 'overdue' ? 'bg-red-100 text-red-800' :
                                                    'bg-yellow-100 text-yellow-800'
                                            }`}>
                                            {balance <= 0 ? 'PAID' : fee.status.toUpperCase()}
                                        </span>
                                    </td>
                                    <td className="p-4 text-sm text-gray-500">{fee.due_date}</td>
                                    <td className="p-4 flex gap-2">
                                        {balance > 0 && (
                                            <button
                                                onClick={() => openPayModal(fee)}
                                                className="bg-green-500 text-white text-xs px-3 py-1 rounded hover:bg-green-600"
                                            >
                                                Pay
                                            </button>
                                        )}
                                        <button
                                            onClick={() => handleDeleteFee(fee.id)}
                                            className="text-red-400 hover:text-red-600"
                                            title="Delete"
                                        >
                                            <AlertCircle size={20} />
                                        </button>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {/* Create Fee Modal */}
            {showAddModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-md p-6">
                        <h3 className="text-xl font-bold mb-4">Add New Fee</h3>
                        <form onSubmit={handleCreateFee} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">Class (Required)</label>
                                <select
                                    className="w-full border p-2 rounded"
                                    required
                                    value={newFee.classId}
                                    onChange={(e) => setNewFee({ ...newFee, classId: e.target.value })}
                                >
                                    <option value="">Select Class</option>
                                    {classes.map(c => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">Fee Type</label>
                                <select
                                    className="w-full border p-2 rounded"
                                    value={newFee.feeType}
                                    onChange={(e) => setNewFee({ ...newFee, feeType: e.target.value })}
                                >
                                    <option value="Tuition">Tuition Fee</option>
                                    <option value="Transport">Transport Fee</option>
                                    <option value="Exam">Exam Fee</option>
                                    <option value="Registration">Registration Fee</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-1">Month</label>
                                    <select
                                        className="w-full border p-2 rounded"
                                        value={newFee.month}
                                        onChange={(e) => setNewFee({ ...newFee, month: e.target.value })}
                                    >
                                        {['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'].map(m => (
                                            <option key={m} value={m}>{m}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-1">Year</label>
                                    <input
                                        type="number"
                                        className="w-full border p-2 rounded"
                                        value={newFee.year}
                                        onChange={(e) => setNewFee({ ...newFee, year: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-1">Amount ($)</label>
                                <input
                                    type="number"
                                    className="w-full border p-2 rounded"
                                    placeholder="0.00"
                                    required
                                    value={newFee.amount}
                                    onChange={(e) => setNewFee({ ...newFee, amount: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Due Date</label>
                                <input
                                    type="date"
                                    className="w-full border p-2 rounded"
                                    value={newFee.dueDate}
                                    onChange={(e) => setNewFee({ ...newFee, dueDate: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Description (Optional)</label>
                                <textarea
                                    className="w-full border p-2 rounded"
                                    rows="1"
                                    value={newFee.description}
                                    onChange={(e) => setNewFee({ ...newFee, description: e.target.value })}
                                ></textarea>
                            </div>

                            <div className="flex justify-end gap-2 mt-6">
                                <button
                                    type="button"
                                    onClick={() => setShowAddModal(false)}
                                    className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                                >
                                    Create Fees
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Pay Modal */}
            {showPayModal && selectedFee && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg shadow-xl w-full max-w-sm p-6">
                        <h3 className="text-xl font-bold mb-4">Record Payment</h3>
                        <div className="mb-4 text-sm text-gray-600">
                            Paying for: <b>{selectedFee.title}</b><br />
                            Student: <b>{selectedFee.student_name}</b><br />
                            Remaining Balance: <b className="text-red-500">{formatMoney(selectedFee.amount - (selectedFee.paid_amount || 0))}</b>
                        </div>
                        <form onSubmit={handleUpdatePayment} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">Amount to Pay</label>
                                <input
                                    type="number"
                                    className="w-full border p-2 rounded focus:ring-2 focus:ring-green-500 border-green-300"
                                    required
                                    max={selectedFee.amount - (selectedFee.paid_amount || 0)}
                                    value={paymentData.amount}
                                    onChange={(e) => setPaymentData({ ...paymentData, amount: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Payment Date</label>
                                <input
                                    type="date"
                                    className="w-full border p-2 rounded"
                                    required
                                    value={paymentData.date}
                                    onChange={(e) => setPaymentData({ ...paymentData, date: e.target.value })}
                                />
                            </div>

                            <div className="flex justify-end gap-2 mt-6">
                                <button
                                    type="button"
                                    onClick={() => setShowPayModal(false)}
                                    className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-green-600 text-white rounded hover:bg-green-700"
                                >
                                    Confirm Payment
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Fees;
