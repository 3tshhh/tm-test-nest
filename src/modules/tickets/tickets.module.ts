import { Module, forwardRef } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { BullModule } from "@nestjs/bull";
import { TicketsService } from "./tickets.service";
import { TicketsController } from "./tickets.controller";
import { Ticket } from "./ticket.entity";
import { TicketProcessor } from "./ticket.processor";
import { EventsModule } from "../events/events.module";

@Module({
  imports: [
    TypeOrmModule.forFeature([Ticket]),
    BullModule.registerQueue({
      name: "ticket-processing",
    }),
    forwardRef(() => EventsModule),
  ],
  controllers: [TicketsController],
  providers: [TicketsService, TicketProcessor],
  exports: [TicketsService],
})
export class TicketsModule {}
