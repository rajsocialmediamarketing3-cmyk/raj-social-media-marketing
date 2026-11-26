import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import multer from 'multer';
import { createServer as createViteServer } from 'vite';
import {
  createAuthToken,
  extractBearerToken,
  hashPassword,
  requireOwnerAuth,
  verifyAuthToken,
  verifyPassword,
  verifyPlaintextAgainstEnv,
} from './server/auth';
import { readDb, UPLOADS_DIR, writeDb } from './server/store';
import { stripPrivatePlanFields, validateEnquiryInput } from './src/utils/agency';
import type { EnquiryStatus } from './src/types/agency';

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Allowed upload mime types (images + videos)
const ALLOWED_MIME_TYPES = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/gif',
  'video/mp4',
  'video/webm',
  'video/quicktime',
]);

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    if (!fs.existsSync(UPLOADS_DIR)) {
      fs.mkdirSync(UPLOADS_DIR, { recursive: true });
    }
    cb(null, UPLOADS_DIR);
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase().replace(/[^a-z0-9.]/g, '') || '.bin';
    const unique = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
    cb(null, unique);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 25 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME_TYPES.has(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Unsupported file format. Upload JPG, PNG, WebP, GIF, MP4, or WebM.'));
    }
  },
});

function getEnvPassword(): string {
  return String(process.env.OWNER_ADMIN_PASSWORD || '').trim();
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '2mb' }));

  // Serve uploaded media files safely with strict path confinement
  app.use('/uploads', express.static(UPLOADS_DIR));

  // Public Agency Read API (strictly strips private pricing & enquiries)
  app.get('/api/public/content', (_req, res) => {
    const db = readDb();
    res.json({
      settings: db.settings,
      services: db.services,
      growthPlans: stripPrivatePlanFields(db.growthPlans),
      creatives: db.creatives,
      portfolio: db.portfolio,
      officePhotos: db.officePhotos,
      testimonials: db.testimonials,
    });
  });

  // Public Enquiry Submission
  app.post('/api/enquiries', (req, res) => {
    const validation = validateEnquiryInput(req.body ?? {});
    if (!validation.valid) {
      res.status(400).json({ error: 'Validation failed', errors: validation.errors });
      return;
    }

    const db = readDb();
    const newEnquiry = {
      id: `enq-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      ...validation.sanitized,
      status: 'new' as EnquiryStatus,
      createdAt: new Date().toISOString(),
    };

    db.enquiries = [newEnquiry, ...db.enquiries];
    writeDb(db);

    res.status(201).json({ ok: true, id: newEnquiry.id });
  });

  // Auth Status
  app.get('/api/auth/status', (req, res) => {
    const db = readDb();
    const envPass = getEnvPassword();
    const hasClaimed = Boolean(db.ownerAuth.passwordHash && db.ownerAuth.passwordSalt);
    const token = extractBearerToken(req);
    const authenticated = token ? verifyAuthToken(token).valid : false;

    res.json({
      authenticated,
      needsSetup: !envPass && !hasClaimed,
      hasEnvPassword: Boolean(envPass),
    });
  });

  // First-Run One-Time Owner Password Setup (only allowed if env passcode unset & unclaimed)
  app.post('/api/auth/setup', (req, res) => {
    const envPass = getEnvPassword();
    const db = readDb();
    const hasClaimed = Boolean(db.ownerAuth.passwordHash && db.ownerAuth.passwordSalt);

    if (envPass || hasClaimed) {
      res.status(403).json({ error: 'Owner credentials are already configured.' });
      return;
    }

    const password = String(req.body?.password ?? '');
    if (password.length < 8) {
      res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      return;
    }

    const { hash, salt } = hashPassword(password);
    db.ownerAuth = {
      passwordHash: hash,
      passwordSalt: salt,
      claimedAt: new Date().toISOString(),
    };
    writeDb(db);

    const token = createAuthToken('owner');
    res.status(201).json({ ok: true, token });
  });

  // Owner Login
  app.post('/api/auth/login', (req, res) => {
    const password = String(req.body?.password ?? '');
    if (!password) {
      res.status(400).json({ error: 'Password is required.' });
      return;
    }

    const envPass = getEnvPassword();
    const db = readDb();

    let authorized = false;
    if (envPass) {
      authorized = verifyPlaintextAgainstEnv(password, envPass);
    } else if (db.ownerAuth.passwordHash && db.ownerAuth.passwordSalt) {
      authorized = verifyPassword(password, db.ownerAuth.passwordHash, db.ownerAuth.passwordSalt);
    } else {
      res.status(409).json({ error: 'Owner account has not been initialized yet.' });
      return;
    }

    if (!authorized) {
      res.status(401).json({ error: 'Invalid owner credentials.' });
      return;
    }

    const token = createAuthToken('owner');
    res.json({ ok: true, token });
  });

  // Protected Owner Admin API
  app.get('/api/admin/state', requireOwnerAuth, (_req, res) => {
    const db = readDb();
    res.json({
      settings: db.settings,
      services: db.services,
      growthPlans: db.growthPlans,
      creatives: db.creatives,
      portfolio: db.portfolio,
      officePhotos: db.officePhotos,
      testimonials: db.testimonials,
      enquiries: db.enquiries,
    });
  });

  // Upload Image or Video File
  app.post('/api/admin/upload', requireOwnerAuth, (req, res) => {
    upload.single('file')(req, res, (err) => {
      if (err) {
        res.status(400).json({ error: err.message || 'Upload failed.' });
        return;
      }
      if (!req.file) {
        res.status(400).json({ error: 'No file received.' });
        return;
      }
      const mediaType = req.file.mimetype.startsWith('video/') ? 'video' : 'image';
      res.status(201).json({
        url: `/uploads/${req.file.filename}`,
        mediaType,
        originalName: req.file.originalname,
      });
    });
  });

  // Update Site Settings
  app.put('/api/admin/settings', requireOwnerAuth, (req, res) => {
    const db = readDb();
    const incoming = req.body ?? {};
    db.settings = {
      ...db.settings,
      ...incoming,
    };
    writeDb(db);
    res.json(db.settings);
  });

  // Services CRUD
  app.put('/api/admin/services', requireOwnerAuth, (req, res) => {
    const list = req.body?.services;
    if (!Array.isArray(list)) {
      res.status(400).json({ error: 'Invalid services payload.' });
      return;
    }
    const db = readDb();
    db.services = list;
    writeDb(db);
    res.json(db.services);
  });

  // Growth Plans CRUD (supports private internalPricingNote + public summary/highlights)
  app.put('/api/admin/growth-plans', requireOwnerAuth, (req, res) => {
    const list = req.body?.growthPlans;
    if (!Array.isArray(list)) {
      res.status(400).json({ error: 'Invalid growth plans payload.' });
      return;
    }
    const db = readDb();
    db.growthPlans = list;
    writeDb(db);
    res.json(db.growthPlans);
  });

  // Creatives Gallery CRUD
  app.put('/api/admin/creatives', requireOwnerAuth, (req, res) => {
    const list = req.body?.creatives;
    if (!Array.isArray(list)) {
      res.status(400).json({ error: 'Invalid creatives payload.' });
      return;
    }
    const db = readDb();
    db.creatives = list;
    writeDb(db);
    res.json(db.creatives);
  });

  // Portfolio Projects CRUD
  app.put('/api/admin/portfolio', requireOwnerAuth, (req, res) => {
    const list = req.body?.portfolio;
    if (!Array.isArray(list)) {
      res.status(400).json({ error: 'Invalid portfolio payload.' });
      return;
    }
    const db = readDb();
    db.portfolio = list;
    writeDb(db);
    res.json(db.portfolio);
  });

  // Office Photos CRUD
  app.put('/api/admin/office-photos', requireOwnerAuth, (req, res) => {
    const list = req.body?.officePhotos;
    if (!Array.isArray(list)) {
      res.status(400).json({ error: 'Invalid office photos payload.' });
      return;
    }
    const db = readDb();
    db.officePhotos = list;
    writeDb(db);
    res.json(db.officePhotos);
  });

  // Testimonials CRUD
  app.put('/api/admin/testimonials', requireOwnerAuth, (req, res) => {
    const list = req.body?.testimonials;
    if (!Array.isArray(list)) {
      res.status(400).json({ error: 'Invalid testimonials payload.' });
      return;
    }
    const db = readDb();
    db.testimonials = list;
    writeDb(db);
    res.json(db.testimonials);
  });

  // Enquiry Status Update / Delete
  app.patch('/api/admin/enquiries/:id', requireOwnerAuth, (req, res) => {
    const { id } = req.params;
    const status = req.body?.status as EnquiryStatus;
    if (!['new', 'contacted', 'closed'].includes(status)) {
      res.status(400).json({ error: 'Invalid status.' });
      return;
    }
    const db = readDb();
    const target = db.enquiries.find((e) => e.id === id);
    if (!target) {
      res.status(404).json({ error: 'Enquiry not found.' });
      return;
    }
    target.status = status;
    writeDb(db);
    res.json(target);
  });

  app.delete('/api/admin/enquiries/:id', requireOwnerAuth, (req, res) => {
    const { id } = req.params;
    const db = readDb();
    db.enquiries = db.enquiries.filter((e) => e.id !== id);
    writeDb(db);
    res.json({ ok: true });
  });

  // Change Owner Password (when authenticated & not using fixed env override)
  app.post('/api/admin/change-password', requireOwnerAuth, (req, res) => {
    if (getEnvPassword()) {
      res.status(400).json({
        error: 'Password is managed via environment secret OWNER_ADMIN_PASSWORD.',
      });
      return;
    }
    const newPassword = String(req.body?.newPassword ?? '');
    if (newPassword.length < 8) {
      res.status(400).json({ error: 'New password must be at least 8 characters.' });
      return;
    }
    const db = readDb();
    const { hash, salt } = hashPassword(newPassword);
    db.ownerAuth = {
      passwordHash: hash,
      passwordSalt: salt,
      claimedAt: new Date().toISOString(),
    };
    writeDb(db);
    res.json({ ok: true });
  });

  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`RAJ Social Media Marketing server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
