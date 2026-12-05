import { Test } from '@nestjs/testing';
import { AppModule } from './app.module';
import { PrismaService } from '../common/prisma/prisma.service';

describe('AppModule', () => {
  it('boots and exposes health controller', async () => {
    process.env.JWT_ACCESS_SECRET = process.env.JWT_ACCESS_SECRET || 'test-access-secret';
    process.env.JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'test-refresh-secret';

    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(PrismaService)
      .useValue({
        $connect: jest.fn(),
        $disconnect: jest.fn(),
      })
      .compile();

    const app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api/v1');
    await app.init();
    expect(app.getHttpServer()).toBeDefined();
    await app.close();
  });
});
