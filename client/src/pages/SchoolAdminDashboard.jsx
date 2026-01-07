import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { Users, BookOpen, GraduationCap, Building, Edit2, Camera, Upload, X, Save } from 'lucide-react';

const SchoolAdminDashboard = () => {
    const { user, setUser } = useAuth(); // Assuming setUser updates context, we might need to reload auth user
    const [stats, setStats] = useState({ students: 0, teachers: 0, classes: 0 });
    const [school, setSchool] = useState({});
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [formData, setFormData] = useState({ name: '', address: '', contact_email: '', contact_phone: '', logo: '' });

    // Camera refs
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const [isCameraOpen, setIsCameraOpen] = useState(false);
    const [stream, setStream] = useState(null);

    useEffect(() => {
        if (user?.school_id) {
            fetchStats();
            fetchSchoolDetails();
        }
    }, [user]);

    const fetchStats = async () => {
        // In a real app, these would come from an API. 
        // We'll mock them or create a proper stats API later.
        // For now, let's keep the existing mock stats or try to count via separate calls if essential.
        // We'll keep the mock logic from previous file but wrapped in async.
        setStats({ students: 450, teachers: 32, classes: 12 });
    };

    const fetchSchoolDetails = async () => {
        try {
            const res = await axios.get(`/api/schools/${user.school_id}`);
            setSchool(res.data);
            setFormData({
                name: res.data.name || '',
                address: res.data.address || '',
                contact_email: res.data.contact_email || '',
                contact_phone: res.data.contact_phone || '',
                logo: res.data.logo || ''
            });
        } catch (error) {
            console.error(error);
        }
    };

    const handleUpdate = async (e) => {
        e.preventDefault();
        try {
            await axios.put(`/api/schools/${user.school_id}`, formData);
            alert('School details updated!');
            setIsEditModalOpen(false);
            fetchSchoolDetails();
            stopCamera();
        } catch (error) {
            console.error(error);
            alert('Error updating school');
        }
    };

    // Camera Logic
    const startCamera = async () => {
        try {
            const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true });
            setStream(mediaStream);
            setIsCameraOpen(true);
            if (videoRef.current) {
                videoRef.current.srcObject = mediaStream;
            }
        } catch (err) {
            console.error("Error accessing camera:", err);
            alert("Unable to access camera");
        }
    };

    const stopCamera = () => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            setStream(null);
        }
        setIsCameraOpen(false);
    };

    const capturePhoto = () => {
        if (videoRef.current && canvasRef.current) {
            const context = canvasRef.current.getContext('2d');
            context.drawImage(videoRef.current, 0, 0, canvasRef.current.width, canvasRef.current.height);
            const imageUnencoded = canvasRef.current.toDataURL('image/jpeg');
            setFormData({ ...formData, logo: imageUnencoded });
            stopCamera();
        }
    };

    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setFormData({ ...formData, logo: reader.result });
            };
            reader.readAsDataURL(file);
        }
    };

    return (
        <div>
            {/* School Header / Banner */}
            <div className="bg-white rounded-lg shadow p-6 mb-8 flex flex-col md:flex-row items-center gap-6">
                <div className="relative group">
                    {school.logo ? (
                        <img src={school.logo} alt="School Logo" className="w-24 h-24 rounded-full object-cover border-4 border-blue-50" />
                    ) : (
                        <div className="w-24 h-24 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                            <Building size={40} />
                        </div>
                    )}
                </div>

                <div className="flex-1 text-center md:text-left">
                    <h1 className="text-3xl font-bold text-gray-800">{school.name || 'My School'}</h1>
                </div>

                <button
                    onClick={() => setIsEditModalOpen(true)}
                    className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg flex items-center gap-2 transition-colors"
                >
                    <Edit2 size={18} /> Edit Profile
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-lg shadow hover:shadow-md transition-shadow">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-blue-100 text-blue-600 rounded-lg">
                            <GraduationCap size={24} />
                        </div>
                        <div>
                            <h3 className="text-gray-500 text-sm font-medium">Total Students</h3>
                            <p className="text-3xl font-bold text-gray-800">{stats.students}</p>
                        </div>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-lg shadow hover:shadow-md transition-shadow">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-green-100 text-green-600 rounded-lg">
                            <Users size={24} />
                        </div>
                        <div>
                            <h3 className="text-gray-500 text-sm font-medium">Total Teachers</h3>
                            <p className="text-3xl font-bold text-gray-800">{stats.teachers}</p>
                        </div>
                    </div>
                </div>

                <div className="bg-white p-6 rounded-lg shadow hover:shadow-md transition-shadow">
                    <div className="flex items-center gap-4">
                        <div className="p-3 bg-purple-100 text-purple-600 rounded-lg">
                            <BookOpen size={24} />
                        </div>
                        <div>
                            <h3 className="text-gray-500 text-sm font-medium">Classes</h3>
                            <p className="text-3xl font-bold text-gray-800">{stats.classes}</p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Edit Modal */}
            {isEditModalOpen && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl w-full max-w-lg max-h-[90vh] overflow-y-auto p-6">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold text-gray-800">Edit School Profile</h3>
                            <button onClick={() => setIsEditModalOpen(false)}><X size={24} /></button>
                        </div>

                        <form onSubmit={handleUpdate} className="space-y-4">
                            {/* Logo Upload */}
                            <div className="flex flex-col items-center gap-4 p-4 bg-gray-50 rounded-lg border border-dashed border-gray-300">
                                {isCameraOpen ? (
                                    <div className="relative w-full">
                                        <video ref={videoRef} autoPlay className="w-full rounded-lg shadow" />
                                        <button
                                            type="button"
                                            onClick={capturePhoto}
                                            className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-white text-black px-4 py-2 rounded-full shadow font-bold"
                                        >
                                            Capture
                                        </button>
                                        <canvas ref={canvasRef} width="320" height="320" className="hidden"></canvas>
                                    </div>
                                ) : (
                                    <div className="relative">
                                        {formData.logo ? (
                                            <img src={formData.logo} alt="Preview" className="w-24 h-24 rounded-full object-cover border-4 border-white shadow" />
                                        ) : (
                                            <div className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center text-gray-400">
                                                <Building size={40} />
                                            </div>
                                        )}
                                    </div>
                                )}

                                {!isCameraOpen && (
                                    <div className="flex gap-2">
                                        <button
                                            type="button"
                                            onClick={startCamera}
                                            className="px-3 py-1.5 bg-blue-600 text-white rounded text-sm flex items-center gap-1 hover:bg-blue-700"
                                        >
                                            <Camera size={16} /> Camera
                                        </button>
                                        <label className="px-3 py-1.5 bg-gray-600 text-white rounded text-sm flex items-center gap-1 hover:bg-gray-700 cursor-pointer">
                                            <Upload size={16} /> Upload
                                            <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
                                        </label>
                                    </div>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">School Name</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                                <input
                                    type="text"
                                    className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500"
                                    value={formData.address}
                                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                                    <input
                                        type="tel"
                                        className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500"
                                        value={formData.contact_phone}
                                        onChange={(e) => setFormData({ ...formData, contact_phone: e.target.value })}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                                    <input
                                        type="email"
                                        className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500"
                                        value={formData.contact_email}
                                        onChange={(e) => setFormData({ ...formData, contact_email: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div className="flex justify-end gap-3 pt-4">
                                <button type="button" onClick={() => setIsEditModalOpen(false)} className="px-4 py-2 border rounded hover:bg-gray-50">Cancel</button>
                                <button type="submit" className="px-6 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 flex items-center gap-2">
                                    <Save size={18} /> Save Changes
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SchoolAdminDashboard;
