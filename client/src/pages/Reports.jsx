import { useState, useEffect } from 'react';
import axios from 'axios';
import { FileText, Download, Calendar } from 'lucide-react';

const Reports = () => {
    const [schools, setSchools] = useState([]);
    const [stats, setStats] = useState({
        totalSchools: 0,
        totalStudents: 0,
        totalTeachers: 0,
        totalClasses: 0
    });

    useEffect(() => {
        fetchReportData();
    }, []);

    const fetchReportData = async () => {
        try {
            const schoolsRes = await axios.get('/api/schools');
            setSchools(schoolsRes.data);

            // Calculate stats
            setStats({
                totalSchools: schoolsRes.data.length,
                totalStudents: 0, // Would fetch from students API
                totalTeachers: 0, // Would fetch from teachers API
                totalClasses: 0   // Would fetch from classes API
            });
        } catch (error) {
            console.error('Error fetching report data:', error);
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">System Reports</h2>
                <button className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
                    <Download size={20} />
                    Export Report
                </button>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className="bg-white p-6 rounded-lg shadow">
                    <h3 className="text-gray-500 text-sm font-medium">Total Schools</h3>
                    <p className="text-3xl font-bold text-blue-600 mt-2">{stats.totalSchools}</p>
                </div>
                <div className="bg-white p-6 rounded-lg shadow">
                    <h3 className="text-gray-500 text-sm font-medium">Total Students</h3>
                    <p className="text-3xl font-bold text-green-600 mt-2">{stats.totalStudents}</p>
                </div>
                <div className="bg-white p-6 rounded-lg shadow">
                    <h3 className="text-gray-500 text-sm font-medium">Total Teachers</h3>
                    <p className="text-3xl font-bold text-purple-600 mt-2">{stats.totalTeachers}</p>
                </div>
                <div className="bg-white p-6 rounded-lg shadow">
                    <h3 className="text-gray-500 text-sm font-medium">Total Classes</h3>
                    <p className="text-3xl font-bold text-orange-600 mt-2">{stats.totalClasses}</p>
                </div>
            </div>

            {/* Schools Report */}
            <div className="bg-white rounded-lg shadow overflow-hidden mb-6">
                <div className="p-6 border-b bg-gray-50">
                    <h3 className="text-lg font-semibold flex items-center gap-2">
                        <FileText size={20} />
                        Schools Overview
                    </h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">School Name</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Address</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Contact Email</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {schools.map((school) => (
                                <tr key={school.id}>
                                    <td className="px-6 py-4 whitespace-nowrap font-medium">{school.name}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{school.address}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{school.contact_email}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800">Active</span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Additional Report Sections */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white p-6 rounded-lg shadow">
                    <h3 className="font-semibold mb-4 flex items-center gap-2">
                        <Calendar size={20} />
                        Recent Activity
                    </h3>
                    <p className="text-gray-500 text-sm">No recent activity to display</p>
                </div>
                <div className="bg-white p-6 rounded-lg shadow">
                    <h3 className="font-semibold mb-4">Quick Stats</h3>
                    <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                            <span className="text-gray-600">Average Students per School:</span>
                            <span className="font-medium">N/A</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="text-gray-600">Average Teachers per School:</span>
                            <span className="font-medium">N/A</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Reports;
