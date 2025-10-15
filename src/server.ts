import http, { IncomingMessage, ServerResponse } from 'http';
import { URL } from 'url';
import { countWords, justifyText } from './justify';
import { RateLimiter } from './rateLimiter';
import { TokenService } from './tokenService';

const PORT = process.env.PORT ? Number(process.env.PORT) : 3000;
const JUSTIFY_WIDTH = 80;
const DAILY_LIMIT = 80000;

const tokenService = new TokenService();
const rateLimiter = new RateLimiter(DAILY_LIMIT);

const server = http.createServer(async (req, res) => {
  if (!req.url) {
    sendJson(res, 400, { error: 'Requête invalide' });
    return;
  }

  const url = new URL(req.url, `http://${req.headers.host ?? `localhost:${PORT}`}`);

  try {
    if (req.method === 'POST' && url.pathname === '/api/token') {
      await handleTokenRequest(req, res);
      return;
    }

    if (req.method === 'POST' && url.pathname === '/api/justify') {
      await handleJustifyRequest(req, res);
      return;
    }

    sendJson(res, 404, { error: 'Endpoint non trouvé' });
  } catch (error) {
    console.error('Erreur serveur', error);
    sendJson(res, 500, { error: 'Erreur interne du serveur' });
  }
});

server.listen(PORT, () => {
  console.log(`Serveur en écoute sur le port ${PORT}`);
});

async function handleTokenRequest(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const body = await readRequestBody(req);
  if (body.trim().length === 0) {
    sendJson(res, 400, { error: 'Corps de requête manquant' });
    return;
  }

  let payload: unknown;
  try {
    payload = JSON.parse(body);
  } catch (error) {
    sendJson(res, 400, { error: 'Corps JSON invalide' });
    return;
  }

  if (typeof payload !== 'object' || payload === null || Array.isArray(payload)) {
    sendJson(res, 400, { error: 'Corps JSON invalide' });
    return;
  }

  const email = (payload as Record<string, unknown>).email;
  if (typeof email !== 'string' || email.trim().length === 0) {
    sendJson(res, 400, { error: 'Email requis' });
    return;
  }

  const token = tokenService.generateToken(email.trim());
  sendJson(res, 201, { token });
}

async function handleJustifyRequest(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const authHeader = req.headers.authorization;
  const token = extractToken(Array.isArray(authHeader) ? authHeader[0] : authHeader ?? null);
  if (!token || !tokenService.isValid(token)) {
    sendJson(res, 401, { error: 'Token invalide ou manquant' });
    return;
  }

  const contentTypeHeader = req.headers['content-type'];
  const contentType = Array.isArray(contentTypeHeader) ? contentTypeHeader[0] : contentTypeHeader;
  if (!contentType || contentType.toLowerCase().startsWith('text/plain') === false) {
    sendJson(res, 415, { error: 'Content-Type doit être text/plain' });
    return;
  }

  const body = await readRequestBody(req);

  const words = countWords(body);
  if (!rateLimiter.canConsume(token, words)) {
    sendJson(res, 402, { error: 'Quota quotidien atteint' });
    return;
  }

  rateLimiter.consume(token, words);
  const justified = justifyText(body, JUSTIFY_WIDTH);
  res.statusCode = 200;
  res.setHeader('Content-Type', 'text/plain; charset=utf-8');
  res.end(justified);
}

function extractToken(authorization: string | null | undefined): string | null {
  if (!authorization) {
    return null;
  }
  const [scheme, token] = authorization.split(' ');
  if (!scheme || scheme.toLowerCase() !== 'bearer' || !token) {
    return null;
  }
  return token.trim();
}

async function readRequestBody(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: any[] = [];
    req.on('data', (chunk) => {
      chunks.push(chunk);
    });
    req.on('end', () => {
      if (chunks.length === 0) {
        resolve('');
        return;
      }
      const buffer = (Buffer as any).concat
        ? (Buffer as any).concat(chunks)
        : chunks.reduce((prev: string, curr: any) => prev + String(curr), '');
      resolve(typeof buffer === 'string' ? buffer : buffer.toString('utf-8'));
    });
    req.on('error', (error) => reject(error));
  });
}

function sendJson(res: ServerResponse, status: number, payload: Record<string, unknown>): void {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}
