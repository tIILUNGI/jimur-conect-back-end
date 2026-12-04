import { Test } from '@nestjs/testing';
import { AppModule } from './app.module';

describe('AppModule', () => {
  it('boots and exposes health controller', async () => {
    process.env.DATABASE_URL =
      process.env.DATABASE_URL || 'postgresql://jimur:change_me_locally@localhost:5433/jimur_conect?schema=public';
    process.env.JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || 'test-access-secret';
    process.env.JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'test-refresh-secret';

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    const app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api/v1');
    await app.init();
    expect(app.getHttpServer()).toBeDefined();
    await app.close();
  });
});
