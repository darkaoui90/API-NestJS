import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { LoggingInterceptor } from './common/interceptors/logging.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  // ValidationPipe global : valide TOUS les DTO entrants.
  // - whitelist: supprime les champs non declares dans le DTO
  // - forbidNonWhitelisted: renvoie une erreur 400 si un champ inconnu est envoye
  // - transform: transforme le payload en instance de classe (ex: "3" -> 3)
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  // Interceptor global : journalise chaque requete HTTP.
  app.useGlobalInterceptors(new LoggingInterceptor());

  // Documentation OpenAPI interactive (bonus) disponible sur /docs
  const swaggerConfig = new DocumentBuilder()
    .setTitle('API Billetterie')
    .setDescription('Gestion des evenements et des reservations')
    .setVersion('1.0')
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('docs', app, document);

  const port = config.get<number>('PORT', 3000);
  await app.listen(port);
  // eslint-disable-next-line no-console
  console.log(`API demarree sur http://localhost:${port} (docs: /docs)`);
}
bootstrap();
