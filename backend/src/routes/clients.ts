import { Router } from 'express';
import pool from '../db/connection';

const router = Router();

// GET /api/clients
router.get('/', async (req, res, next) => {
  try {
    const result = await pool.query('SELECT * FROM clients ORDER BY name');
    res.json({ data: result.rows, total: result.rowCount });
  } catch (error) {
    next(error);
  }
});

// GET /api/clients/:id
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const result = await pool.query('SELECT * FROM clients WHERE id = $1', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Client not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

// POST /api/clients
router.post('/', async (req, res, next) => {
  try {
    const { name, email, phone, address, tax_id, country } = req.body;

    const result = await pool.query(
      `INSERT INTO clients (name, email, phone, address, tax_id, country)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [name, email, phone, address, tax_id, country || 'El Salvador']
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

export default router;
