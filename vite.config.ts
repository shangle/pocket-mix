import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig, type Plugin } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FEEDBACK_FILE = path.resolve(__dirname, 'art_direction_feedback.json');

function artFeedbackApi(): Plugin {
  return {
    name: 'pm06-art-feedback-api',
    configureServer(server) {
      server.middlewares.use('/api/art-feedback', (req, res) => {
        if (req.method === 'GET') {
          try {
            const raw = fs.existsSync(FEEDBACK_FILE) ? fs.readFileSync(FEEDBACK_FILE, 'utf8') : '{}';
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.end(raw || '{}');
          } catch {
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.end('{}');
          }
          return;
        }
        if (req.method === 'POST') {
          let body = '';
          req.on('data', (chunk) => {
            body += String(chunk);
          });
          req.on('end', () => {
            try {
              const parsed = JSON.parse(body || '{}');
              fs.writeFileSync(FEEDBACK_FILE, JSON.stringify(parsed, null, 2), 'utf8');
              res.statusCode = 200;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ ok: true }));
            } catch (err) {
              res.statusCode = 400;
              res.setHeader('Content-Type', 'application/json');
              res.end(JSON.stringify({ ok: false, error: (err as Error).message }));
            }
          });
          return;
        }
        res.statusCode = 405;
        res.end();
      });
    }
  };
}

export default defineConfig({
  base: './',
  plugins: [artFeedbackApi()],
  optimizeDeps: {
    include: ['butterchurn', 'butterchurn-presets']
  },
  build: {
    target: 'es2022',
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, 'index.html'),
        review: path.resolve(__dirname, 'review.html')
      }
    }
  },
  server: {
    port: 5173,
    strictPort: false
  }
});
