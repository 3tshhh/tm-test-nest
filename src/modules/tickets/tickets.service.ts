import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Inject,
  forwardRef,
} from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository } from "typeorm";
import { InjectQueue } from "@nestjs/bull";
import { Queue } from "bull";
import { Ticket, TicketStatus } from "./ticket.entity";
import { CreateTicketDto } from "./dto/create-ticket.dto";
import { EventsService } from "../events/events.service";

@Injectable()
export class TicketsService {
  constructor(
    @InjectRepository(Ticket)
    private ticketsRepository: Repository<Ticket>,
    @InjectQueue("ticket-processing")
    private ticketQueue: Queue,
    @Inject(forwardRef(() => EventsService))
    private eventsService: EventsService,
  ) {}

  async create(
    createTicketDto: CreateTicketDto,
    userId: string,
  ): Promise<Ticket> {
    const event = await this.eventsService.findOne(createTicketDto.eventId);

    if (event.availableTickets < createTicketDto.quantity) {
      throw new BadRequestException("Not enough tickets available");
    }

    const totalPrice = Number(event.price) * createTicketDto.quantity;

    const ticket = this.ticketsRepository.create({
      userId,
      eventId: event.id,
      quantity: createTicketDto.quantity,
      totalPrice,
      status: TicketStatus.PENDING,
    });

    const savedTicket = await this.ticketsRepository.save(ticket);

    await this.ticketQueue.add({
      ticketId: savedTicket.id,
      eventId: event.id,
      quantity: createTicketDto.quantity,
    });

    return savedTicket;
  }

  async findAllByUser(userId: string): Promise<Ticket[]> {
    return this.ticketsRepository.find({
      where: { userId },
      relations: ["event"],
      order: { createdAt: "DESC" },
    });
  }

  async findOne(id: string): Promise<Ticket> {
    const ticket = await this.ticketsRepository.findOne({
      where: { id },
      relations: ["event", "user"],
    });
    if (!ticket) {
      throw new NotFoundException(`Ticket with ID ${id} not found`);
    }
    return ticket;
  }

  async confirmTicket(id: string): Promise<Ticket> {
    const ticket = await this.findOne(id);
    ticket.status = TicketStatus.CONFIRMED;
    ticket.bookingReference = `TKT-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
    return this.ticketsRepository.save(ticket);
  }

  async cancelTicket(id: string): Promise<Ticket> {
    const ticket = await this.findOne(id);
    if (ticket.status === TicketStatus.CANCELLED) {
      throw new BadRequestException("Ticket already cancelled");
    }
    if (ticket.status === TicketStatus.USED) {
      throw new BadRequestException("Cannot cancel used ticket");
    }
    ticket.status = TicketStatus.CANCELLED;
    return this.ticketsRepository.save(ticket);
  }

  async processTicket(
    ticketId: string,
    eventId: string,
    quantity: number,
  ): Promise<void> {
    const ticket = await this.findOne(ticketId);
    const event = await this.eventsService.findOne(eventId);

    if (event.availableTickets >= quantity) {
      event.availableTickets -= quantity;
      await this.eventsService.update(eventId, {
        availableTickets: event.availableTickets,
      });
      await this.confirmTicket(ticketId);
    } else {
      await this.cancelTicket(ticketId);
    }
  }
}
