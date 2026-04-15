import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
    Users, Network, Plus, Search, MoreVertical,
    Building2, Briefcase, UserPlus, MessageCircle,
    Activity, ChevronRight, Shield, Settings, Trash2,
    Loader2, AlertCircle, PlusCircle, LayoutList, Key, CheckCircle2
} from 'lucide-react';
import api from '../../lib/axios';
import WorkspaceLock from '../../components/Dashboard/WorkspaceLock';

export default function WorkforceBuilder() {
    const navigate = useNavigate();

    const [departments, setDepartments] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [activeTab, setActiveTab] = useState('hierarchy');
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showDeptModal, setShowDeptModal] = useState(false);
    const [showEmpModal, setShowEmpModal] = useState(false);

    const [newDept, setNewDept] = useState({ name: '', description: '', manager_id: '' });
    const [newEmp, setNewEmp] = useState({
        name: '',
        email: '',
        password: '',
        role: 'agent',
        department_id: '',
        team_id: '',
        line_manager_id: '',
        custom_fields: {}
    });

    const [customFieldDefs, setCustomFieldDefs] = useState([]);
    const [roles, setRoles] = useState([]);
    const [allPermissions, setAllPermissions] = useState([]);

    const [showRoleModal, setShowRoleModal] = useState(false);
    const [showFieldModal, setShowFieldModal] = useState(false);

    const [newRole, setNewRole] = useState({ name: '', permissions: [] });
    const [newField, setNewField] = useState({ label: '', type: 'text', is_required: false, model_type: 'App\\Models\\User' });

    const tabs = [
        { id: 'hierarchy', name: 'Organization', icon: <Network size={18} /> },
        { id: 'employees', name: 'Employees', icon: <Users size={18} /> },
        { id: 'permissions', name: 'Roles & Access', icon: <Shield size={18} /> },
        { id: 'setup', name: 'Custom Fields', icon: <Settings size={18} /> },
    ];

    useEffect(() => {
        fetchData();
    }, [activeTab]);

    const fetchData = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const [deptRes, empRes, fieldRes, roleRes, permRes] = await Promise.all([
                api.get('/workforce/hierarchy'),
                api.get('/workforce/employees'),
                api.get('/custom-fields?model_type=App\\Models\\User'),
                api.get('/roles'),
                api.get('/permissions')
            ]);
            setDepartments(deptRes.data.data.departments);
            setEmployees(empRes.data.data);
            setCustomFieldDefs(fieldRes.data.data);
            setRoles(roleRes.data.data);
            setAllPermissions(permRes.data.data);
        } catch (err) {
            setError('Failed to fetch workforce data. Please try again.');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreateRole = async (e) => {
        e.preventDefault();
        try {
            await api.post('/roles', newRole);
            setShowRoleModal(false);
            setNewRole({ name: '', permissions: [] });
            fetchData();
        } catch (err) {
            setError('Failed to create role.');
        }
    };

    const handleCreateField = async (e) => {
        e.preventDefault();
        try {
            await api.post('/custom-fields', newField);
            setShowFieldModal(false);
            setNewField({ label: '', type: 'text', is_required: false, model_type: 'App\\Models\\User' });
            fetchData();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to define field.');
        }
    };

    const handleCreateDepartment = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            await api.post('/workforce/departments', newDept);
            setShowDeptModal(false);
            setNewDept({ name: '', description: '', manager_id: '' });
            fetchData();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create department.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreateEmployee = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            await api.post('/workforce/employees', newEmp);
            setShowEmpModal(false);
            setNewEmp({
                name: '', email: '', password: '', role: 'agent',
                department_id: '', team_id: '', line_manager_id: ''
            });
            fetchData();
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to create employee.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <WorkspaceLock>
            <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                    <div>
                        <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
                            <Network className="text-primary-600" size={32} />
                            Workforce Builder
                        </h1>
                        <p className="text-slate-500 mt-2 font-medium">Manage your company hierarchy, departments, and employee WhatsApp monitoring.</p>
                    </div>

                    <div className="flex bg-slate-100 p-1.5 rounded-2xl border border-slate-200 overflow-x-auto">
                        {tabs.map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all duration-200 whitespace-nowrap ${activeTab === tab.id
                                    ? 'bg-white text-primary-700 shadow-sm'
                                    : 'text-slate-500 hover:text-slate-800 hover:bg-slate-200/50'
                                    }`}
                            >
                                {tab.icon}
                                {tab.name}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="bg-white/60 backdrop-blur-xl border border-slate-200 shadow-xl shadow-slate-200/20 rounded-3xl p-6 md:p-8 min-h-[600px]">
                    {error && (
                        <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3 text-red-600 font-bold text-sm">
                            <AlertCircle size={18} /> {error}
                        </div>
                    )}

                    <AnimatePresence mode="wait">
                        {isLoading ? (
                            <div className="h-[400px] flex flex-col items-center justify-center text-slate-400 gap-4" key="loading">
                                <Loader2 className="animate-spin" size={40} />
                                <p className="font-bold">Syncing Workspace Structure...</p>
                            </div>
                        ) : (
                            <>
                                {activeTab === 'hierarchy' && (
                                    <motion.div
                                        key="hierarchy"
                                        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                                        className="space-y-8"
                                    >
                                        <div className="flex justify-between items-center">
                                            <h2 className="text-xl font-black text-slate-800">Departments & Teams</h2>
                                            <button
                                                onClick={() => setShowDeptModal(true)}
                                                className="flex items-center gap-2 bg-slate-900 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/10"
                                            >
                                                <Plus size={18} /> New Department
                                            </button>
                                        </div>

                                        {departments.length === 0 ? (
                                            <div className="h-[300px] flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-slate-200 rounded-3xl bg-slate-50/50">
                                                <Building2 className="text-slate-300 mb-4" size={48} />
                                                <h3 className="text-lg font-bold text-slate-800">No Departments Found</h3>
                                                <p className="text-slate-500 max-w-xs mt-2">Start by creating your first department to organize your workforce.</p>
                                            </div>
                                        ) : (
                                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-left">
                                                {departments.map((dept) => (
                                                    <DepartmentCard key={dept.id} dept={dept} />
                                                ))}
                                            </div>
                                        )}
                                    </motion.div>
                                )}

                                {activeTab === 'employees' && (
                                    <motion.div
                                        key="employees"
                                        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                                    >
                                        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
                                            <div className="relative w-full md:w-96">
                                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                                                <input
                                                    type="text"
                                                    placeholder="Search employees..."
                                                    className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-all font-bold"
                                                />
                                            </div>
                                            <button
                                                onClick={() => setShowEmpModal(true)}
                                                className="w-full md:w-auto flex items-center justify-center gap-2 bg-primary-600 text-white px-6 py-3 rounded-2xl font-bold hover:bg-primary-700 transition-all shadow-lg shadow-primary-600/20"
                                            >
                                                <Plus size={18} /> Add Employee
                                            </button>
                                        </div>

                                        {employees.length === 0 ? (
                                            <div className="h-[300px] flex flex-col items-center justify-center text-center p-8 border-2 border-dashed border-slate-200 rounded-3xl bg-slate-50/50">
                                                <Users className="text-slate-300 mb-4" size={48} />
                                                <h3 className="text-lg font-bold text-slate-800">No Employees Found</h3>
                                                <p className="text-slate-500 max-w-xs mt-2">Start by hiring your first agent to see them here.</p>
                                            </div>
                                        ) : (
                                            <div className="overflow-hidden border border-slate-100 rounded-2xl">
                                                <table className="w-full text-left border-collapse">
                                                    <thead>
                                                        <tr className="bg-slate-50">
                                                            <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest">Employee</th>
                                                            <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest">Role / Dept</th>
                                                            <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest">Reports To</th>
                                                            <th className="px-6 py-4 text-xs font-black text-slate-400 uppercase tracking-widest">Status</th>
                                                            <th className="px-6 py-4"></th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="divide-y divide-slate-50 bg-white">
                                                        {employees.map(emp => (
                                                            <EmployeeRow
                                                                key={emp.id}
                                                                id={emp.id}
                                                                name={emp.name}
                                                                role={emp.role}
                                                                username={emp.username}
                                                                dept={emp.department?.name || 'Unassigned'}
                                                                reportsTo={emp.line_manager?.name || 'N/A'}
                                                                waStatus={emp.whatsapp_connected ? 'connected' : 'disconnected'}
                                                                status={emp.onboarded ? 'online' : 'offline'}
                                                                onManage={(id) => navigate(`/dashboard/whatsapp`)}
                                                            />
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        )}
                                    </motion.div>
                                )}

                                {activeTab === 'permissions' && (
                                    <motion.div
                                        key="permissions"
                                        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                                        className="space-y-8"
                                    >
                                        <div className="flex justify-between items-center">
                                            <div>
                                                <h2 className="text-xl font-black text-slate-800">Custom Roles</h2>
                                                <p className="text-sm text-slate-500 font-medium">Define security levels and permissions for your team.</p>
                                            </div>
                                            <button
                                                onClick={() => setShowRoleModal(true)}
                                                className="flex items-center gap-2 bg-slate-900 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-slate-800 transition-all shadow-lg shadow-slate-900/10"
                                            >
                                                <PlusCircle size={18} /> Create Role
                                            </button>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                            {roles.map(role => (
                                                <div key={role.id} className="bg-white border border-slate-200 rounded-2xl p-6 hover:shadow-xl transition-all border-l-4 border-l-primary-500">
                                                    <div className="flex justify-between items-start mb-4">
                                                        <div className="p-3 bg-primary-50 rounded-xl text-primary-600">
                                                            <Shield size={24} />
                                                        </div>
                                                        <span className="bg-slate-100 text-slate-500 px-2 py-1 rounded text-[10px] font-black uppercase">
                                                            {role.permissions?.length || 0} Perms
                                                        </span>
                                                    </div>
                                                    <h3 className="text-lg font-bold text-slate-800 mb-1 capitalize">{role.name}</h3>
                                                    <p className="text-xs text-slate-500 font-medium mb-4">Assigned to {employees.filter(e => e.role === role.name).length} members</p>
                                                    <div className="flex flex-wrap gap-1 mb-6">
                                                        {role.permissions?.slice(0, 3).map(p => (
                                                            <span key={p.id} className="text-[9px] font-bold bg-slate-50 text-slate-400 px-2 py-0.5 rounded uppercase border border-slate-100">{p.name}</span>
                                                        ))}
                                                        {role.permissions?.length > 3 && <span className="text-[9px] font-bold text-slate-300">+{role.permissions.length - 3} more</span>}
                                                    </div>
                                                    <button className="w-full py-2.5 bg-slate-50 text-slate-600 rounded-xl text-xs font-bold hover:bg-slate-100 transition-colors">
                                                        Edit Permissions
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </motion.div>
                                )}

                                {activeTab === 'setup' && (
                                    <motion.div
                                        key="setup"
                                        initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                                        className="space-y-8"
                                    >
                                        <div className="flex justify-between items-center">
                                            <div>
                                                <h2 className="text-xl font-black text-slate-800">Dynamic Profile Fields</h2>
                                                <p className="text-sm text-slate-500 font-medium">Add custom data points to your employee profiles.</p>
                                            </div>
                                            <button
                                                onClick={() => setShowFieldModal(true)}
                                                className="flex items-center gap-2 bg-primary-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-primary-700 transition-all shadow-lg shadow-primary-600/20"
                                            >
                                                <PlusCircle size={18} /> Add Custom Field
                                            </button>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            {customFieldDefs.map(field => (
                                                <div key={field.id} className="bg-white border border-slate-200 rounded-2xl p-5 flex items-center justify-between group hover:border-primary-300 transition-all">
                                                    <div className="flex items-center gap-4">
                                                        <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center text-slate-400 group-hover:bg-primary-50 group-hover:text-primary-600 transition-colors">
                                                            <LayoutList size={24} />
                                                        </div>
                                                        <div>
                                                            <h4 className="font-bold text-slate-800">{field.label}</h4>
                                                            <div className="flex items-center gap-2 mt-0.5">
                                                                <span className="text-[10px] font-black uppercase text-slate-400 px-1.5 py-0.5 bg-slate-50 rounded border border-slate-100">{field.type}</span>
                                                                {field.is_required && <span className="text-[10px] font-black uppercase text-red-500">Required</span>}
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <button
                                                        onClick={async () => {
                                                            if (confirm('Delete this field? Data values will be lost.')) {
                                                                await api.delete(`/custom-fields/${field.id}`);
                                                                fetchData();
                                                            }
                                                        }}
                                                        className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all opacity-0 group-hover:opacity-100"
                                                    >
                                                        <Trash2 size={18} />
                                                    </button>
                                                </div>
                                            ))}
                                            {customFieldDefs.length === 0 && (
                                                <div className="col-span-full h-40 flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-3xl text-slate-400">
                                                    <p className="font-bold text-sm">No custom fields defined yet.</p>
                                                </div>
                                            )}
                                        </div>

                                        <div className="p-6 bg-slate-900 rounded-3xl text-white">
                                            <div className="flex items-start gap-4">
                                                <div className="p-3 bg-white/10 rounded-2xl">
                                                    <Key className="text-primary-400" size={24} />
                                                </div>
                                                <div>
                                                    <h4 className="text-lg font-bold">Every Field is Custom</h4>
                                                    <p className="text-slate-400 text-sm mt-1 max-w-lg">Your workforce management is fully dynamic. Any field you add here will automatically appear in your employee creation and edit forms.</p>
                                                </div>
                                            </div>
                                        </div>
                                    </motion.div>
                                )}
                            </>
                        )}
                    </AnimatePresence>
                </div>

                {/* Department Creation Modal */}
                {showDeptModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                            className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl"
                        >
                            <h3 className="text-2xl font-black text-slate-900 mb-2">New Department</h3>
                            <p className="text-slate-500 mb-6 font-medium">Create a high-level container for your teams.</p>
                            <form onSubmit={handleCreateDepartment} className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Name</label>
                                    <input
                                        type="text"
                                        required
                                        value={newDept.name}
                                        onChange={e => setNewDept({ ...newDept, name: e.target.value })}
                                        placeholder="e.g. Enterprise Sales"
                                        className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-all font-bold"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Description</label>
                                    <textarea
                                        value={newDept.description}
                                        onChange={e => setNewDept({ ...newDept, description: e.target.value })}
                                        placeholder="Brief description of this department's focus..."
                                        className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-all font-medium h-24 resize-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Department Head (Manager)</label>
                                    <select
                                        value={newDept.manager_id}
                                        onChange={e => setNewDept({ ...newDept, manager_id: e.target.value })}
                                        className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-all font-bold appearance-none cursor-pointer"
                                    >
                                        <option value="">Select Manager (Optional)</option>
                                        {employees.filter(e => e.role !== 'agent').map(emp => (
                                            <option key={emp.id} value={emp.id}>{emp.name} ({emp.role})</option>
                                        ))}
                                    </select>
                                </div>
                                <div className="flex gap-3 pt-4">
                                    <button
                                        type="button"
                                        onClick={() => setShowDeptModal(false)}
                                        className="flex-1 py-3.5 rounded-2xl font-bold text-slate-600 hover:bg-slate-100 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={isLoading}
                                        className="flex-1 py-3.5 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
                                    >
                                        {isLoading ? <Loader2 className="animate-spin" size={20} /> : 'Create Dept'}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
                {/* Employee Creation Modal */}
                {showEmpModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                            className="bg-white rounded-3xl p-8 w-full max-w-2xl shadow-2xl maxHeight-[90vh] overflow-y-auto"
                        >
                            <h3 className="text-2xl font-black text-slate-900 mb-2">Add New Employee</h3>
                            <p className="text-slate-500 mb-6 font-medium">Create a new user account and assign them to the hierarchy.</p>
                            <form onSubmit={handleCreateEmployee} className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Full Name</label>
                                        <input
                                            type="text" required
                                            value={newEmp.name}
                                            onChange={e => setNewEmp({ ...newEmp, name: e.target.value })}
                                            placeholder="John Doe"
                                            className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-all font-bold"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Email Address</label>
                                        <input
                                            type="email" required
                                            value={newEmp.email}
                                            onChange={e => setNewEmp({ ...newEmp, email: e.target.value })}
                                            placeholder="john@company.com"
                                            className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-all font-bold"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Password</label>
                                        <input
                                            type="password" required
                                            value={newEmp.password}
                                            onChange={e => setNewEmp({ ...newEmp, password: e.target.value })}
                                            placeholder="******"
                                            className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-all font-bold"
                                        />
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Role</label>
                                        <select
                                            value={newEmp.role}
                                            onChange={e => setNewEmp({ ...newEmp, role: e.target.value })}
                                            className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-all font-bold appearance-none capitalize"
                                        >
                                            <option value="agent">Agent (Employee)</option>
                                            <option value="manager">Manager (Team/Dept Head)</option>
                                            <option value="admin">Admin (Full Access)</option>
                                            {roles.filter(r => !['agent', 'manager', 'admin'].includes(r.name)).map(role => (
                                                <option key={role.id} value={role.name}>{role.name}</option>
                                            ))}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Department</label>
                                        <select
                                            value={newEmp.department_id}
                                            onChange={e => setNewEmp({ ...newEmp, department_id: e.target.value })}
                                            className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-all font-bold appearance-none"
                                        >
                                            <option value="">Select Department</option>
                                            {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Reporting To (Line Manager)</label>
                                        <select
                                            value={newEmp.line_manager_id}
                                            onChange={e => setNewEmp({ ...newEmp, line_manager_id: e.target.value })}
                                            className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-all font-bold appearance-none"
                                        >
                                            <option value="">Select Manager</option>
                                            {employees.filter(e => e.role !== 'agent').map(m => (
                                                <option key={m.id} value={m.id}>{m.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                {customFieldDefs.length > 0 && (
                                    <div className="col-span-full grid grid-cols-1 md:grid-cols-2 gap-6 pt-6 border-t border-slate-100">
                                        <h4 className="col-span-full text-sm font-black text-slate-400 uppercase tracking-widest -mb-2">Custom Profile Information</h4>
                                        {customFieldDefs.map(field => (
                                            <div key={field.id}>
                                                <label className="block text-xs font-bold text-slate-500 mb-2">{field.label} {field.is_required && <span className="text-red-500">*</span>}</label>
                                                {field.type === 'select' ? (
                                                    <select
                                                        required={field.is_required}
                                                        value={newEmp.custom_fields[field.id] || ''}
                                                        onChange={e => setNewEmp({ ...newEmp, custom_fields: { ...newEmp.custom_fields, [field.id]: e.target.value } })}
                                                        className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-all font-bold appearance-none"
                                                    >
                                                        <option value="">Select Option</option>
                                                        {field.options?.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                                                    </select>
                                                ) : (
                                                    <input
                                                        type={field.type}
                                                        required={field.is_required}
                                                        value={newEmp.custom_fields[field.id] || ''}
                                                        onChange={e => setNewEmp({ ...newEmp, custom_fields: { ...newEmp.custom_fields, [field.id]: e.target.value } })}
                                                        placeholder={`Enter ${field.label.toLowerCase()}...`}
                                                        className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-all font-bold"
                                                    />
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )}

                                <div className="col-span-full flex gap-3 pt-6 border-t border-slate-100 mt-2">
                                    <button
                                        type="button"
                                        onClick={() => setShowEmpModal(false)}
                                        className="flex-1 py-3.5 rounded-2xl font-bold text-slate-600 hover:bg-slate-100 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={isLoading}
                                        className="flex-2 py-3.5 bg-primary-600 text-white rounded-2xl font-bold hover:bg-primary-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-primary-600/20"
                                    >
                                        {isLoading ? <Loader2 className="animate-spin" size={20} /> : 'Create Employee Account'}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
                {/* Role Creation Modal */}
                {showRoleModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
                        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl">
                            <h3 className="text-2xl font-black text-slate-900 mb-2">Create Custom Role</h3>
                            <p className="text-slate-500 mb-6 font-medium">Define a new security role for your company.</p>
                            <form onSubmit={handleCreateRole} className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Role Name</label>
                                    <input
                                        type="text" required
                                        value={newRole.name}
                                        onChange={e => setNewRole({ ...newRole, name: e.target.value })}
                                        placeholder="e.g. Support Specialist"
                                        className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-all font-bold"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Base Permissions</label>
                                    <div className="max-h-40 overflow-y-auto space-y-2 p-4 bg-slate-50 rounded-2xl border border-slate-200">
                                        {allPermissions.map(perm => (
                                            <label key={perm.id} className="flex items-center gap-3 cursor-pointer group">
                                                <input
                                                    type="checkbox"
                                                    checked={newRole.permissions.includes(perm.name)}
                                                    onChange={e => {
                                                        const perms = e.target.checked
                                                            ? [...newRole.permissions, perm.name]
                                                            : newRole.permissions.filter(p => p !== perm.name);
                                                        setNewRole({ ...newRole, permissions: perms });
                                                    }}
                                                    className="w-4 h-4 rounded text-primary-600 focus:ring-primary-500"
                                                />
                                                <span className="text-sm font-bold text-slate-600 group-hover:text-slate-900 transition-colors uppercase tracking-tight">{perm.name}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                                <div className="flex gap-3 pt-4">
                                    <button type="button" onClick={() => setShowRoleModal(false)} className="flex-1 py-3.5 rounded-2xl font-bold text-slate-600 hover:bg-slate-100 transition-colors">Cancel</button>
                                    <button type="submit" className="flex-1 py-3.5 bg-slate-900 text-white rounded-2xl font-bold hover:bg-slate-800 transition-all">Create Role</button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}

                {/* Field Creation Modal */}
                {showFieldModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
                        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl">
                            <h3 className="text-2xl font-black text-slate-900 mb-2">New Custom Field</h3>
                            <p className="text-slate-500 mb-6 font-medium">Define a new data point for employee profiles.</p>
                            <form onSubmit={handleCreateField} className="space-y-4">
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Field Label</label>
                                    <input
                                        type="text" required
                                        value={newField.label}
                                        onChange={e => setNewField({ ...newField, label: e.target.value })}
                                        placeholder="e.g. Emergency Contact"
                                        className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-all font-bold"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest mb-2">Field Type</label>
                                    <select
                                        value={newField.type}
                                        onChange={e => setNewField({ ...newField, type: e.target.value })}
                                        className="w-full px-5 py-3.5 bg-slate-50 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-500/20 transition-all font-bold appearance-none"
                                    >
                                        <option value="text">Text (Single Line)</option>
                                        <option value="number">Number</option>
                                        <option value="date">Date</option>
                                        <option value="email">Email Address</option>
                                    </select>
                                </div>
                                <label className="flex items-center gap-3 cursor-pointer p-2 hover:bg-slate-50 rounded-xl transition-all">
                                    <input
                                        type="checkbox"
                                        checked={newField.is_required}
                                        onChange={e => setNewField({ ...newField, is_required: e.target.checked })}
                                        className="w-5 h-5 rounded-lg text-primary-600 focus:ring-primary-500"
                                    />
                                    <div className="text-sm">
                                        <div className="font-bold text-slate-800">Required Field</div>
                                        <div className="text-slate-400 text-xs font-medium">User must fill this before saving.</div>
                                    </div>
                                </label>
                                <div className="flex gap-3 pt-4">
                                    <button type="button" onClick={() => setShowFieldModal(false)} className="flex-1 py-3.5 rounded-2xl font-bold text-slate-600 hover:bg-slate-100 transition-colors">Cancel</button>
                                    <button type="submit" className="flex-1 py-3.5 bg-primary-600 text-white rounded-2xl font-bold hover:bg-primary-700 transition-all">Add Field</button>
                                </div>
                            </form>
                        </motion.div>
                    </div>
                )}
            </div>
        </WorkspaceLock>
    );
}

function DepartmentCard({ dept }) {
    return (
        <div className="bg-white border border-slate-200 rounded-2xl px-6 py-8 hover:border-primary-500/30 hover:shadow-xl hover:shadow-primary-500/5 transition-all group flex flex-col items-center relative overflow-hidden">
            <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center mb-6 group-hover:bg-primary-50 transition-colors">
                <Building2 className="text-slate-400 group-hover:text-primary-600 transition-colors" size={32} />
            </div>

            {dept.manager && (
                <div className="absolute top-4 right-4 bg-emerald-50 text-emerald-600 px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider border border-emerald-100">
                    Has Head
                </div>
            )}

            <h3 className="text-xl font-bold text-slate-800 mb-2">{dept.name}</h3>
            <div className="flex flex-col items-center gap-1 mb-4">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Department Head</span>
                <span className="text-sm font-bold text-slate-600">{dept.manager?.name || 'Unassigned'}</span>
            </div>

            <div className="flex items-center gap-4 text-slate-500 text-sm font-medium">
                <span className="flex items-center gap-1.5"><Users size={14} /> {dept.users_count || 0} Members</span>
                <span className="flex items-center gap-1.5"><Briefcase size={14} /> {dept.teams?.length || 0} Teams</span>
            </div>
            <button className="w-full mt-8 py-3 bg-slate-50 text-slate-600 rounded-xl text-sm font-bold hover:bg-slate-100 transition-colors flex items-center justify-center gap-2">
                Manage Department <ChevronRight size={16} />
            </button>
        </div>
    );
}

function EmployeeRow({ id, name, role, username, dept, reportsTo, waStatus, status, onManage }) {
    return (
        <tr className="hover:bg-slate-50/50 transition-colors group">
            <td className="px-6 py-5">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center font-bold text-slate-500">
                        {name?.charAt(0) || 'U'}
                    </div>
                    <div>
                        <div className="font-bold text-slate-800">{name}</div>
                        <div className="text-xs text-slate-500 font-medium capitalize">{role === 'owner' ? 'Company Owner' : role}</div>
                    </div>
                </div>
            </td>
            <td className="px-6 py-5">
                <div className="flex flex-col">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-tighter mb-1">{username || 'No Username'}</span>
                    <span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded text-[10px] font-black w-fit uppercase">{dept}</span>
                </div>
            </td>
            <td className="px-6 py-5">
                <div className="flex items-center gap-2 text-sm font-bold text-slate-600">
                    <Shield size={14} className="text-slate-400" />
                    {reportsTo}
                </div>
            </td>
            <td className="px-6 py-5">
                <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${status === 'online' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`}></span>
                    <span className="text-xs font-bold text-slate-600 capitalize">{status}</span>
                </div>
            </td>
            <td className="px-6 py-5 text-right">
                <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                        onClick={() => onManage(id)}
                        className="p-2 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-all" title="View Chats"
                    >
                        <Activity size={18} />
                    </button>
                    <button className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-all" title="Settings">
                        <Settings size={18} />
                    </button>
                    <button className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all" title="Remove">
                        <Trash2 size={18} />
                    </button>
                </div>
            </td>
        </tr>
    );
}
