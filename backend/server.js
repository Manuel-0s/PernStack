import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import curs from 'cors';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import path from 'path';

import productRoutes from './routes/productRoutes.js';
import authRoutes from './routes/authRoutes.js';
import { sql }from './config/db.js';
import { aj } from "./lib/arcjet.js";
import swaggerUi from 'swagger-ui-express';
import { swaggerSpec } from './config/swagger.js';

dotenv.config({ quiet: true });

const app = express();
const PORT = process.env.PORT || 3000;
const __dirname = path.resolve();

app.use(express.json()); // parse JSON request bodies
app.use(curs()); 
app.use(helmet({
  contentSecurityPolicy: false, 
})); // Security middleware

app.use(morgan('dev')); // log HTTP requests

app.use(async (req, res, next) => {
  try {
    const decision = await aj.protect(req, {
      requested: 1, 
    });

    if (decision.isDenied()) {
      if (decision.reason.isRateLimit()) {
        res.status(429).json({ error: "Too Many Requests" });
      } else if (decision.reason.isBot()) {
        res.status(403).json({ error: "Bot access denied" });
      } else {
        res.status(403).json({ error: "Forbidden" });
      }
      return;
    }

    if (decision.results.some((result) => result.reason.isBot() && result.reason.isSpoofed())) {
      res.status(403).json({ error: "Spoofed bot detected" });
      return;
    }

    next();
  } catch (error) {
    console.log("Arcjet error", error);
    next(error);
  }
});

app.use("/api/products", productRoutes);
app.use("/api/auth", authRoutes);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "/frontend/dist")));

  app.get("/{*splat}", (req, res) => {
    res.sendFile(path.resolve(__dirname, "frontend", "dist", "index.html"));
  });
}

async function initDB() {
    try {
        await sql`
        CREATE TABLE IF NOT EXISTS products (
            id SERIAL PRIMARY KEY,
            name VARCHAR(255) NOT NULL,
            image VARCHAR(255) NOT NULL,
            price DECIMAL(10, 2) NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        `;
        await sql`
        CREATE TABLE IF NOT EXISTS users (
            id SERIAL PRIMARY KEY,
            name VARCHAR(120) NOT NULL,
            email VARCHAR(255) UNIQUE NOT NULL,
            password_hash VARCHAR(255) NOT NULL,
            role VARCHAR(20) NOT NULL CHECK (role IN ('admin', 'visitor')),
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
        `;
        const adminHash = bcrypt.hashSync('Admin123!', 10);
        const visitorHash = bcrypt.hashSync('Visita123!', 10);
        await sql`
        INSERT INTO users (name, email, password_hash, role)
        VALUES
            ('Administrador', 'admin@catalogo.com', ${adminHash}, 'admin'),
            ('Visitante', 'visitante@catalogo.com', ${visitorHash}, 'visitor')
        ON CONFLICT (email) DO NOTHING;
        `;
        console.log('Database initialized successfully');
    } catch (error) {
        console.log('Database connection failed:', error);
    }
}

if (process.env.NODE_ENV !== 'test') {
    initDB().then(() => {
        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    });
}

export default app;