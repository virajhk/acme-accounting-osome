import { Body, ConflictException, Controller, Get, Post } from '@nestjs/common';
import { Company } from '../../db/models/Company';
import {
  Ticket,
  TicketCategory,
  TicketStatus,
  TicketType,
} from '../../db/models/Ticket';
import { User, UserRole } from '../../db/models/User';

interface newTicketDto {
  type: TicketType;
  companyId: number;
}

interface TicketDto {
  id: number;
  type: TicketType;
  companyId: number;
  assigneeId: number;
  status: TicketStatus;
  category: TicketCategory;
}

@Controller('api/v1/tickets')
export class TicketsController {
  @Get()
  async findAll() {
    return await Ticket.findAll({ include: [Company, User] });
  }

  @Post()
  async create(@Body() newTicketDto: newTicketDto) {
    const { type, companyId } = newTicketDto;

    // Task 1: Check for duplicate registrationAddressChange tickets
    if (type === TicketType.registrationAddressChange) {
      const existingTicket = await Ticket.findOne({
        where: { 
          companyId, 
          type: TicketType.registrationAddressChange,
          status: TicketStatus.open 
        },
      });
      
      if (existingTicket) {
        throw new ConflictException(
          'Company already has an open registrationAddressChange ticket'
        );
      }
    }

    // Determine category based on ticket type
    let category: TicketCategory;
    let userRole: UserRole;

    if (type === TicketType.managementReport) {
      category = TicketCategory.accounting;
      userRole = UserRole.accountant;
    } else if (type === TicketType.registrationAddressChange) {
      category = TicketCategory.corporate;
      userRole = UserRole.corporateSecretary;
    } else if (type === TicketType.strikeOff) {
      // Task 2: New strikeOff ticket type
      category = TicketCategory.management;
      userRole = UserRole.director;
    } else {
      throw new ConflictException(`Unknown ticket type: ${type}`);
    }

    // Find assignees with the required role
    const assignees = await User.findAll({
      where: { companyId, role: userRole },
      order: [['createdAt', 'DESC']],
    });

    let assignee: User | null = null;

    if (type === TicketType.managementReport) {
      // For managementReport: take most recent accountant, error if none
      if (!assignees.length) {
        throw new ConflictException(
          `Cannot find user with role ${userRole} to create a ticket`,
        );
      }
      assignee = assignees[0];
    } else if (type === TicketType.registrationAddressChange) {
      // Task 1: For registrationAddressChange: try corporate secretary, fallback to director
      if (assignees.length > 1) {
        throw new ConflictException(
          `Multiple users with role ${userRole}. Cannot create a ticket`,
        );
      }
      
      if (assignees.length === 1) {
        assignee = assignees[0];
      } else {
        // Fallback to director if no corporate secretary
        const directors = await User.findAll({
          where: { companyId, role: UserRole.director },
          order: [['createdAt', 'DESC']],
        });
        
        if (directors.length === 0) {
          throw new ConflictException(
            `Cannot find user with role ${userRole} or director to create a ticket`,
          );
        }
        
        if (directors.length > 1) {
          throw new ConflictException(
            `Multiple directors found. Cannot create a ticket`,
          );
        }
        
        assignee = directors[0];
      }
    } else if (type === TicketType.strikeOff) {
      // Task 2: For strikeOff: assign to director, error if multiple
      if (!assignees.length) {
        throw new ConflictException(
          `Cannot find user with role ${userRole} to create a ticket`,
        );
      }
      
      if (assignees.length > 1) {
        throw new ConflictException(
          `Multiple users with role ${userRole}. Cannot create a ticket`,
        );
      }
      
      assignee = assignees[0];
    }

    if (!assignee) {
      throw new ConflictException('No suitable assignee found');
    }

    // Task 2: For strikeOff tickets, resolve all other active tickets in the company
    if (type === TicketType.strikeOff) {
      await Ticket.update(
        { status: TicketStatus.resolved },
        { 
          where: { 
            companyId, 
            status: TicketStatus.open 
          } 
        }
      );
    }

    // Create the new ticket
    const ticket = await Ticket.create({
      companyId,
      assigneeId: assignee.id,
      category,
      type,
      status: TicketStatus.open,
    });

    const ticketDto: TicketDto = {
      id: ticket.id,
      type: ticket.type,
      assigneeId: ticket.assigneeId,
      status: ticket.status,
      category: ticket.category,
      companyId: ticket.companyId,
    };

    return ticketDto;
  }
}
