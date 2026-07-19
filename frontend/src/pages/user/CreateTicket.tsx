import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { departmentService } from '../../services/departmentService';
import { issueCategoryService } from '../../services/issueCategoryService';
import { ticketService } from '../../services/ticketService';
import { assetService } from '../../services/assetService';
import { useAuth } from '../../context/AuthContext';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { ArrowLeft, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';

export const CreateTicket: React.FC = () => {
  const navigate = useNavigate();
  const { role } = useAuth();

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<string>('MEDIUM');
  const [userId, setUserId] = useState<string>('1'); // fallback user id
  const [departmentId, setDepartmentId] = useState<string>('');
  const [issueCategoryId, setIssueCategoryId] = useState<string>('');
  const [assignedStaffId, setAssignedStaffId] = useState<string>('');
  const [assetId, setAssetId] = useState<string>('');
  
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Fetch departments
  const { data: deptRes, error: deptError } = useQuery({
    queryKey: ['departments'],
    queryFn: () => departmentService.getAll(),
    retry: false,
  });

  // Fetch categories
  const { data: catRes, error: catError } = useQuery({
    queryKey: ['categories'],
    queryFn: () => issueCategoryService.getAll(),
    retry: false,
  });

  // Fetch assets
  const { data: assetsRes } = useQuery({
    queryKey: ['assets'],
    queryFn: () => assetService.getAllAssets(),
    retry: false,
  });

  const departments = deptRes?.data || [];
  const categories = catRes?.data || [];
  const assets = assetsRes?.data || [];

  const isRoleRestricted = !!deptError || !!catError;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description || !departmentId || !issueCategoryId || !userId) {
      setErrorMsg('Please fill in all required fields.');
      return;
    }

    setErrorMsg(null);
    setSuccessMsg(null);
    setSubmitting(true);

    try {
      const payload = {
        title,
        description,
        priority,
        userId: Number(userId),
        departmentId: Number(departmentId),
        issueCategoryId: Number(issueCategoryId),
        assignedStaffId: assignedStaffId ? Number(assignedStaffId) : null,
        assetId: assetId ? Number(assetId) : null,
      };

      await ticketService.create(payload);
      setSuccessMsg('Ticket created successfully!');
      setTimeout(() => {
        if (role === 'ADMIN' || role === 'SUPER_ADMIN') {
          navigate('/admin/tickets');
        } else {
          navigate('/user/dashboard');
        }
      }, 1500);
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.response?.data?.message || 'Failed to create ticket. Verify the IDs and your role permissions.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div className="flex items-center space-x-2">
        <Link to={role === 'ADMIN' || role === 'SUPER_ADMIN' ? '/admin/tickets' : '/user/dashboard'} className="text-slate-500 hover:text-slate-800">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <h1 className="text-2xl font-bold text-slate-800">Create Support Ticket</h1>
      </div>

      {isRoleRestricted && (
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start space-x-3 text-amber-800 text-sm">
          <AlertTriangle className="w-5 h-5 flex-shrink-0 text-amber-500 mt-0.5" />
          <div>
            <p className="font-semibold">Backend Role Restriction Notice</p>
            <p className="mt-0.5 text-xs text-amber-700">
              The backend restricts fetching department/category lists to ADMIN users. Since you are logged in as {role}, list loading failed. You can manually enter the database IDs of your department and issue category below.
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm space-y-6">
        {successMsg && (
          <div className="p-4 bg-green-50 border border-green-200 text-green-800 text-sm rounded-lg">
            {successMsg}
          </div>
        )}

        {errorMsg && (
          <div className="p-4 bg-red-50 border border-red-200 text-red-800 text-sm rounded-lg">
            {errorMsg}
          </div>
        )}

        {/* User ID Field */}
        <div>
          <label className="block text-sm font-medium text-slate-700">User ID (Requester)</label>
          <input
            type="number"
            required
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="e.g. 1"
          />
        </div>

        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-slate-700">Ticket Title</label>
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="Brief summary of the issue"
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-slate-700">Description</label>
          <textarea
            required
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
            placeholder="Describe the problem in detail"
          />
        </div>

        {/* Priority */}
        <div>
          <label className="block text-sm font-medium text-slate-700">Priority</label>
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 bg-white"
          >
            <option value="LOW">LOW</option>
            <option value="MEDIUM">MEDIUM</option>
            <option value="HIGH">HIGH</option>
            <option value="CRITICAL">CRITICAL</option>
          </select>
        </div>

        {/* Department ID */}
        <div>
          <label className="block text-sm font-medium text-slate-700">Department</label>
          {deptError ? (
            <input
              type="number"
              required
              placeholder="Enter Department ID (e.g. 1)"
              value={departmentId}
              onChange={(e) => setDepartmentId(e.target.value)}
              className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-indigo-500"
            />
          ) : (
            <select
              required
              value={departmentId}
              onChange={(e) => setDepartmentId(e.target.value)}
              className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 bg-white"
            >
              <option value="">Select a Department</option>
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Issue Category ID */}
        <div>
          <label className="block text-sm font-medium text-slate-700">Issue Category</label>
          {catError ? (
            <input
              type="number"
              required
              placeholder="Enter Category ID (e.g. 1)"
              value={issueCategoryId}
              onChange={(e) => setIssueCategoryId(e.target.value)}
              className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-indigo-500"
            />
          ) : (
            <select
              required
              value={issueCategoryId}
              onChange={(e) => setIssueCategoryId(e.target.value)}
              className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 bg-white"
            >
              <option value="">Select a Category</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Optional Linked Asset */}
        <div>
          <label className="block text-sm font-medium text-slate-700">Link Asset (Optional)</label>
          <select
            value={assetId}
            onChange={(e) => setAssetId(e.target.value)}
            className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 bg-white"
          >
            <option value="">Select an Asset</option>
            {assets.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name} ({a.assetTag})
              </option>
            ))}
          </select>
        </div>

        {/* Optional Assigned Staff ID (Mostly for Admin view but required optionally) */}
        <div>
          <label className="block text-sm font-medium text-slate-700">Assigned Staff ID (Optional)</label>
          <input
            type="number"
            placeholder="Staff ID (leave blank if none)"
            value={assignedStaffId}
            onChange={(e) => setAssignedStaffId(e.target.value)}
            className="mt-1 w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-indigo-500"
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 transition-all"
        >
          {submitting ? 'Submitting...' : 'Submit Support Request'}
        </button>
      </form>
    </div>
  );
};
export default CreateTicket;
