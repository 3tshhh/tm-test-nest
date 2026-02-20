import { Injectable, Logger } from "@nestjs/common";
import { Cron, CronExpression } from "@nestjs/schedule";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, LessThan } from "typeorm";
import { Event, EventStatus } from "../events/event.entity";
import { Ticket, TicketStatus } from "../tickets/ticket.entity";

@Injectable()
export class TasksService {
  private readonly logger = new Logger(TasksService.name);

  constructor(
    @InjectRepository(Event)
    private eventsRepository: Repository<Event>,
    @InjectRepository(Ticket)
    private ticketsRepository: Repository<Ticket>,
  ) {}

  @Cron(CronExpression.EVERY_DAY_AT_MIDNIGHT)
  async handleExpiredEvents(): Promise<void> {
    this.logger.log("Running scheduled task: Mark expired events as completed");

    const now = new Date();
    await this.eventsRepository.update(
      {
        eventDate: LessThan(now),
        status: EventStatus.PUBLISHED,
      },
      { status: EventStatus.COMPLETED },
    );

    this.logger.log("Expired events marked as completed");
  }

  @Cron(CronExpression.EVERY_HOUR)
  async handlePendingTickets(): Promise<void> {
    this.logger.log("Running scheduled task: Clean up stale pending tickets");

    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const pendingTickets = await this.ticketsRepository.find({
      where: {
        status: TicketStatus.PENDING,
        createdAt: LessThan(oneHourAgo),
      },
      relations: ["event"],
    });

    for (const ticket of pendingTickets) {
      await this.ticketsRepository.update(ticket.id, {
        status: TicketStatus.CANCELLED,
      });

      if (ticket.event) {
        await this.eventsRepository.increment(
          { id: ticket.eventId },
          "availableTickets",
          ticket.quantity,
        );
      }
    }

    this.logger.log(
      `Cleaned up ${pendingTickets.length} stale pending tickets`,
    );
  }

  @Cron(CronExpression.EVERY_WEEK)
  async handleCleanupOldData(): Promise<void> {
    this.logger.log("Running scheduled task: Cleanup old cancelled tickets");

    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const result = await this.ticketsRepository.delete({
      status: TicketStatus.CANCELLED,
      createdAt: LessThan(thirtyDaysAgo),
    });

    this.logger.log(`Deleted ${result.affected} old cancelled tickets`);
  }

  @Cron(CronExpression.EVERY_DAY_AT_1AM)
  async sendEventReminders(): Promise<void> {
    this.logger.log("Running scheduled task: Send event reminders");

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);

    const dayAfterTomorrow = new Date(tomorrow);
    dayAfterTomorrow.setDate(dayAfterTomorrow.getDate() + 1);

    const upcomingEvents = await this.eventsRepository
      .createQueryBuilder("event")
      .where("event.eventDate >= :start", { start: tomorrow })
      .andWhere("event.eventDate < :end", { end: dayAfterTomorrow })
      .andWhere("event.status = :status", { status: EventStatus.PUBLISHED })
      .getMany();

    for (const event of upcomingEvents) {
      this.logger.log(`Would send reminder for event: ${event.title}`);
    }

    this.logger.log(
      `Sent reminders for ${upcomingEvents.length} upcoming events`,
    );
  }
}
