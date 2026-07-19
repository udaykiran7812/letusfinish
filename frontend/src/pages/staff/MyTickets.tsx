import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { ticketService } from '../../services/ticketService';
import { LoadingSpinner } from '../../components/LoadingSpinner';
import { ErrorMessage } from '../../components/ErrorMessage';
import { DataTable } from '../../components/DataTable';
import { Link } from 'react-router-dom';

export const StaffMyTickets: React.FC = () => {
  const { data: response, isLoading, error, refetch } = useQuery({
    queryKey: ['tickets'],
    queryFn: () => ticketService.getAll(),
  });

  if (isLoading) return <LoadingSpinner label="Loading tickets..." />;
  if (error) return <ErrorMessage message={(error as any).response?.data?.message || error.message} onRetry={refetch} />;

  const tickets = response?.data || [];

  const columns = [
    { key: 'id', label: 'ID', sortable: true },
    { key: 'title', label: 'Title', sortable: true },
    { key: 'userName', label: 'Requested By', sortable: true },
    { key: 'departmentName', label: 'Department', sortable: true },
    {
      key: 'priority',
      label: 'Priority',
      sortable: true,
      render: (val: string) => {
        const colors: Record<string, string> = {
          LOW: 'bg-green-50 text-green-700 border-green-200',
          MEDIUM: 'bg-yellow-50 text-yellow-700 border-yellow-200',
          HIGH: 'bg-red-50 text-red-700 border-red-200',
        };
        return (
          <span className={`px-2 py-1 rounded text-xs font-semibold border ${colors[val] || 'bg-slate-50'}`}>
            {val}
          </span>
        );
      },
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (val: string) => {
        const colors: Record<string, string> = {
          OPEN: 'bg-blue-50 text-blue-700 border-blue-200',
          IN_PROGRESS: 'bg-indigo-50 text-indigo-700 border-indigo-200',
          RESOLVED: 'bg-green-50 text-green-700 border-green-200',
          CLOSED: 'bg-slate-50 text-slate-700 border-slate-200',
        };
        return (
          <span className={`px-2 py-1 rounded text-xs font-semibold border ${colors[val] || 'bg-slate-50'}`}>
            {val}
          </span>
        );
      },
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_: any, row: any) => (
        <Link
          to={`/staff/tickets/${row.id}`}
          className="text-xs font-semibold text-indigo-600 hover:text-indigo-900 transition-colors"
        >
          Manage
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">My Assigned Tasks</h1>
        <p className="text-sm text-slate-500 mt-1">Review list of tickets that you are currently handling.</p>
      </div>

      <DataTable
        columns={columns}
        data={tickets}
        searchPlaceholder="Search tickets..."
        searchKeys={['title', 'userName', 'departmentName']}
      />
    </div>
  );
};
export default StaffMyTickets;
