import { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext'; // Assuming context path
import { Trash2, Megaphone, Plus } from 'lucide-react';

const Announcements = () => {
    const { user } = useAuth();
    const [announcements, setAnnouncements] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({ title: '', content: '', target_role: 'all' });

    useEffect(() => {
        if (user?.school_id) {
            fetchAnnouncements();
        }
    }, [user]);

    const fetchAnnouncements = async () => {
        try {
            // Fetch announcements for this school, potentially filtered by role if not admin
            const role = user.role;
            const res = await axios.get(`/api/announcements/school/${user.school_id}?role=${role}`);
            setAnnouncements(res.data);
        } catch (error) {
            console.error(error);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post('/api/announcements', {
                ...formData,
                school_id: user.school_id,
                created_by: user.id
            });
            setIsModalOpen(false);
            setFormData({ title: '', content: '', target_role: 'all' });
            fetchAnnouncements();
        } catch (error) {
            console.error(error);
            alert('Failed to post announcement');
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this announcement?')) {
            try {
                await axios.delete(`/api/announcements/${id}`);
                fetchAnnouncements();
            } catch (error) {
                console.error(error);
            }
        }
    };

    return (
        <div className="p-6">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold flex items-center gap-2">
                    <Megaphone className="text-blue-600" /> Announcements
                </h2>
                {/* Only School Admin or Super Admin usually create announcements, maybe Teachers? Let's restrict to Admin for now based on request flow */}
                {(user.role === 'school_admin' || user.role === 'super_admin') && (
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700"
                    >
                        <Plus size={18} /> New Announcement
                    </button>
                )}
            </div>

            <div className="space-y-4">
                {announcements.length === 0 ? (
                    <p className="text-gray-500 text-center py-10">No announcements yet.</p>
                ) : (
                    announcements.map(ann => (
                        <div key={ann.id} className="bg-white p-6 rounded-lg shadow border-l-4 border-blue-500">
                            <div className="flex justify-between items-start">
                                <div>
                                    <h3 className="text-xl font-bold text-gray-800">{ann.title}</h3>
                                    <p className="text-sm text-gray-500 mb-2">
                                        Posted by {ann.author} • {new Date(ann.created_at).toLocaleDateString()}
                                        <span className="ml-2 px-2 py-0.5 bg-gray-100 rounded-full text-xs uppercase">{ann.target_role}</span>
                                    </p>
                                </div>
                                {(user.role === 'school_admin' || user.role === 'super_admin') && (
                                    <button onClick={() => handleDelete(ann.id)} className="text-red-500 hover:bg-red-50 p-2 rounded">
                                        <Trash2 size={18} />
                                    </button>
                                )}
                            </div>
                            <p className="text-gray-700 whitespace-pre-wrap">{ann.content}</p>
                        </div>
                    ))
                )}
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg w-full max-w-md p-6">
                        <h3 className="text-xl font-bold mb-4">New Announcement</h3>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-1">Title</label>
                                <input
                                    type="text" required
                                    className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500"
                                    value={formData.title}
                                    onChange={e => setFormData({ ...formData, title: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Content</label>
                                <textarea
                                    required rows="4"
                                    className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500"
                                    value={formData.content}
                                    onChange={e => setFormData({ ...formData, content: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1">Target Audience</label>
                                <select
                                    className="w-full p-2 border rounded"
                                    value={formData.target_role}
                                    onChange={e => setFormData({ ...formData, target_role: e.target.value })}
                                >
                                    <option value="all">Everyone</option>
                                    <option value="student">Students</option>
                                    <option value="parent">Parents</option>
                                    <option value="teacher">Teachers</option>
                                </select>
                            </div>
                            <div className="flex justify-end gap-2 pt-4">
                                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 border rounded hover:bg-gray-50">Cancel</button>
                                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700">Post</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Announcements;
