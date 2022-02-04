import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import * as cookieParser from 'cookie-parser';
import { ConfigService } from '@nestjs/config';
import { EnvironmentVariables } from './common/interfaces';
import { PrismaService } from './modules/prisma';
import { genSaltSync, hashSync } from 'bcrypt';
import { ValidationPipe } from '@nestjs/common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api');

  const config = app.get<ConfigService<EnvironmentVariables>>(ConfigService);

  const prismaService = app.get(PrismaService);

  if (
    !(await prismaService.user.findUnique({ where: { username: 'triwibowo' } }))
  ) {
    await prismaService.user.create({
      data: {
        username: 'triwibowo',
        password: hashSync('triwibowo', genSaltSync(10)),
        status: 'A',
        role: {
          connectOrCreate: {
            create: {
              namaRole: 'pasien',
            },
            where: {
              namaRole: 'pasien',
            },
          },
        },
      },
    });
  }

  app.use(cookieParser(config.get('COOKIE_SECRET')));

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      forbidUnknownValues: true,
    }),
  );

  await app.listen(3000);
}
bootstrap();
