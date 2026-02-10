import express from 'express';
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './config/swagger.js';
import actionRoutes from './api/routes/action.routes.js';
import executionRoutes from './api/routes/actionExecution.routes.js';
import xplorRoutes from './api/routes/xplor.routes.js';

export const app = express();

app.use(express.json());

// Swagger UI
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Swagger JSON
app.get('/api-docs.json', (_req, res) => {
  res.setHeader('Content-Type', 'application/json');
  res.send(swaggerSpec);
});

// Routes
app.use('/api/actions', actionRoutes);
app.use('/api/executions', executionRoutes);
app.use('/api/xplors', xplorRoutes);

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Root
app.get('/', (_req, res) => {
  res.json({
    message: 'Xplor API',
    version: '1.0.0',
    docs: '/api-docs',
  });
});

// 404
app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found' });
});
