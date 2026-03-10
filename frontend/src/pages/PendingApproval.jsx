import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { LogOut, Clock, ShieldAlert } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const PendingApproval = () => {
    const { logout, user } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await logout();
            navigate('/login');
        } catch (error) {
            console.error('Failed to log out', error);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-cyan-100 p-4">
            <div className="max-w-md w-full bg-white/80 backdrop-blur-xl rounded-2xl shadow-xl overflow-hidden border border-white/50">
                <div className="bg-gradient-to-r from-orange-400 to-amber-500 p-6 text-center">
                    <div className="mx-auto w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mb-4 backdrop-blur-sm">
                        <Clock className="w-8 h-8 text-white" />
                    </div>
                    <h2 className="text-2xl font-bold text-white">Verification Pending</h2>
                    <p className="text-white/90 mt-2">Account under review</p>
                </div>

                <div className="p-8 space-y-6">
                    <div className="bg-orange-50 border-l-4 border-orange-400 p-4 rounded-r-lg">
                        <div className="flex gap-3">
                            <ShieldAlert className="w-6 h-6 text-orange-500 flex-shrink-0" />
                            <div>
                                <h3 className="font-semibold text-orange-800">Department Access Restricted</h3>
                                <p className="text-sm text-orange-700 mt-1">
                                    Your official account ({user?.email}) has been created but requires administrator approval before you can access the dashboard.
                                </p>
                            </div>
                        </div>
                    </div>

                    <p className="text-gray-600 text-sm text-center">
                        Please contact the system administrator to expedite your approval process. Once approved, you will be able to log in and access the department dashboard.
                    </p>

                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-white border-2 border-gray-200 text-gray-700 font-semibold rounded-xl hover:bg-gray-50 hover:border-gray-300 transition-all duration-300"
                    >
                        <LogOut className="w-5 h-5" />
                        Sign Out
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PendingApproval;
