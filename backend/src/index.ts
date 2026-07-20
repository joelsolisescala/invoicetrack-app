import express from 'express';
import cors from 'cors';
import healthRoutes from './routes/health';
import invoiceRoutes from './routes/invoices';
import clientRoutes from './routes/clients';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/health', healthRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/clients', clientRoutes);

// Global error handler
app.use((err: Error, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    error: 'Internal server error',
    message: err.message, // BUG: Exposes internal error details to client
    stack: err.stack,     // BUG: Exposes stack trace to client
  });
});

app.listen(PORT, () => {
  console.log(`InvoiceTrack API running on port ${PORT}`);
});

export default app;
