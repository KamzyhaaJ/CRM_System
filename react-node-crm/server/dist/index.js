import express from 'express';
import { createServer } from 'http';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import prisma from './lib/db.js';
import { initSocket } from './lib/socket.js';
dotenv.config();
const app = express();
const httpServer = createServer(app);
const port = process.env.PORT || 4000;
import authRoutes from './routes/authRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import emailRoutes from './routes/emailRoutes.js';
import leadRoutes from './routes/leadRoutes.js';
import contactRoutes from './routes/contactRoutes.js';
import opportunityRoutes from './routes/opportunityRoutes.js';
import ticketRoutes from './routes/ticketRoutes.js';
import noteRoutes from './routes/noteRoutes.js';
import templateRoutes from './routes/templateRoutes.js';
import reportRoutes from './routes/reportRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';
app.use(cors());
app.use(helmet());
app.use(morgan('dev'));
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/emails', emailRoutes);
app.use('/api/leads', leadRoutes);
app.use('/api/contacts', contactRoutes);
app.use('/api/opportunities', opportunityRoutes);
app.use('/api/tickets', ticketRoutes);
app.use('/api/notes', noteRoutes);
app.use('/api/templates', templateRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/notifications', notificationRoutes);
app.get('/', (req, res) => {
    res.json({ message: 'CRM API is running. Access endpoints via /api' });
});
app.get('/api', (req, res) => {
    res.json({ message: 'Welcome to the CRM API' });
});
initSocket(httpServer);
httpServer.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
//# sourceMappingURL=index.js.map