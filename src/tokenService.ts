import { randomBytes } from 'crypto';

export interface TokenRecord {
  email: string;
  createdAt: Date;
}

export class TokenService {
  private readonly tokens = new Map<string, TokenRecord>();

  generateToken(email: string): string {
    const token = randomBytes(24).toString('hex');
    this.tokens.set(token, { email, createdAt: new Date() });
    return token;
  }

  isValid(token: string | undefined | null): boolean {
    if (!token) {
      return false;
    }
    return this.tokens.has(token);
  }
}
