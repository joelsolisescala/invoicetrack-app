import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';

interface Invoice {
  id: string;
  invoice_number: number;
  client_name: string;
  status: string;
  total: number;
  due_date: string;
}

interface ClientSummary {
  client: string;
  totalAmount: number;
  lastInvoiceDate: string;
  count: number;
}

const API_URL = import.meta.env.VITE_API_URL || '';

function ClientInvoices() {
  const { clientId } = useParams<{ clientId: string }>();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [summary, setSummary] = useState<ClientSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchClientInvoices = async () => {
      try {
        const response = await fetch(`${API_URL}/api/invoices/by-client/${clientId}`);
        if (!response.ok) {
          const errData = await response.json();
          throw new Error(errData.message || 'Error al cargar facturas del cliente');
        }
        const data = await response.json();
        setInvoices(data.data || []);
        setSummary(data.summary || null);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchClientInvoices();
  }, [clientId]);

  if (loading) return <div className="loading">Cargando facturas del cliente...</div>;
  
  if (error) {
    return (
      <div className="error-page">
        <h1>Error</h1>
        <p className="error-message">{error}</p>
        <Link to="/clients" className="btn">Volver a clientes</Link>
      </div>
    );
  }

  return (
    <div className="client-invoices">
      <div className="page-header">
        <Link to="/clients" className="btn">&larr; Volver</Link>
        <h1>Facturas del cliente</h1>
      </div>

      {summary && (
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-value">{summary.client}</div>
            <div className="stat-label">Cliente</div>
          </div>
          <div className="stat-card stat-success">
            <div className="stat-value">${summary.totalAmount.toLocaleString('es-SV', { minimumFractionDigits: 2 })}</div>
            <div className="stat-label">Total facturado</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{summary.count}</div>
            <div className="stat-label">Facturas</div>
          </div>
        </div>
      )}

      <table className="invoice-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Estado</th>
            <th>Total</th>
            <th>Vencimiento</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {invoices.map((invoice) => (
            <tr key={invoice.id}>
              <td>{invoice.invoice_number}</td>
              <td><span className="status-badge">{invoice.status}</span></td>
              <td>${Number(invoice.total).toLocaleString('es-SV', { minimumFractionDigits: 2 })}</td>
              <td>{invoice.due_date ? new Date(invoice.due_date).toLocaleDateString('es-SV') : '-'}</td>
              <td><Link to={`/invoices/${invoice.id}`} className="btn btn-small">Ver</Link></td>
            </tr>
          ))}
        </tbody>
      </table>

      {invoices.length === 0 && !error && (
        <div className="empty-state">Este cliente no tiene facturas</div>
      )}
    </div>
  );
}

export default ClientInvoices;
