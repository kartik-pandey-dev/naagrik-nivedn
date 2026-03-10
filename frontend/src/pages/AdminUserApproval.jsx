import React, { useState, useEffect } from 'react';
import { ref, get, update } from 'firebase/database';
import { database, auth } from '../firebase';
import { signInAnonymously } from 'firebase/auth';
import { useNavigate } from 'react-router-dom';
import { Shield, Check, X, Clock, User, Building2, Search, ArrowLeft, Lock } from 'lucide-react';
import toast from 'react-hot-toast';

const DEPARTMENT_ADMIN_PIN = "admin123";

const AdminUserApproval = () => {
    const [users, setUsers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isVerified, setIsVerified] = useState(false);
    const [adminPin, setAdminPin] = useState('');
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        if (!isVerified) {
            setIsLoading(false);
            return;
        }

        const fetchPendingUsers = async () => {
            try {
                const usersRef = ref(database, 'users');
                const snapshot = await get(usersRef);

                if (snapshot.exists()) {
                    const allUsers = snapshot.val();
                    const pendingUsers = Object.entries(allUsers)
                        .map(([uid, userData]) => ({
                            uid,
                            ...userData
                        }))
                        .filter(u => u.userType === 'official' && u.approved === false);

                    setUsers(pendingUsers);
                } else {
                    console.log("No users found");
                    setUsers([]);
                }
            } catch (error) {
                console.error('Error fetching users:', error);
                toast.error('Failed to load pending users');
            } finally {
                setIsLoading(false);
            }
        };

        fetchPendingUsers();
    }, [isVerified]);

    const handlePinSubmit = async (e) => {
        e.preventDefault();
        if (adminPin === DEPARTMENT_ADMIN_PIN) {
            try {
                if (!auth.currentUser) {
                    await signInAnonymously(auth);
                }
                setIsVerified(true);
                toast.success('Access Granted');
            } catch (error) {
                console.error("Auth error:", error);
                toast.error("Authentication failed. Please try again.");
            }
        } else {
            toast.error('Invalid Admin PIN');
        }
    };

    const handleApprove = async (uid) => {
        try {
            const userRef = ref(database, `users/${uid}`);
            await update(userRef, { approved: true });

            setUsers(prev => prev.filter(u => u.uid !== uid));
            toast.success('Official account approved successfully');
        } catch (error) {
            console.error('Error approving user:', error);
            toast.error('Failed to approve user');
        }
    };

    const filteredUsers = users.filter(u =>
        (u.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (u.department || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (!isVerified) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
                <div className="bg-white rounded-2xl p-8 max-w-md w-full shadow-2xl">
                    <div className="text-center mb-6">
                        <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                            <Lock className="w-8 h-8 text-blue-600" />
                        </div>
                        <h2 className="text-2xl font-bold text-gray-900">Admin Access Restricted</h2>
                        <p className="text-gray-600 mt-2">Please enter the Department Admin PIN to view and manage user approvals.</p>
                    </div>

                    <form onSubmit={handlePinSubmit}>
                        <div className="mb-6">
                            <input
                                type="password"
                                value={adminPin}
                                onChange={(e) => setAdminPin(e.target.value)}
                                placeholder="Enter PIN to unlock"
                                className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-center text-xl tracking-widest transition-all"
                                autoFocus
                            />
                        </div>

                        <button
                            type="submit"
                            className="w-full px-4 py-3 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-colors shadow-lg shadow-blue-600/30"
                        >
                            Verify & Access
                        </button>
                        <button
                            type="button"
                            onClick={() => navigate(-1)}
                            className="w-full mt-3 px-4 py-2 text-gray-500 hover:text-gray-700 text-sm font-medium"
                        >
                            Go Back
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-6xl mx-auto">
                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center text-gray-600 hover:text-blue-600 mb-6 transition-colors"
                >
                    <ArrowLeft className="w-5 h-5 mr-1" />
                    Back to Dashboard
                </button>

                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                            <Shield className="w-8 h-8 text-blue-600" />
                            Official Approvals
                        </h1>
                        <p className="text-gray-600 mt-2">Review and approve new department official accounts</p>
                    </div>

                    <div className="bg-white p-2 rounded-lg shadow-sm border border-gray-200 flex items-center">
                        <Search className="w-5 h-5 text-gray-400 ml-2" />
                        <input
                            type="text"
                            placeholder="Search email or department..."
                            className="px-4 py-2 outline-none w-64"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                {users.length === 0 ? (
                    <div className="bg-white rounded-2xl p-12 text-center shadow-lg border border-gray-100">
                        <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                            <Check className="w-10 h-10 text-green-600" />
                        </div>
                        <h3 className="text-xl font-bold text-gray-900">All caught up!</h3>
                        <p className="text-gray-500 mt-2">There are no pending official approvals at the moment.</p>
                    </div>
                ) : (
                    <div className="grid gap-4">
                        {filteredUsers.map((user) => (
                            <div key={user.uid} className="bg-white rounded-xl p-6 shadow-md hover:shadow-lg transition-all duration-300 border border-gray-100 flex items-center justify-between group">
                                <div className="flex items-center gap-6">
                                    <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                                        <User className="w-6 h-6 text-blue-600" />
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold text-gray-900">{user.email}</h3>
                                        <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                                            <span className="flex items-center gap-1">
                                                <Building2 className="w-4 h-4" />
                                                {user.department || 'No Department'}
                                            </span>
                                            <span className="flex items-center gap-1">
                                                <Clock className="w-4 h-4" />
                                                {new Date(user.createdAt || Date.now()).toLocaleDateString()}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-3">
                                    <div className="px-4 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs font-bold uppercase tracking-wide">
                                        Pending Review
                                    </div>
                                    <button
                                        onClick={() => handleApprove(user.uid)}
                                        className="flex items-center gap-2 bg-gradient-to-r from-green-500 to-emerald-500 text-white px-6 py-3 rounded-xl font-bold hover:from-green-600 hover:to-emerald-600 transition-all shadow-lg shadow-green-500/30 hover:shadow-xl hover:scale-105"
                                    >
                                        <Check className="w-5 h-5" />
                                        Approve Access
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default AdminUserApproval;
