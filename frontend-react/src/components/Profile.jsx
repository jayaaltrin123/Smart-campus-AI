import React, { useState, useEffect } from 'react';
import axios from 'axios';

const getAuthHeader = () => {
    const token = localStorage.getItem('token');
    return { headers: { Authorization: `Bearer ${token}` } };
};

const Profile = ({ userId }) => {
    const [profile, setProfile] = useState({
        email: '',
        username: '',
        fullName: '',
        age: '',
        phoneNumber: '',
        address: '',
        bio: '',
        createdAt: '',
        updatedAt: ''
    });
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        fetchProfile();
    }, []);

    const fetchProfile = async () => {
        try {
            const response = await axios.get('/api/profile', getAuthHeader());
            setProfile(response.data);
            setFormData(response.data);
            setLoading(false);
        } catch (error) {
            console.error('Failed to fetch profile:', error);
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value === '' ? null : value
        }));
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            const response = await axios.put('/api/profile', formData, getAuthHeader());
            setProfile(response.data.profile);
            setIsEditing(false);
            alert('Profile updated successfully!');
        } catch (error) {
            console.error('Failed to update profile:', error);
            alert('Failed to update profile: ' + (error.response?.data?.message || error.message));
        } finally {
            setSaving(false);
        }
    };

    const handleCancel = () => {
        setFormData(profile);
        setIsEditing(false);
    };

    const handleClearField = async (fieldName) => {
        if (!window.confirm(`Clear ${fieldName}?`)) return;

        try {
            await axios.delete(`/api/profile/field/${fieldName}`, getAuthHeader());
            fetchProfile();
            alert(`${fieldName} cleared successfully`);
        } catch (error) {
            console.error('Failed to clear field:', error);
            alert('Failed to clear field');
        }
    };

    const formatDate = (dateString) => {
        if (!dateString) return 'N/A';
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
        });
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-pulse text-gray-500">Loading profile...</div>
            </div>
        );
    }

    return (
        <div className="max-w-4xl mx-auto">
            <div className="bg-gradient-to-br from-white to-gray-50 rounded-2xl shadow-lg p-8 border border-gray-100">
                {/* Header */}
                <div className="flex justify-between items-center mb-8">
                    <h2 className="text-3xl font-bold text-gray-800">User Profile</h2>
                    {!isEditing ? (
                        <button
                            onClick={() => setIsEditing(true)}
                            className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-all duration-200 transform hover:scale-105 shadow-md"
                        >
                            Edit Profile
                        </button>
                    ) : (
                        <div className="flex gap-3">
                            <button
                                onClick={handleCancel}
                                className="px-5 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-all duration-200"
                                disabled={saving}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleSave}
                                className="px-5 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-all duration-200 transform hover:scale-105 shadow-md disabled:bg-gray-400 disabled:cursor-not-allowed"
                                disabled={saving}
                            >
                                {saving ? 'Saving...' : 'Save Changes'}
                            </button>
                        </div>
                    )}
                </div>

                {/* Profile Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Account Information - Read Only */}
                    <div className="col-span-1 md:col-span-2 bg-blue-50 p-5 rounded-xl border border-blue-100">
                        <h3 className="text-sm font-semibold text-blue-700 uppercase tracking-wide mb-4">Account Information</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Email</label>
                                <p className="text-gray-900 font-medium p-3 bg-white rounded-lg">{profile.email}</p>
                            </div>
                            <div>
                                <label className="block text-xs font-medium text-gray-600 mb-1">Username</label>
                                <p className="text-gray-900 font-medium p-3 bg-white rounded-lg">{profile.username}</p>
                            </div>
                        </div>
                    </div>

                    {/* Full Name */}
                    <div className="col-span-1 md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                        {isEditing ? (
                            <div className="flex gap-2">
                                <input
                                    type="text"
                                    name="fullName"
                                    value={formData.fullName || ''}
                                    onChange={handleChange}
                                    className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                                    placeholder="Enter your full name"
                                    maxLength={100}
                                />
                                {profile.fullName && (
                                    <button
                                        onClick={() => handleClearField('fullname')}
                                        className="px-4 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition"
                                        type="button"
                                    >
                                        Clear
                                    </button>
                                )}
                            </div>
                        ) : (
                            <p className="text-gray-900 p-3 bg-gray-50 rounded-lg">{profile.fullName || 'Not set'}</p>
                        )}
                    </div>

                    {/* Age */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Age</label>
                        {isEditing ? (
                            <div className="flex gap-2">
                                <input
                                    type="number"
                                    name="age"
                                    value={formData.age || ''}
                                    onChange={handleChange}
                                    className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                                    placeholder="Enter your age"
                                    min="13"
                                    max="120"
                                />
                                {profile.age && (
                                    <button
                                        onClick={() => handleClearField('age')}
                                        className="px-4 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition"
                                        type="button"
                                    >
                                        Clear
                                    </button>
                                )}
                            </div>
                        ) : (
                            <p className="text-gray-900 p-3 bg-gray-50 rounded-lg">{profile.age || 'Not set'}</p>
                        )}
                    </div>

                    {/* Phone Number */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                        {isEditing ? (
                            <div className="flex gap-2">
                                <input
                                    type="tel"
                                    name="phoneNumber"
                                    value={formData.phoneNumber || ''}
                                    onChange={handleChange}
                                    className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                                    placeholder="+1 234 567 8900"
                                    maxLength={20}
                                />
                                {profile.phoneNumber && (
                                    <button
                                        onClick={() => handleClearField('phonenumber')}
                                        className="px-4 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition"
                                        type="button"
                                    >
                                        Clear
                                    </button>
                                )}
                            </div>
                        ) : (
                            <p className="text-gray-900 p-3 bg-gray-50 rounded-lg">{profile.phoneNumber || 'Not set'}</p>
                        )}
                    </div>

                    {/* Address */}
                    <div className="col-span-1 md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                        {isEditing ? (
                            <div className="flex gap-2">
                                <textarea
                                    name="address"
                                    value={formData.address || ''}
                                    onChange={handleChange}
                                    className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none"
                                    placeholder="Enter your address"
                                    rows={3}
                                    maxLength={500}
                                />
                                {profile.address && (
                                    <button
                                        onClick={() => handleClearField('address')}
                                        className="px-4 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition"
                                        type="button"
                                    >
                                        Clear
                                    </button>
                                )}
                            </div>
                        ) : (
                            <p className="text-gray-900 p-3 bg-gray-50 rounded-lg whitespace-pre-wrap">{profile.address || 'Not set'}</p>
                        )}
                    </div>

                    {/* Bio */}
                    <div className="col-span-1 md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-2">Bio</label>
                        {isEditing ? (
                            <div className="flex gap-2">
                                <textarea
                                    name="bio"
                                    value={formData.bio || ''}
                                    onChange={handleChange}
                                    className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all resize-none"
                                    placeholder="Tell us about yourself..."
                                    rows={4}
                                    maxLength={1000}
                                />
                                {profile.bio && (
                                    <button
                                        onClick={() => handleClearField('bio')}
                                        className="px-4 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition"
                                        type="button"
                                    >
                                        Clear
                                    </button>
                                )}
                            </div>
                        ) : (
                            <p className="text-gray-900 p-3 bg-gray-50 rounded-lg whitespace-pre-wrap">{profile.bio || 'Not set'}</p>
                        )}
                    </div>
                </div>

                {/* Footer - Timestamps */}
                <div className="mt-8 pt-6 border-t border-gray-200">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                        <div>
                            <span className="font-medium">Account Created:</span> {formatDate(profile.createdAt)}
                        </div>
                        <div>
                            <span className="font-medium">Last Updated:</span> {formatDate(profile.updatedAt)}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Profile;
