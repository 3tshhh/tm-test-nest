import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";
import { TasksService } from "./tasks.service";
import { Event } from "../events/event.entity";
import { Ticket } from "../tickets/ticket.entity";

@Module({
  imports: [TypeOrmModule.forFeature([Event, Ticket])],
  providers: [TasksService],
  exports: [TasksService],
})
export class TasksModule {}
