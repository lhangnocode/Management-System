import { useEffect, useState } from 'react';
import PivotTableUIModule from 'react-pivottable/PivotTableUI';
import 'react-pivottable/pivottable.css';
import api from '../../services/api';
import { Box } from 'lucide-react';

const PivotTableUI = PivotTableUIModule.default || PivotTableUIModule;

export default function PivotDashboard() {
  const [data, setData] = useState<any[]>([]);
  const [state, setState] = useState<any>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await api.get('/dashboard/pivot-data');
        setData(response.data);
      } catch (err) {
        console.error('Lỗi khi tải dữ liệu Pivot:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-10 h-full text-slate-500">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600 mb-4"></div>
        <span>Đang phân tích dữ liệu Pivot...</span>
      </div>
    );
  }

  if (data.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-10 h-full text-slate-400">
        <Box size={40} className="mb-3 opacity-50" />
        <p>Không có dữ liệu để lập báo cáo.</p>
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto text-sm">
      <PivotTableUI
        data={data}
        onChange={(s: any) => setState(s)}
        {...state}
        // Cấu hình mặc định khi load lên kéo thả sẵn
        rows={['Category']}
        cols={['Year', 'Status']}
        vals={['Total']}
        aggregatorName={'Sum'}
      />
    </div>
  );
}