import { 
  Injectable, 
  ConflictException, 
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Company } from '../../db/models/Company';
import {
  Ticket,
  TicketCategory,
  TicketStatus,
  TicketType,
} from '../../db/models/Ticket';
import { User, UserRole } from '../../db/models/User';
import { CreateTicketDto } from '../common/dto/create-ticket.dto';
import { TicketResponseDto } from '../common/dto/ticket-response.dto';

@Injectable()
export class TicketsService {
  private readonly logger = new Logger(TicketsService.name);

  constructor(
    @InjectModel(Ticket)
    private readonly ticketModel: typeof Ticket,
    @InjectModel(User)
    private readonly userModel: typeof User,
    @InjectModel(Company)
    private readonly companyModel: typeof Company,
  ) {}

  async findAll(): Promise<Ticket[]> {
    this.logger.log('Fetching all tickets with relations');
    return this.ticketModel.findAll({ 
      include: [Company, User],
      order: [['createdAt', 'DESC']],
    });
  }

  async create(createTicketDto: CreateTicketDto): Promise<TicketResponseDto> {
    const { type, companyId } = createTicketDto;

    this.logger.log(`Creating ticket of type ${type} for company ${companyId}`);

    // Verify company exists
    await this.verifyCompanyExists(companyId);

    // Check for duplicate registrationAddressChange tickets
    await this.checkForDuplicateRegistrationAddressChange(type, companyId);

    // Determine category and user role based on ticket type
    const { category, userRole } = this.getTicketCategoryAndRole(type);

    // Find and assign user
    const assignee = await this.findAssignee(type, companyId, userRole);

    // Handle special case for strikeOff tickets
    if (type === TicketType.strikeOff) {
      await this.resolveExistingTickets(companyId);
    }

    // Create the ticket
    const ticket = await this.ticketModel.create({
      companyId,
      assigneeId: assignee.id,
      category,
      type,
      status: TicketStatus.open,
    });

    this.logger.log(`Created ticket ${ticket.id} assigned to user ${assignee.id}`);

    return {
      id: ticket.id,
      type: ticket.type,
      assigneeId: ticket.assigneeId,
      status: ticket.status,
      category: ticket.category,
      companyId: ticket.companyId,
      createdAt: ticket.createdAt,
      updatedAt: ticket.updatedAt,
    };
  }

  private async verifyCompanyExists(companyId: number): Promise<void> {
    const company = await this.companyModel.findByPk(companyId);
    if (!company) {
      throw new NotFoundException(`Company with ID ${companyId} not found`);
    }
  }

  private async checkForDuplicateRegistrationAddressChange(
    type: TicketType,
    companyId: number,
  ): Promise<void> {
    if (type === TicketType.registrationAddressChange) {
      const existingTicket = await this.ticketModel.findOne({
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
  }

  private getTicketCategoryAndRole(type: TicketType): { 
    category: TicketCategory; 
    userRole: UserRole;
  } {
    switch (type) {
      case TicketType.managementReport:
        return { category: TicketCategory.accounting, userRole: UserRole.accountant };
      case TicketType.registrationAddressChange:
        return { category: TicketCategory.corporate, userRole: UserRole.corporateSecretary };
      case TicketType.strikeOff:
        return { category: TicketCategory.management, userRole: UserRole.director };
      default:
        throw new ConflictException(`Unknown ticket type: ${type}`);
    }
  }

  private async findAssignee(
    type: TicketType,
    companyId: number,
    userRole: UserRole,
  ): Promise<User> {
    const assignees = await this.userModel.findAll({
      where: { companyId, role: userRole },
      order: [['createdAt', 'DESC']],
    });

    switch (type) {
      case TicketType.managementReport:
        return this.handleManagementReportAssignment(assignees, userRole);
      case TicketType.registrationAddressChange:
        return this.handleRegistrationAddressChangeAssignment(assignees, companyId, userRole);
      case TicketType.strikeOff:
        return this.handleStrikeOffAssignment(assignees, userRole);
      default:
        throw new ConflictException(`Unknown ticket type: ${type}`);
    }
  }

  private handleManagementReportAssignment(
    assignees: User[],
    userRole: UserRole,
  ): User {
    if (!assignees.length) {
      throw new ConflictException(
        `Cannot find user with role ${userRole} to create a ticket`,
      );
    }
    return assignees[0];
  }

  private async handleRegistrationAddressChangeAssignment(
    assignees: User[],
    companyId: number,
    userRole: UserRole,
  ): Promise<User> {
    if (assignees.length > 1) {
      throw new ConflictException(
        `Multiple users with role ${userRole}. Cannot create a ticket`,
      );
    }
    
    if (assignees.length === 1) {
      return assignees[0];
    }

    // Fallback to director if no corporate secretary
    const directors = await this.userModel.findAll({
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
    
    return directors[0];
  }

  private handleStrikeOffAssignment(assignees: User[], userRole: UserRole): User {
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
    
    return assignees[0];
  }

  private async resolveExistingTickets(companyId: number): Promise<void> {
    const updatedCount = await this.ticketModel.update(
      { status: TicketStatus.resolved },
      { 
        where: { 
          companyId, 
          status: TicketStatus.open 
        } 
      }
    );
    
    this.logger.log(`Resolved ${updatedCount[0]} existing open tickets for company ${companyId}`);
  }
} 