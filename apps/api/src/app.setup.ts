import type { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { IoAdapter } from '@nestjs/platform-socket.io';
import type { ServerOptions } from 'socket.io';

const DEFAULT_WEB_ORIGIN = 'http://localhost:3000';

class CorsIoAdapter extends IoAdapter {
  constructor(
    app: INestApplication,
    private readonly origin: string,
  ) {
    super(app);
  }

  override createIOServer(port: number, options?: ServerOptions) {
    const base = options ?? ({} as ServerOptions);
    return super.createIOServer(port, { ...base, cors: { origin: this.origin } });
  }
}

/** Configuración común a `main.ts` y a las pruebas e2e. */
export function configureApp(app: INestApplication): void {
  const origin = app.get(ConfigService).get<string>('WEB_ORIGIN') ?? DEFAULT_WEB_ORIGIN;
  app.setGlobalPrefix('api');
  app.enableCors({ origin });
  app.useWebSocketAdapter(new CorsIoAdapter(app, origin));
}
