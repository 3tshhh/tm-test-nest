import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { Repository, Like } from "typeorm";
import { Event, EventStatus } from "./event.entity";
import { CreateEventDto } from "./dto/create-event.dto";
import { UpdateEventDto } from "./dto/update-event.dto";

@Injectable()
export class EventsService {
  constructor(
    @InjectRepository(Event)
    private eventsRepository: Repository<Event>,
  ) {}

  async create(createEventDto: CreateEventDto): Promise<Event> {
    const event = this.eventsRepository.create({
      ...createEventDto,
      availableTickets: createEventDto.totalTickets,
      status: EventStatus.DRAFT,
    });
    return this.eventsRepository.save(event);
  }

  async findAll(status?: EventStatus): Promise<Event[]> {
    const query = this.eventsRepository
      .createQueryBuilder("event")
      .orderBy("event.eventDate", "ASC");

    if (status) {
      query.where("event.status = :status", { status });
    } else {
      query.where("event.status = :status", { status: EventStatus.PUBLISHED });
    }

    return query.getMany();
  }

  async findOne(id: string): Promise<Event> {
    const event = await this.eventsRepository.findOne({
      where: { id },
      relations: ["tickets"],
    });
    if (!event) {
      throw new NotFoundException(`Event with ID ${id} not found`);
    }
    return event;
  }

  async update(id: string, updateEventDto: UpdateEventDto): Promise<Event> {
    const event = await this.findOne(id);
    Object.assign(event, updateEventDto);
    return this.eventsRepository.save(event);
  }

  async remove(id: string): Promise<void> {
    const event = await this.findOne(id);
    await this.eventsRepository.remove(event);
  }

  async publish(id: string): Promise<Event> {
    const event = await this.findOne(id);
    event.status = EventStatus.PUBLISHED;
    return this.eventsRepository.save(event);
  }

  async cancel(id: string): Promise<Event> {
    const event = await this.findOne(id);
    event.status = EventStatus.CANCELLED;
    return this.eventsRepository.save(event);
  }

  async search(query: string): Promise<Event[]> {
    return this.eventsRepository.find({
      where: [
        { title: Like(`%${query}%`), status: EventStatus.PUBLISHED },
        { description: Like(`%${query}%`), status: EventStatus.PUBLISHED },
        { city: Like(`%${query}%`), status: EventStatus.PUBLISHED },
        { venue: Like(`%${query}%`), status: EventStatus.PUBLISHED },
      ],
      order: { eventDate: "ASC" },
    });
  }
}
