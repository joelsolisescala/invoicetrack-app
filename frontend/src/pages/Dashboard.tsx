import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

interface DashboardStats {
  total_invoices: number;
  total_revenue: number;
  pending_amount: number;
  overdue_count: number;
}

const API_URL = import.meta.env.VITE_API_URL || '';

function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch(`${API_URL}/api/invoices`);
        const json = await response.json();
        const invoices = json.data || [];

        const calculated: DashboardStats = {
          total_invoices: invoices.length,
          total_revenue: invoices
            .filter((i: any) => i.status === 'paid')
            .reduce((sum: number, i: any) => sum + Number(i.total), 0),
          pending_amount: invoices
            .filter((i: any) => i.status === 'pending' || i.status === 'sent')
            .reduce((sum: number, i: any) => sum + Number(i.total), 0),
          overdue_count: invoices.filter((i: any) => i.status === 'overdue').length,
        };

        setStats(calculated);
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  if (loading) return <div className="loading">Cargando dashboard...</div>;
  if (!stats) return <div className="error">Error al cargar estadísticas</div>;

  return (
    <div className="dashboard">
      <h1>Dashboard</h1>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{stats.total_invoices}</div>
          <div className="stat-label">Total Facturas</div>
        </div>
        <div className="stat-card stat-success">
          <div className="stat-value">
            ${stats.total_revenue.toLocaleString('es-CR', { minimumFractionDigits: 2 })}
          </div>
          <div className="stat-label">Ingresos (pagadas)</div>
        </div>
        <div className="stat-card stat-warning">
          <div className="stat-value">
            ${stats.pending_amount.toLocaleString('es-CR', { minimumFractionDigits: 2 })}
          </div>
          <div className="stat-label">Pendiente de cobro</div>
        </div>
        <div className="stat-card stat-danger">
          <div className="stat-value">{stats.overdue_count}</div>
          <div className="stat-label">Facturas vencidas</div>
        </div>
      </div>

      <div className="quick-actions">
        <h2>Acciones rápidas</h2>
        <Link to="/invoices" className="btn">Ver todas las facturas</Link>
      </div>
    </div>
  );
}

export default Dashboard;
