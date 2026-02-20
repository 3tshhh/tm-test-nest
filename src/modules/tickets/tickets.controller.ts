import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  UseGuards,
  Request,
} from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
import { ApiTags, ApiOperation, ApiBearerAuth } from "@nestjs/swagger";
import { TicketsService } from "./tickets.service";
import { CreateTicketDto } from "./dto/create-ticket.dto";

@ApiTags("Tickets")
@Controller("tickets")
@UseGuards(AuthGuard("session"))
export class TicketsController {
  constructor(private readonly ticketsService: TicketsService) {}

  @Post()
  @ApiOperation({ summary: "Book tickets for an event" })
  create(@Body() createTicketDto: CreateTicketDto, @Request() req: any) {
    return this.ticketsService.create(createTicketDto, req.user.id);
  }

  @Get()
  @ApiOperation({ summary: "Get all tickets for current user" })
  findAll(@Request() req: any) {
    return this.ticketsService.findAllByUser(req.user.id);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get ticket by ID" })
  findOne(@Param("id") id: string) {
    return this.ticketsService.findOne(id);
  }

  @Post(":id/cancel")
  @ApiOperation({ summary: "Cancel a ticket booking" })
  cancel(@Param("id") id: string) {
    return this.ticketsService.cancelTicket(id);
  }
}
