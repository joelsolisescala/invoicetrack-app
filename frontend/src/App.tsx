import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import InvoiceList from './pages/InvoiceList';
import InvoiceDetail from './pages/InvoiceDetail';
import Dashboard from './pages/Dashboard';
import ClientList from './pages/ClientList';
import ClientInvoices from './pages/ClientInvoices';

function App() {
  return (
    <BrowserRouter>
      <div className="app">
        <nav className="navbar">
          <div className="navbar-brand">
            <Link to="/">InvoiceTrack</Link>
          </div>
          <ul className="navbar-links">
            <li><Link to="/">Dashboard</Link></li>
            <li><Link to="/invoices">Facturas</Link></li>
            <li><Link to="/clients">Clientes</Link></li>
          </ul>
        </nav>
        <main className="container">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/invoices" element={<InvoiceList />} />
            <Route path="/invoices/:id" element={<InvoiceDetail />} />
            <Route path="/clients" element={<ClientList />} />
            <Route path="/clients/:clientId/invoices" element={<ClientInvoices />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
