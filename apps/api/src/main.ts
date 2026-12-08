import { createApp } from './bootstrap';

async function bootstrap() {
  const { app } = await createApp();
  const port = Number(process.env.PORT ?? process.env.API_PORT ?? 3000);
  await app.listen(port, '0.0.0.0');
  console.log(`API a correr em http://localhost:${port}/api/v1`);
}

bootstrap();
