import { useEffect, useState } from 'react';
import api from '../services/api';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Users, ShoppingCart, DollarSign } from 'lucide-react';
import PivotDashboard from '../components/dashboard/PivotDashboard';
import { ErrorBoundary } from '../components/ErrorBoundary';

interface DashboardStats {
  totalCustomers: number;
  totalOrders: number;
  totalRevenue: number;
  ordersByStatus: { name: string; value: number }[];
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#6366f1'];

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get('/dashboard/stats');
        setStats(response.data);
      } catch (error) {
        console.error('Error fetching stats:', error);
      }
    };
    fetchStats();
  }, []);

  return (
    <div>
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900">Dashboard Overview</h2>
        <p className="text-gray-500 mt-1">Welcome back, analyze your business statistics here.</p>
      </div>

      {!stats ? (
        <div className="text-center py-10 mt-10"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600 mx-auto"></div></div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between hover:shadow-md transition-shadow group">
              <div>
                <h3 className="text-gray-500 text-sm font-bold tracking-wide uppercase mb-1">Total Customers</h3>
                <p className="text-3xl font-extrabold text-gray-900 group-hover:text-blue-600 transition-colors">{stats.totalCustomers.toLocaleString()}</p>
              </div>
              <div className="h-14 w-14 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center">
                <Users size={28} />
              </div>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between hover:shadow-md transition-shadow group">
              <div>
                <h3 className="text-gray-500 text-sm font-bold tracking-wide uppercase mb-1">Total Orders</h3>
                <p className="text-3xl font-extrabold text-gray-900 group-hover:text-emerald-600 transition-colors">{stats.totalOrders.toLocaleString()}</p>
              </div>
              <div className="h-14 w-14 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center">
                <ShoppingCart size={28} />
              </div>
            </div>
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between hover:shadow-md transition-shadow group">
              <div>
                <h3 className="text-gray-500 text-sm font-bold tracking-wide uppercase mb-1">Total Revenue</h3>
                <p className="text-3xl font-extrabold text-gray-900 group-hover:text-indigo-600 transition-colors">
                  ${stats.totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
              </div>
              <div className="h-14 w-14 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center">
                <DollarSign size={28} />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 min-h-[400px] flex flex-col">
              <h3 className="text-lg font-bold text-gray-900 mb-6">Orders by Status</h3>
              <div className="flex-1 flex items-center justify-center">
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={stats.ordersByStatus}
                      cx="50%"
                      cy="50%"
                      innerRadius={70}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                      label
                    >
                      {stats.ordersByStatus.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => [`${value} Orders`, 'Count']} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
            
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 flex flex-col text-gray-800 col-span-2">
              <h3 className="text-lg font-bold text-gray-900 mb-6">Advanced Pivot Table</h3>
              <div className="flex-1 w-full overflow-x-auto min-h-[400px]">
                <ErrorBoundary>
                  <PivotDashboard />
                </ErrorBoundary>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
