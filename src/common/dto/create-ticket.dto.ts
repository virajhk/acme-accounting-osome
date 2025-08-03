import { IsEnum, IsNotEmpty, IsNumber, IsPositive } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { TicketType } from '../../../db/models/Ticket';

export class CreateTicketDto {
  @ApiProperty({
    enum: TicketType,
    description: 'The type of ticket to create',
    example: TicketType.managementReport,
  })
  @IsEnum(TicketType, { message: 'Type must be a valid ticket type' })
  @IsNotEmpty()
  type: TicketType;

  @ApiProperty({
    description: 'The ID of the company for which to create the ticket',
    example: 1,
    minimum: 1,
  })
  @IsNumber({}, { message: 'Company ID must be a number' })
  @IsPositive({ message: 'Company ID must be positive' })
  companyId: number;
} 