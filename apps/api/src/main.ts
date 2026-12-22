import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import compression from 'compression';
import { AppModule } from './app.module';
import { GlobalExceptionFilter } from './common/filters/http-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Render puts one proxy in front of the app. Trusting it makes req.ip the
  // client's address, so rate limits count per client, not for everyone at once.
  app.set('trust proxy', 1);

  app.use(helmet());
  app.use(compression());
  app.enableCors();

  app.useGlobalFilters(new GlobalExceptionFilter());

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  app.setGlobalPrefix('v1', { exclude: ['docs'] });

  const config = new DocumentBuilder()
    .setTitle('DawaBase API')
    .setDescription(
      'The open, free medicine database for Pakistan.\n\n' +
        'Public REST API — no authentication required.\n' +
        'Rate limited to 100 requests/minute per IP.',
    )
    .setVersion('0.2.0')
    .setContact('Ahsan', 'https://github.com/ahsawwn/DawaBase', 'ahsawwn@gmail.com')
    .setLicense('MIT', 'https://opensource.org/licenses/MIT')
    .addServer('http://localhost:3000', 'local dev')
    .addServer('https://dawabase-api-77zf.onrender.com', 'Production (Render)')
    .addTag('meta', 'API metadata')
    .addTag('health', 'Health and readiness')
    .addTag('medicines', 'Search and read medicines')
    .addTag('generics', 'Generic drug names')
    .addTag('categories', 'Drug categories')
    .addTag('manufacturers', 'Drug manufacturers')
    .addTag('search', 'Cross-resource search')
    .addTag('stats', 'Dataset counts')
    .addTag('imports', 'Import audit log')
    .addTag('prescriptions', 'Community prescription reading (not medical advice)')
    .build();
  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('docs', app, document, { useGlobalPrefix: false });

  const port = Number(process.env.PORT) || 3000;
  await app.listen(port);
  // eslint-disable-next-line no-console
  console.log(`DawaBase API listening on http://localhost:${port}`);
  console.log(`Swagger docs at http://localhost:${port}/docs`);
}
bootstrap();
