interface UsageRecord {
  dateKey: string;
  words: number;
}

export class RateLimiter {
  private readonly usage = new Map<string, UsageRecord>();

  constructor(private readonly dailyLimit: number) {}

  private static getTodayKey(): string {
    return new Date().toISOString().slice(0, 10);
  }

  canConsume(token: string, words: number): boolean {
    const record = this.getOrCreateRecord(token);
    return record.words + words <= this.dailyLimit;
  }

  consume(token: string, words: number): void {
    const record = this.getOrCreateRecord(token);
    record.words += words;
    this.usage.set(token, record);
  }

  getRemaining(token: string): number {
    const record = this.getOrCreateRecord(token);
    return Math.max(this.dailyLimit - record.words, 0);
  }

  private getOrCreateRecord(token: string): UsageRecord {
    const todayKey = RateLimiter.getTodayKey();
    const existing = this.usage.get(token);
    if (!existing || existing.dateKey !== todayKey) {
      const newRecord: UsageRecord = { dateKey: todayKey, words: 0 };
      this.usage.set(token, newRecord);
      return newRecord;
    }
    return existing;
  }
}
