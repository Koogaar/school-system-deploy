import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const StudentPortalLogin = () => {
    const [rollNumber, setRollNumber] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [userType, setUserType] = useState('student');
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            const response = await axios.post('/api/portal/login', {
                rollNumber,
                password
            });

            const { token, user } = response.data;
            localStorage.setItem('portalToken', token);
            localStorage.setItem('portalUser', JSON.stringify(user));

            if (userType === 'parent') {
                navigate('/parent-portal');
            } else {
                navigate('/student-portal');
            }
        } catch (error) {
            setError(error.response?.data?.message || 'Login failed');
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100">
            <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-md">
                <div className="text-center mb-6">
                    <h1 className="text-3xl font-bold text-blue-600 mb-2">Student Portal</h1>
                    <p className="text-gray-600">Login with your student roll number</p>
                </div>

                {error && (
                    <div className="bg-red-100 text-red-700 p-3 rounded mb-4">{error}</div>
                )}

                <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                        <label className="block text-gray-700 mb-2 font-medium">I am a:</label>
                        <div className="flex gap-4">
                            <label className="flex items-center">
                                <input
                                    type="radio"
                                    value="student"
                                    checked={userType === 'student'}
                                    onChange={(e) => setUserType(e.target.value)}
                                    className="mr-2"
                                />
                                Student
                            </label>
                            <label className="flex items-center">
                                <input
                                    type="radio"
                                    value="parent"
                                    checked={userType === 'parent'}
                                    onChange={(e) => setUserType(e.target.value)}
                                    className="mr-2"
                                />
                                Parent
                            </label>
                        </div>
                    </div>

                    <div className="mb-4">
                        <label className="block text-gray-700 mb-2 font-medium">
                            Student Roll Number
                        </label>
                        <input
                            type="text"
                            className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={rollNumber}
                            onChange={(e) => setRollNumber(e.target.value)}
                            placeholder="e.g., 2024001"
                            required
                        />
                    </div>

                    <div className="mb-6">
                        <label className="block text-gray-700 mb-2 font-medium">Password</label>
                        <input
                            type="password"
                            className="w-full p-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="w-full bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 transition duration-200 font-semibold"
                    >
                        Login
                    </button>
                </form>

                <div className="mt-6 text-center text-sm text-gray-600">
                    <p>
                        📚 Students: View your grades and attendance
                        <br />
                        👨‍👩‍👧 Parents: Monitor your child's progress
                    </p>
                </div>
            </div>
        </div>
    );
};

export default StudentPortalLogin;
