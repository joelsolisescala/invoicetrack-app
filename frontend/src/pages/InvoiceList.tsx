import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';

interface Invoice {
  id: string;
  invoice_number: number;
  client_name: string;
  status: string;
  total: number;
  due_date: string;
  created_at: string;
}

const API_URL = import.meta.env.VITE_API_URL || '';

function InvoiceList() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchInvoices();
  }, []);

  // BUG #3: Memory leak - event listener without cleanup
  useEffect(() => {
    const handleResize = () => {
      console.log('Window resized:', window.innerWidth);
    };
    
    window.addEventListener('resize', handleResize);
    
    // BUG: Missing cleanup! This listener accumulates every time
    // the component re-renders or the user navigates back
    // Fix would be: return () => window.removeEventListener('resize', handleResize);
  });  // Also missing dependency array - runs on EVERY render

  const fetchInvoices = async () => {
    try {
      const url = search 
        ? `${API_URL}/api/invoices/search?q=${search}`
        : `${API_URL}/api/invoices`;
      const response = await fetch(url);
      const json = await response.json();
      setInvoices(json.data || []);
    } catch (error) {
      console.error('Error fetching invoices:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    fetchInvoices();
  };

  const statusColors: Record<string, string> = {
    pending: '#f39c12',
    sent: '#3498db',
    paid: '#27ae60',
    overdue: '#e74c3c',
    cancelled: '#95a5a6',
  };

  if (loading) return <div className="loading">Cargando facturas...</div>;

  return (
    <div className="invoice-list">
      <div className="page-header">
        <h1>Facturas</h1>
        <Link to="/invoices/new" className="btn btn-primary">+ Nueva Factura</Link>
      </div>

      <form className="search-form" onSubmit={handleSearch}>
        <input
          type="text"
          placeholder="Buscar por cliente, número o notas..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-input"
        />
        <button type="submit" className="btn">Buscar</button>
      </form>

      <table className="invoice-table">
        <thead>
          <tr>
            <th>#</th>
            <th>Cliente</th>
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
              <td>{invoice.client_name}</td>
              <td>
                <span 
                  className="status-badge" 
                  style={{ backgroundColor: statusColors[invoice.status] }}
                >
                  {invoice.status}
                </span>
              </td>
              <td>${Number(invoice.total).toLocaleString('es-CR', { minimumFractionDigits: 2 })}</td>
              <td>{invoice.due_date ? new Date(invoice.due_date).toLocaleDateString('es-CR') : '-'}</td>
              <td>
                <Link to={`/invoices/${invoice.id}`} className="btn btn-small">Ver</Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {invoices.length === 0 && (
        <div className="empty-state">No se encontraron facturas</div>
      )}
    </div>
  );
}

export default InvoiceList;
