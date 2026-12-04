import 'reflect-metadata';
import * as dotenv from 'dotenv';
import * as path from 'path';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { AppModule } from './modules/app.module';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });
dotenv.config({ path: path.resolve(process.cwd(), '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

async function bootstrap() {
  const isProd = process.env.NODE_ENV === 'production';
  if (isProd) {
    const accessSecret = process.env.JWT_ACCESS_SECRET;
    const refreshSecret = process.env.JWT_REFRESH_SECRET;
    if (!accessSecret || !refreshSecret || accessSecret.startsWith('replace_') || refreshSecret.startsWith('replace_')) {
      throw new Error('JWT_ACCESS_SECRET e JWT_REFRESH_SECRET devem ser definidos com valores fortes em produção.');
    }
  }
  const app = await NestFactory.create(AppModule);
  const webOrigin = process.env.WEB_ORIGIN ?? 'http://localhost:5173';
  if (isProd) app.getHttpAdapter().getInstance().set('trust proxy', 1);

  app.use(helmet());
  app.use(cookieParser());
  app.use((req: any, res: any, next: any) => {
    const method = req.method?.toUpperCase();
    if (['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) {
      const origin = req.headers.origin;
      if (origin && origin !== webOrigin) {
        return res.status(403).json({ statusCode: 403, message: 'Origem não permitida.' });
      }
      // In production, require Origin/Referer for cookie-authenticated mutating requests
      if (isProd && !origin) {
        const referer = req.headers.referer;
        if (!referer || !referer.startsWith(webOrigin)) {
          return res.status(403).json({ statusCode: 403, message: 'Origem não permitida.' });
        }
      }
    }
    next();
  });
  app.setGlobalPrefix('api/v1');
  app.enableCors({
    origin: webOrigin,
    credentials: true,
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  const swaggerConfig = new DocumentBuilder()
    .setTitle('JIMUR CONECT API')
    .setDescription('API privada do JIMUR CONECT')
    .setVersion('0.1.0')
    .addBearerAuth()
    .addCookieAuth('access_token')
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document);

  const port = Number(process.env.API_PORT ?? 3000);
  await app.listen(port);
  // eslint-disable-next-line no-console
  console.log(`API a correr em http://localhost:${port}/api/v1`);
}

bootstrap();
