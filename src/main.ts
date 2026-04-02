import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { AsyncApiDocumentBuilder, AsyncApiModule } from 'nestjs-asyncapi';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.enableCors();
  app.setGlobalPrefix('api');

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  const config = app.get(ConfigService);
  const port = config.get<number>('PORT') ?? 3000;

  const swaggerEnabled = config.get<string>('SWAGGER_ENABLED') === 'true';
  if (swaggerEnabled) {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('Text Publisher API')
      .setDescription('REST API')
      .setVersion('1.0')
      .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('swagger', app, document);

    const asyncApiConfig = new AsyncApiDocumentBuilder()
      .setTitle('Text Publisher API — Events')
      .setDescription('WebSocket events emitted by the Text Publisher API')
      .setVersion('1.0')
      .setDefaultContentType('application/json')
      .addServer('text-publisher-ws', {
        url: `ws://localhost:${port}`,
        protocol: 'socket.io',
      })
      .build();

    const asyncApiDocument = await AsyncApiModule.createDocument(app, asyncApiConfig);
    app.getHttpAdapter().get('/async-api-json', (_req, res) => res.json(asyncApiDocument));
  }

  await app.listen(port);
}

bootstrap();
