import { ApiProperty } from '@nestjs/swagger';
import { TicketCategory, TicketStatus, TicketType } from '../../../db/models/Ticket';

export class TicketResponseDto {
  @ApiProperty({ description: 'Unique identifier of the ticket' })
  id: number;

  @ApiProperty({ enum: TicketType, description: 'Type of the ticket' })
  type: TicketType;

  @ApiProperty({ description: 'ID of the company this ticket belongs to' })
  companyId: number;

  @ApiProperty({ description: 'ID of the user assigned to this ticket' })
  assigneeId: number;

  @ApiProperty({ enum: TicketStatus, description: 'Current status of the ticket' })
  status: TicketStatus;

  @ApiProperty({ enum: TicketCategory, description: 'Category of the ticket' })
  category: TicketCategory;

  @ApiProperty({ description: 'Timestamp when the ticket was created' })
  createdAt: Date;

  @ApiProperty({ description: 'Timestamp when the ticket was last updated' })
  updatedAt: Date;
} 