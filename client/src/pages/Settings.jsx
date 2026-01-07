import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import axios from 'axios';
import { Save, User, Lock, Building, Camera, Upload } from 'lucide-react';

const Settings = () => {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState('profile');

    // Profile State
    const [profileData, setProfileData] = useState({ name: '', email: '', password: '', newPassword: '' });

    // System Settings State (Super Admin Only)
    const [systemSettings, setSystemSettings] = useState({ system_name: '', system_logo: '' });

    // Camera Refs
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const [isCameraOpen, setIsCameraOpen] = useState(false);
    const [stream, setStream] = useState(null);

    useEffect(() => {
        if (user) {
            // Load Profile Data
            // We might need an API to get "me", or just use user from context if it's up to date.
            // Better to fetch fresh data.
            // For now, let's use context initial data and maybe fetch specific user details if needed.
            // Warning: Context user might not have latest if changed elsewhere.
            // Let's assume we can fetch '/api/users/:id'
            fetchProfile();

            if (user.role === 'super_admin') {
                fetchSystemSettings();
            }
        }
    }, [user]);

    const fetchProfile = async () => {
        try {
            // We need a route to get specific user. We have /api/users/school/:id but maybe not /api/users/:id for general use?
            // usersController has updateUser but getAllUsers.
            // Let's implement/use get user by id if available.
            // Actually, we can just use the user context for initial display if endpoint missing, 
            // but let's try to fetch if we added that route.
            // Looking at previous turn, I don't think I explicitly added getUserById for general users in usersController, 
            // only schoolsController had it. usersController had getUsersBySchool.
            // Let's assume we update the profile with just the ID.
            setProfileData({ ...profileData, name: user.name, email: user.email });
        } catch (error) {
            console.error(error);
        }
    };

    const fetchSystemSettings = async () => {
        try {
            const res = await axios.get('/api/settings');
            setSystemSettings(res.data);
        } catch (error) {
            console.error('Error fetching settings', error);
        }
    };

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        try {
            // Update user profile
            // Note: usersController.updateUser handles password hashing if provided.
            const payload = {
                name: profileData.name,
                email: profileData.email,
                role: user.role, // Keep existing role
                schoolId: user.school_id // Keep existing school
            };

            if (profileData.newPassword) {
                payload.password = profileData.newPassword;
            }

            // Using existing updateUser route: PUT /api/users/:id
            await axios.put(`/api/users/${user.id}`, payload);
            alert('Profile updated successfully!');
            setProfileData({ ...profileData, password: '', newPassword: '' });
        } catch (error) {
            console.error(error);
            alert('Failed to update profile');
        }
    };

    const handleSystemUpdate = async (e) => {
        e.preventDefault();
        try {
            await axios.post('/api/settings', {
                system_name: systemSettings.system_name,
                system_logo: systemSettings.system_logo
            });
            alert('System settings updated! Refresh to see changes.');
        } catch (error) {
            console.error(error);
            alert('Failed to update system settings');
        }
    };

    // Camera Logic for System Logo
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
            setSystemSettings({ ...systemSettings, system_logo: imageUnencoded });
            stopCamera();
        }
    };

    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setSystemSettings({ ...systemSettings, system_logo: reader.result });
            };
            reader.readAsDataURL(file);
        }
    };

    return (
        <div className="max-w-4xl mx-auto">
            <h2 className="text-2xl font-bold mb-6">Settings</h2>

            <div className="bg-white rounded-lg shadow overflow-hidden">
                <div className="flex border-b">
                    <button
                        onClick={() => setActiveTab('profile')}
                        className={`px-6 py-3 font-medium ${activeTab === 'profile' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                    >
                        My Profile
                    </button>
                    {user?.role === 'super_admin' && (
                        <button
                            onClick={() => setActiveTab('system')}
                            className={`px-6 py-3 font-medium ${activeTab === 'system' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
                        >
                            System Branding
                        </button>
                    )}
                </div>

                <div className="p-6">
                    {activeTab === 'profile' && (
                        <form onSubmit={handleProfileUpdate} className="space-y-4 max-w-lg">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                                <div className="relative">
                                    <User className="absolute left-3 top-2.5 text-gray-400" size={18} />
                                    <input
                                        type="text"
                                        className="w-full pl-10 p-2 border rounded focus:ring-2 focus:ring-blue-500"
                                        value={profileData.name}
                                        onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Email Address</label>
                                <input
                                    type="email"
                                    disabled // Prevent changing email for now as it's the ID
                                    className="w-full p-2 border rounded bg-gray-50 text-gray-500"
                                    value={profileData.email}
                                />
                                <p className="text-xs text-gray-400 mt-1">Email cannot be changed.</p>
                            </div>

                            <div className="pt-4 border-t">
                                <h3 className="text-sm font-bold text-gray-700 mb-3">Change Password</h3>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
                                    <div className="relative">
                                        <Lock className="absolute left-3 top-2.5 text-gray-400" size={18} />
                                        <input
                                            type="password"
                                            placeholder="Leave blank to keep current"
                                            className="w-full pl-10 p-2 border rounded focus:ring-2 focus:ring-blue-500"
                                            value={profileData.newPassword}
                                            onChange={(e) => setProfileData({ ...profileData, newPassword: e.target.value })}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="pt-4">
                                <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2">
                                    <Save size={18} /> Save Profile
                                </button>
                            </div>
                        </form>
                    )}

                    {activeTab === 'system' && user?.role === 'super_admin' && (
                        <form onSubmit={handleSystemUpdate} className="space-y-6 max-w-lg">

                            {/* System Logo Upload */}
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
                                        {systemSettings.system_logo ? (
                                            <img src={systemSettings.system_logo} alt="System Logo" className="w-24 h-24 rounded-full object-cover border-4 border-white shadow" />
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
                                <label className="block text-sm font-medium text-gray-700 mb-1">System Name</label>
                                <input
                                    type="text"
                                    className="w-full p-2 border rounded focus:ring-2 focus:ring-blue-500"
                                    value={systemSettings.system_name}
                                    onChange={(e) => setSystemSettings({ ...systemSettings, system_name: e.target.value })}
                                    placeholder="e.g. EduHub Manager"
                                />
                                <p className="text-xs text-gray-500 mt-1">This name will be visible to all Super Admins.</p>
                            </div>

                            <div className="pt-4">
                                <button type="submit" className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2">
                                    <Save size={18} /> Update System Branding
                                </button>
                            </div>
                        </form>
                    )}
                </div>
            </div>
        </div>
    );
};

export default Settings;
