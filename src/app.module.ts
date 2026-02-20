import { Module } from "@nestjs/common";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { TypeOrmModule } from "@nestjs/typeorm";
import { BullModule } from "@nestjs/bull";
import { ScheduleModule } from "@nestjs/schedule";
import configuration from "./config/configuration";
import { AuthModule } from "./modules/auth/auth.module";
import { UsersModule } from "./modules/users/users.module";
import { EventsModule } from "./modules/events/events.module";
import { TicketsModule } from "./modules/tickets/tickets.module";
import { TasksModule } from "./modules/tasks/tasks.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: "postgres",
        host: config.get("configuration.database.host"),
        port: config.get("configuration.database.port"),
        username: config.get("configuration.database.username"),
        password: config.get("configuration.database.password"),
        database: config.get("configuration.database.name"),
        entities: [__dirname + "/**/*.entity{.ts,.js}"],
        synchronize: config.get("configuration.nodeEnv") !== "production",
        logging: config.get("configuration.nodeEnv") !== "production",
      }),
    }),
    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        redis: {
          host: config.get("configuration.redis.host"),
          port: config.get("configuration.redis.port"),
        },
      }),
    }),
    ScheduleModule.forRoot(),
    AuthModule,
    UsersModule,
    EventsModule,
    TicketsModule,
    TasksModule,
  ],
})
export class AppModule {}
