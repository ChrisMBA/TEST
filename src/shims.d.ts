declare module 'http' {
  export interface IncomingMessage {
    headers: Record<string, string | string[] | undefined>;
    method?: string;
    url?: string;
    on(event: string, listener: (...args: any[]) => void): this;
  }

  export interface ServerResponse {
    statusCode: number;
    setHeader(name: string, value: string): void;
    end(data?: any): void;
  }

  export interface Server {
    listen(port: number, callback?: () => void): void;
  }

  export function createServer(
    listener: (req: IncomingMessage, res: ServerResponse) => void | Promise<void>
  ): Server;

  const defaultExport: {
    createServer: typeof createServer;
  };

  export default defaultExport;
}

declare module 'url' {
  export class URL {
    constructor(input: string, base?: string);
    pathname: string;
    search: string;
  }
}

declare module 'crypto' {
  export function randomBytes(size: number): { toString(encoding: string): string };
}

declare const process: {
  env: Record<string, string | undefined>;
};

declare const Buffer: {
  isBuffer(input: any): boolean;
  from(input: any): any;
  concat(chunks: any[]): { toString(encoding: string): string };
};
