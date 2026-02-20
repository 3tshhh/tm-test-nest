import { NestFactory } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { SwaggerModule, DocumentBuilder } from "@nestjs/swagger";
import session from "express-session";
import { AppModule } from "./app.module";

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
    }),
  );

  app.use(
    session({
      secret:
        configService.get<string>("configuration.session.secret") ||
        "dev-secret",
      resave: false,
      saveUninitialized: false,
      cookie: {
        secure:
          configService.get<string>("configuration.nodeEnv") === "production",
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000,
      },
    }),
  );

  app.enableCors({
    origin:
      configService.get<string>("configuration.nodeEnv") === "production"
        ? false
        : ["http://localhost:3001"],
    credentials: true,
  });

  const swaggerConfig = new DocumentBuilder()
    .setTitle("Ticket Master API")
    .setDescription("Ticket Booking System API")
    .setVersion("1.0")
    .addCookieAuth("connect.sid")
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup("api/docs", app, document);

  const port = configService.get<number>("configuration.port") || 3000;
  await app.listen(port);
  console.log(`Application running on: http://localhost:${port}`);
  console.log(`API Docs available at: http://localhost:${port}/api/docs`);
}
bootstrap();
