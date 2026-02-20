import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { ApiTags, ApiOperation, ApiQuery } from "@nestjs/swagger";
import { EventsService } from "./events.service";
import { CreateEventDto } from "./dto/create-event.dto";
import { UpdateEventDto } from "./dto/update-event.dto";

@ApiTags("Events")
@Controller("events")
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  @Post()
  @UseGuards(AuthGuard("session"))
  @ApiOperation({ summary: "Create a new event (admin only)" })
  create(@Body() createEventDto: CreateEventDto) {
    return this.eventsService.create(createEventDto);
  }

  @Get()
  @ApiOperation({ summary: "Get all published events" })
  @ApiQuery({
    name: "status",
    required: false,
    enum: ["draft", "published", "cancelled", "completed"],
  })
  findAll(@Query("status") status?: string) {
    return this.eventsService.findAll(status as any);
  }

  @Get("search")
  @ApiOperation({ summary: "Search events by title, venue, or city" })
  search(@Query("q") query: string) {
    return this.eventsService.search(query);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get event by ID" })
  findOne(@Param("id") id: string) {
    return this.eventsService.findOne(id);
  }

  @Patch(":id")
  @UseGuards(AuthGuard("session"))
  @ApiOperation({ summary: "Update event (admin only)" })
  update(@Param("id") id: string, @Body() updateEventDto: UpdateEventDto) {
    return this.eventsService.update(id, updateEventDto);
  }

  @Delete(":id")
  @UseGuards(AuthGuard("session"))
  @ApiOperation({ summary: "Delete event (admin only)" })
  remove(@Param("id") id: string) {
    return this.eventsService.remove(id);
  }

  @Post(":id/publish")
  @UseGuards(AuthGuard("session"))
  @ApiOperation({ summary: "Publish event (admin only)" })
  publish(@Param("id") id: string) {
    return this.eventsService.publish(id);
  }

  @Post(":id/cancel")
  @UseGuards(AuthGuard("session"))
  @ApiOperation({ summary: "Cancel event (admin only)" })
  cancel(@Param("id") id: string) {
    return this.eventsService.cancel(id);
  }
}
