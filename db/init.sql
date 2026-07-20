-- InvoiceTrack Database Schema
-- Workshop: Kiro IDE Governance & Adoption

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Clients table
CREATE TABLE clients (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  phone VARCHAR(50),
  address TEXT,
  tax_id VARCHAR(50),
  country VARCHAR(100) DEFAULT 'Costa Rica',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Invoices table
CREATE TABLE invoices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  invoice_number SERIAL UNIQUE,
  client_id UUID NOT NULL REFERENCES clients(id),
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'paid', 'overdue', 'cancelled')),
  subtotal DECIMAL(12, 2) NOT NULL DEFAULT 0,
  tax_rate DECIMAL(5, 2) NOT NULL DEFAULT 13.00,
  tax_amount DECIMAL(12, 2) NOT NULL DEFAULT 0,
  total DECIMAL(12, 2) NOT NULL DEFAULT 0,
  due_date DATE,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Invoice items table
CREATE TABLE invoice_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  invoice_id UUID NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
  description VARCHAR(500) NOT NULL,
  quantity DECIMAL(10, 2) NOT NULL DEFAULT 1,
  unit_price DECIMAL(12, 2) NOT NULL,
  amount DECIMAL(12, 2) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Seed data: Clients
INSERT INTO clients (name, email, phone, address, tax_id, country) VALUES
  ('Acme Corporation', 'billing@acme.com', '+506 2222-3333', 'San José, Costa Rica', '3-101-123456', 'Costa Rica'),
  ('TechStart Labs', 'finance@techstart.io', '+506 2444-5555', 'Heredia, Costa Rica', '3-101-789012', 'Costa Rica'),
  ('Global Services SA', 'admin@globalservices.cr', '+506 2666-7777', 'Cartago, Costa Rica', '3-101-345678', 'Costa Rica'),
  ('Innovate Digital', 'pagos@innovate.cr', '+506 2888-9999', 'Alajuela, Costa Rica', '3-101-901234', 'Costa Rica'),
  ('NuevoCliente SA', 'info@nuevocliente.cr', '+506 2111-0000', 'Limón, Costa Rica', '3-101-567890', 'Costa Rica');

-- Seed data: Invoices
INSERT INTO invoices (client_id, status, subtotal, tax_rate, tax_amount, total, due_date, notes) VALUES
  ((SELECT id FROM clients WHERE email = 'billing@acme.com'), 'paid', 5000.00, 13.00, 650.00, 5650.00, '2025-06-15', 'Desarrollo de módulo de reportes'),
  ((SELECT id FROM clients WHERE email = 'billing@acme.com'), 'pending', 3200.00, 13.00, 416.00, 3616.00, '2025-08-01', 'Mantenimiento mensual julio'),
  ((SELECT id FROM clients WHERE email = 'finance@techstart.io'), 'sent', 8500.00, 13.00, 1105.00, 9605.00, '2025-07-20', 'Consultoría de arquitectura cloud'),
  ((SELECT id FROM clients WHERE email = 'admin@globalservices.cr'), 'overdue', 2100.00, 13.00, 273.00, 2373.00, '2025-06-01', 'Soporte técnico Q2'),
  ((SELECT id FROM clients WHERE email = 'pagos@innovate.cr'), 'pending', 12000.00, 13.00, 1560.00, 13560.00, '2025-08-15', 'Desarrollo de plataforma e-commerce');

-- Seed data: Invoice items
INSERT INTO invoice_items (invoice_id, description, quantity, unit_price, amount) VALUES
  ((SELECT id FROM invoices WHERE notes = 'Desarrollo de módulo de reportes'), 'Diseño de reportes', 40, 75.00, 3000.00),
  ((SELECT id FROM invoices WHERE notes = 'Desarrollo de módulo de reportes'), 'Implementación backend', 20, 100.00, 2000.00),
  ((SELECT id FROM invoices WHERE notes = 'Mantenimiento mensual julio'), 'Horas de soporte', 32, 100.00, 3200.00),
  ((SELECT id FROM invoices WHERE notes = 'Consultoría de arquitectura cloud'), 'Consultoría AWS', 50, 150.00, 7500.00),
  ((SELECT id FROM invoices WHERE notes = 'Consultoría de arquitectura cloud'), 'Documentación', 10, 100.00, 1000.00),
  ((SELECT id FROM invoices WHERE notes = 'Soporte técnico Q2'), 'Soporte remoto', 21, 100.00, 2100.00),
  ((SELECT id FROM invoices WHERE notes = 'Desarrollo de plataforma e-commerce'), 'Desarrollo frontend', 60, 100.00, 6000.00),
  ((SELECT id FROM invoices WHERE notes = 'Desarrollo de plataforma e-commerce'), 'Desarrollo backend', 40, 120.00, 4800.00),
  ((SELECT id FROM invoices WHERE notes = 'Desarrollo de plataforma e-commerce'), 'Deploy e infraestructura', 10, 120.00, 1200.00);
