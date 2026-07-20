import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';

interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unit_price: number;
  amount: number;
}

interface InvoiceData {
  id: string;
  invoice_number: number;
  client_name: string;
  client_email: string;
  client_phone: string;
  client_address: string;
  client_tax_id: string;
  status: string;
  subtotal: number;
  tax_rate: number;
  tax_amount: number;
  total: number;
  due_date: string;
  notes: string;
  items: InvoiceItem[];
  created_at: string;
}

const API_URL = import.meta.env.VITE_API_URL || '';

function InvoiceDetail() {
  const { id } = useParams<{ id: string }>();
  const [invoice, setInvoice] = useState<InvoiceData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInvoice = async () => {
      try {
        const response = await fetch(`${API_URL}/api/invoices/${id}`);
        if (!response.ok) throw new Error('Invoice not found');
        const data = await response.json();
        setInvoice(data);
      } catch (error) {
        console.error('Error:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchInvoice();
  }, [id]);

  if (loading) return <div className="loading">Cargando...</div>;
  if (!invoice) return <div className="error">Factura no encontrada</div>;

  return (
    <div className="invoice-detail">
      <div className="page-header">
        <Link to="/invoices" className="btn">&larr; Volver</Link>
        <h1>Factura #{invoice.invoice_number}</h1>
        <span className={`status-badge status-${invoice.status}`}>{invoice.status}</span>
      </div>

      <div className="invoice-grid">
        <div className="invoice-section">
          <h3>Cliente</h3>
          <p><strong>{invoice.client_name}</strong></p>
          <p>{invoice.client_email}</p>
          <p>{invoice.client_phone}</p>
          <p>{invoice.client_address}</p>
          <p>ID Fiscal: {invoice.client_tax_id}</p>
        </div>

        <div className="invoice-section">
          <h3>Detalles</h3>
          <p>Fecha: {new Date(invoice.created_at).toLocaleDateString('es-CR')}</p>
          <p>Vencimiento: {invoice.due_date ? new Date(invoice.due_date).toLocaleDateString('es-CR') : 'Sin definir'}</p>
          {invoice.notes && <p>Notas: {invoice.notes}</p>}
        </div>
      </div>

      <table className="invoice-table">
        <thead>
          <tr>
            <th>Descripción</th>
            <th>Cantidad</th>
            <th>Precio unitario</th>
            <th>Monto</th>
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((item) => (
            <tr key={item.id}>
              <td>{item.description}</td>
              <td>{item.quantity}</td>
              <td>${Number(item.unit_price).toLocaleString('es-CR', { minimumFractionDigits: 2 })}</td>
              <td>${Number(item.amount).toLocaleString('es-CR', { minimumFractionDigits: 2 })}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="invoice-totals">
        <div className="total-row">
          <span>Subtotal:</span>
          <span>${Number(invoice.subtotal).toLocaleString('es-CR', { minimumFractionDigits: 2 })}</span>
        </div>
        <div className="total-row">
          <span>IVA ({invoice.tax_rate}%):</span>
          <span>${Number(invoice.tax_amount).toLocaleString('es-CR', { minimumFractionDigits: 2 })}</span>
        </div>
        <div className="total-row total-final">
          <span>Total:</span>
          <span>${Number(invoice.total).toLocaleString('es-CR', { minimumFractionDigits: 2 })}</span>
        </div>
      </div>
    </div>
  );
}

export default InvoiceDetail;
