import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { reportService } from '../../services/reportService';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { ErrorMessage } from '../../components/ErrorMessage';
import { Users, Building2, Ticket, AlertTriangle, Clock, CheckCircle } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';

export const AdminDashboard: React.FC = () => {
  const { data: statsRes, isLoading, error } = useQuery({
    queryKey: ['adminDashboardStats'],
    queryFn: () => reportService.getDashboardStats(),
  });

  if (isLoading) return <LoadingSpinner label="Compiling system stats..." />;
  if (error) {
    return (
      <ErrorMessage 
        message="An error occurred while compiling system metrics. Please ensure you are logged in as an ADMIN/SUPER_ADMIN." 
      />
    );
  }

  const stats = statsRes?.data;
  if (!stats) return null;

  // Process department statistics for chart
  const deptChartData = Object.entries(stats.ticketsByDepartment || {}).map(([name, count]) => ({
    name,
    tickets: count,
  }));

  // Process status distribution for pie chart
  const statusColors = {
    CREATED: '#3b82f6',
    ASSIGNED: '#6366f1',
    ACCEPTED: '#ec4899',
    IN_PROGRESS: '#8b5cf6',
    PENDING_USER: '#f59e0b',
    RESOLVED: '#10b981',
    CLOSED: '#64748b',
  };

  const statusChartData = Object.entries(stats.ticketsByStatus || {}).map(([name, count]) => ({
    name,
    value: count,
    color: statusColors[name as keyof typeof statusColors] || '#6366f1',
  }));

  // Process staff workload
  const workloadChartData = Object.entries(stats.staffWorkload || {}).map(([name, count]) => ({
    name,
    tickets: count,
  }));

  // Process SLA Breach rates
  const slaChartData = Object.entries(stats.departmentSlaBreachRates || {}).map(([name, rate]) => ({
    name,
    rate,
  }));

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Admin Command Center</h1>
        <p className="text-sm text-slate-500 mt-1">ITSM engine analytics, service level compliance rates, and system assets overview.</p>
      </div>

      {/* Summary Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-5">
        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm flex items-center space-x-4">
          <div className="p-2.5 bg-blue-50 text-blue-600 rounded-lg">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Users</p>
            <p className="text-xl font-bold text-slate-800 mt-0.5">{stats.totalUsers}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm flex items-center space-x-4">
          <div className="p-2.5 bg-purple-50 text-purple-600 rounded-lg">
            <Building2 className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Departments</p>
            <p className="text-xl font-bold text-slate-800 mt-0.5">{stats.totalDepartments}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm flex items-center space-x-4">
          <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-lg">
            <Ticket className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Tickets</p>
            <p className="text-xl font-bold text-slate-800 mt-0.5">{stats.totalTickets}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm flex items-center space-x-4">
          <div className="p-2.5 bg-yellow-50 text-yellow-600 rounded-lg">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active SLA Tasks</p>
            <p className="text-xl font-bold text-slate-800 mt-0.5">{stats.pendingTickets}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm flex items-center space-x-4">
          <div className="p-2.5 bg-red-50 text-red-600 rounded-lg">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">SLA Breaches</p>
            <p className="text-xl font-bold text-slate-800 mt-0.5 text-red-600">{stats.slaBreaches}</p>
          </div>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-100 shadow-sm flex items-center space-x-4">
          <div className="p-2.5 bg-green-50 text-green-600 rounded-lg">
            <CheckCircle className="w-5 h-5" />
          </div>
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Avg Resolve Time</p>
            <p className="text-xl font-bold text-slate-800 mt-0.5">{stats.averageResolutionTimeHours} hrs</p>
          </div>
        </div>
      </div>

      {/* Charts Sections */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Ticket distribution chart */}
        <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-800">Tickets by Department</h3>
            <p className="text-xs text-slate-400">Comparing active service ticket volume.</p>
          </div>

          <div className="h-64 w-full">
            {deptChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={deptChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="tickets" fill="#4f46e5" radius={[4, 4, 0, 0]} barSize={30} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 text-sm italic">
                No department distribution data available.
              </div>
            )}
          </div>
        </div>

        {/* SLA Breach rate chart */}
        <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-800">Department SLA Breach Rate</h3>
            <p className="text-xs text-slate-400">Compliance failure percentages across operating departments.</p>
          </div>

          <div className="h-64 w-full">
            {slaChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={slaChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} unit="%" />
                  <Tooltip />
                  <Bar dataKey="rate" fill="#ef4444" radius={[4, 4, 0, 0]} barSize={30} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 text-sm italic">
                No SLA breach statistics available.
              </div>
            )}
          </div>
        </div>

        {/* Status distribution chart */}
        <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-800">Tickets Status Distribution</h3>
            <p className="text-xs text-slate-400">Current active states of all campus tickets.</p>
          </div>

          <div className="flex-1 h-64 w-full flex items-center justify-center pt-4">
            {statusChartData.length > 0 ? (
              <div className="w-full h-full flex flex-col md:flex-row items-center justify-around">
                <div className="w-48 h-48">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={statusChartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={70}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {statusChartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs md:pl-4">
                  {statusChartData.map((item) => (
                    <div key={item.name} className="flex items-center space-x-2">
                      <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
                      <span className="font-semibold text-slate-700">{item.name}:</span>
                      <span className="text-slate-500">{item.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-slate-400 text-sm italic">No status distribution data.</div>
            )}
          </div>
        </div>

        {/* Staff workload chart */}
        <div className="bg-white p-6 rounded-xl border border-slate-100 shadow-sm space-y-4">
          <div>
            <h3 className="text-base font-bold text-slate-800">Support Staff Workloads</h3>
            <p className="text-xs text-slate-400">Tickets currently assigned per IT/Facilities engineer.</p>
          </div>

          <div className="h-64 w-full">
            {workloadChartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={workloadChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                  <Tooltip />
                  <Bar dataKey="tickets" fill="#10b981" radius={[4, 4, 0, 0]} barSize={30} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 text-sm italic">
                No active staff assignments.
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
export default AdminDashboard;
