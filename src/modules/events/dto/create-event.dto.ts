import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsDateString,
  Min,
  IsOptional,
} from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

export class CreateEventDto {
  @ApiProperty({ example: "Concert Night" })
  @IsString()
  @IsNotEmpty()
  title: string;

  @ApiProperty({ example: "An amazing live concert experience" })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ example: "Madison Square Garden" })
  @IsString()
  @IsNotEmpty()
  venue: string;

  @ApiProperty({ example: "New York" })
  @IsString()
  @IsNotEmpty()
  city: string;

  @ApiProperty({ example: "2024-12-31T20:00:00Z" })
  @IsDateString()
  eventDate: Date;

  @ApiProperty({ example: 50.0 })
  @IsNumber()
  @Min(0)
  price: number;

  @ApiProperty({ example: 1000 })
  @IsNumber()
  @Min(1)
  totalTickets: number;

  @ApiProperty({ required: false, example: "https://example.com/image.jpg" })
  @IsString()
  @IsOptional()
  imageUrl?: string;

  @ApiProperty({ required: false, example: 500 })
  @IsNumber()
  @IsOptional()
  availableTickets?: number;
}
