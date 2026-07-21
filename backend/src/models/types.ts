// Domain types for InvoiceTrack

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  address: string | null;
  tax_id: string | null;
  country: string;
  created_at: Date;
  updated_at: Date;
}

export interface Invoice {
  id: string;
  invoice_number: number;
  client_id: string;
  status: InvoiceStatus;
  subtotal: number;
  tax_rate: number;
  tax_amount: number;
  total: number;
  due_date: string | null;
  notes: string | null;
  created_at: Date;
  updated_at: Date;
}

export type InvoiceStatus = 'pending' | 'sent' | 'paid' | 'overdue' | 'cancelled';

export interface InvoiceItem {
  id: string;
  invoice_id: string;
  description: string;
  quantity: number;
  unit_price: number;
  amount: number;
  created_at: Date;
}

// Input types for creation

export interface CreateClientInput {
  name: string;
  email: string;
  phone?: string;
  address?: string;
  tax_id?: string;
  country?: string;
}

export interface CreateInvoiceInput {
  client_id: string;
  items: CreateInvoiceItemInput[];
  notes?: string;
  due_date?: string;
  tax_rate?: number;
}

export interface CreateInvoiceItemInput {
  description: string;
  quantity: number;
  unit_price: number;
}

// Response types

export interface InvoiceWithClient extends Invoice {
  client_name: string;
  client_email: string;
}

export interface InvoiceDetail extends Invoice {
  client_name: string;
  client_email: string;
  client_phone: string | null;
  client_address: string | null;
  client_tax_id: string | null;
  items: InvoiceItem[];
}

export interface ListResponse<T> {
  data: T[];
  total: number;
}
