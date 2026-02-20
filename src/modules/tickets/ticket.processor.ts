import { Process, Processor } from "@nestjs/bull";
import { Logger } from "@nestjs/common";
import { Job } from "bull";
import { TicketsService } from "./tickets.service";

export interface TicketJobData {
  ticketId: string;
  eventId: string;
  quantity: number;
}

@Processor("ticket-processing")
export class TicketProcessor {
  private readonly logger = new Logger(TicketProcessor.name);

  constructor(private ticketsService: TicketsService) {}

  @Process()
  async handleTicketBooking(job: Job<TicketJobData>): Promise<void> {
    this.logger.log(`Processing ticket booking: ${job.data.ticketId}`);

    const { ticketId, eventId, quantity } = job.data;

    await this.ticketsService.processTicket(ticketId, eventId, quantity);

    this.logger.log(`Ticket booking processed: ${ticketId}`);
  }
}
