import { Router } from 'express';
import pool from '../db/connection';

const router = Router();

// GET /api/invoices - List all invoices
router.get('/', async (req, res, next) => {
  try {
    const result = await pool.query(`
      SELECT i.*, c.name as client_name, c.email as client_email
      FROM invoices i
      JOIN clients c ON i.client_id = c.id
      ORDER BY i.created_at DESC
    `);
    const invoices = result.rows;
    res.json({ 
      data: invoices, 
      total: invoices.length 
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/invoices/by-client/:clientId - Get invoices for a specific client
router.get('/by-client/:clientId', async (req, res, next) => {
  try {
    const { clientId } = req.params;
    
    const result = await pool.query(
      `SELECT i.*, c.name as client_name
       FROM invoices i
       JOIN clients c ON i.client_id = c.id
       WHERE i.client_id = $1
       ORDER BY i.created_at DESC`,
      [clientId]
    );

    const invoices = result.rows;
    
    // BUG #1: Crashes when a client has no invoices
    // Tries to access properties on the first element without checking if array is empty
    const summary = {
      client: invoices[0].client_name,        // TypeError if no invoices!
      totalAmount: invoices.reduce((sum, inv) => sum + Number(inv.total), 0),
      lastInvoiceDate: invoices[0].created_at, // TypeError if no invoices!
      count: invoices.length,
    };

    res.json({ data: invoices, summary });
  } catch (error) {
    next(error);
  }
});

// GET /api/invoices/search - Search invoices
router.get('/search', async (req, res, next) => {
  try {
    const { q } = req.query;
    
    // BUG #2: SQL INJECTION - string interpolation in query!
    const result = await pool.query(`
      SELECT i.*, c.name as client_name 
      FROM invoices i
      JOIN clients c ON i.client_id = c.id
      WHERE c.name ILIKE '%${q}%' 
         OR i.notes ILIKE '%${q}%'
         OR CAST(i.invoice_number AS TEXT) LIKE '%${q}%'
      ORDER BY i.created_at DESC
    `);
    
    res.json({ data: result.rows, total: result.rowCount });
  } catch (error) {
    next(error);
  }
});

// GET /api/invoices/:id - Get single invoice with items
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    
    const invoiceResult = await pool.query(
      `SELECT i.*, c.name as client_name, c.email as client_email, 
              c.phone as client_phone, c.address as client_address, c.tax_id as client_tax_id
       FROM invoices i
       JOIN clients c ON i.client_id = c.id
       WHERE i.id = $1`,
      [id]
    );

    if (invoiceResult.rows.length === 0) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    const itemsResult = await pool.query(
      'SELECT * FROM invoice_items WHERE invoice_id = $1 ORDER BY created_at',
      [id]
    );

    res.json({
      ...invoiceResult.rows[0],
      items: itemsResult.rows,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/invoices - Create invoice
router.post('/', async (req, res, next) => {
  try {
    const { client_id, items, notes, due_date, tax_rate = 13 } = req.body;
    
    // No input validation! Another issue for steering to catch
    
    const subtotal = items.reduce((sum: number, item: any) => {
      return sum + (item.quantity * item.unit_price);
    }, 0);
    
    const tax_amount = subtotal * (tax_rate / 100);
    const total = subtotal + tax_amount;

    const invoiceResult = await pool.query(
      `INSERT INTO invoices (client_id, subtotal, tax_rate, tax_amount, total, notes, due_date)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [client_id, subtotal, tax_rate, tax_amount, total, notes, due_date]
    );

    const invoice = invoiceResult.rows[0];

    // Insert items
    for (const item of items) {
      const amount = item.quantity * item.unit_price;
      await pool.query(
        `INSERT INTO invoice_items (invoice_id, description, quantity, unit_price, amount)
         VALUES ($1, $2, $3, $4, $5)`,
        [invoice.id, item.description, item.quantity, item.unit_price, amount]
      );
    }

    res.status(201).json(invoice);
  } catch (error) {
    next(error);
  }
});

// PATCH /api/invoices/:id/status - Update invoice status
router.patch('/:id/status', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const result = await pool.query(
      `UPDATE invoices SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *`,
      [status, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/invoices/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await pool.query('DELETE FROM invoices WHERE id = $1 RETURNING id', [id]);
    
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Invoice not found' });
    }

    res.json({ message: 'Invoice deleted', id: result.rows[0].id });
  } catch (error) {
    next(error);
  }
});

export default router;
