import { 
  Body, 
  Controller, 
  Get, 
  Post, 
  ValidationPipe, 
  HttpCode, 
  HttpStatus 
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { TicketsService } from './tickets.service';
import { CreateTicketDto } from '../common/dto/create-ticket.dto';
import { TicketResponseDto } from '../common/dto/ticket-response.dto';

@ApiTags('tickets')
@Controller('api/v1/tickets')
export class TicketsController {
  constructor(private readonly ticketsService: TicketsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all tickets' })
  @ApiResponse({ 
    status: 200, 
    description: 'List of all tickets',
    type: [TicketResponseDto],
  })
  async findAll() {
    return this.ticketsService.findAll();
  }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Create a new ticket' })
  @ApiBody({ type: CreateTicketDto })
  @ApiResponse({ 
    status: 201, 
    description: 'Ticket created successfully',
    type: TicketResponseDto,
  })
  @ApiResponse({ 
    status: 400, 
    description: 'Invalid input data' 
  })
  @ApiResponse({ 
    status: 404, 
    description: 'Company not found' 
  })
  @ApiResponse({ 
    status: 409, 
    description: 'Conflict - duplicate ticket or invalid assignment' 
  })
  async create(
    @Body(new ValidationPipe({ transform: true, whitelist: true })) 
    createTicketDto: CreateTicketDto
  ): Promise<TicketResponseDto> {
    return this.ticketsService.create(createTicketDto);
  }
}
