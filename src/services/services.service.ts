import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { CreateServiceDto } from './dto/create-service.dto';
import { Service, ServiceDocument } from './schemas/service.schema';
import { Category, CategoryDocument } from '../categories/schemas/category.schema';
import { User, UserDocument, UserRole } from '../user/schemas/user.schema';
import {
  ProviderRegistration,
  ProviderRegistrationDocument,
  ProviderStatus,
} from '../provider-registration/schemas/provider-registration.schema';
import { Booking, BookingDocument, BookingStatus } from '../bookings/schemas/booking.schema';

@Injectable()
export class ServicesService {
  constructor(
    @InjectModel(Service.name)
    private serviceModel: Model<ServiceDocument>,
    @InjectModel(Category.name)
    private categoryModel: Model<CategoryDocument>,
    @InjectModel(User.name)
    private userModel: Model<UserDocument>,
    @InjectModel(ProviderRegistration.name)
    private providerRegistrationModel: Model<ProviderRegistrationDocument>,
    @InjectModel(Booking.name)
    private bookingModel: Model<BookingDocument>,
  ) {}

  async create(dto: CreateServiceDto): Promise<Service> {
    // Validate that the category exists
    const category = await this.categoryModel.findById(dto.categoryId).exec();
    if (!category) {
      throw new NotFoundException(`Category with ID ${dto.categoryId} not found`);
    }

    // Validate ObjectId format
    if (!Types.ObjectId.isValid(dto.categoryId)) {
      throw new BadRequestException('Invalid categoryId format');
    }

    const service = new this.serviceModel({
      ...dto,
      categoryId: new Types.ObjectId(dto.categoryId),
    });
    return service.save();
  }

  async findAll(): Promise<Service[]> {
    return this.serviceModel
      .find()
      .populate('categoryId', 'name refId icon')
      .sort({ createdAt: -1 })
      .lean()
      .exec();
  }

  async findById(id: string): Promise<Service> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid service ID format');
    }

    const service = await this.serviceModel
      .findById(id)
      .populate('categoryId', 'name refId icon')
      .lean()
      .exec();

    if (!service) {
      throw new NotFoundException(`Service with ID ${id} not found`);
    }
    return service;
  }

  async findByCategoryId(categoryId: string): Promise<Service[]> {
    if (!Types.ObjectId.isValid(categoryId)) {
      throw new BadRequestException('Invalid category ID format');
    }

    // Validate that the category exists
    const category = await this.categoryModel.findById(categoryId).exec();
    if (!category) {
      throw new NotFoundException(`Category with ID ${categoryId} not found`);
    }

    return this.serviceModel
      .find({ categoryId: new Types.ObjectId(categoryId) })
      .populate('categoryId', 'name refId icon')
      .sort({ createdAt: -1 })
      .lean()
      .exec();
  }

  async update(id: string, dto: Partial<CreateServiceDto>): Promise<Service> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid service ID format');
    }

    // If categoryId is being updated, validate it exists
    if (dto.categoryId) {
      if (!Types.ObjectId.isValid(dto.categoryId)) {
        throw new BadRequestException('Invalid categoryId format');
      }
      const category = await this.categoryModel.findById(dto.categoryId).exec();
      if (!category) {
        throw new NotFoundException(`Category with ID ${dto.categoryId} not found`);
      }
      dto.categoryId = new Types.ObjectId(dto.categoryId) as any;
    }

    const service = await this.serviceModel
      .findByIdAndUpdate(id, dto, { new: true })
      .populate('categoryId', 'name refId icon')
      .lean()
      .exec();

    if (!service) {
      throw new NotFoundException(`Service with ID ${id} not found`);
    }
    return service;
  }

  async delete(id: string): Promise<void> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid service ID format');
    }

    const result = await this.serviceModel.findByIdAndDelete(id).exec();
    if (!result) {
      throw new NotFoundException(`Service with ID ${id} not found`);
    }
  }

  async getPublicStats() {
    // Count total customers (users with customer role)
    const totalCustomers = await this.userModel.countDocuments({ role: UserRole.CUSTOMER });

    // Count approved providers
    const totalProviders = await this.providerRegistrationModel.countDocuments({
      status: ProviderStatus.APPROVED,
    });

    // Count total services
    const totalServices = await this.serviceModel.countDocuments();

    // Calculate average rating from all services
    const services = await this.serviceModel
      .find({ rating: { $exists: true, $ne: null } })
      .lean()
      .exec();
    const totalRating = services.reduce((sum, s) => sum + (s.rating || 0), 0);
    const servicesWithRating = services.filter((s) => s.rating && s.rating > 0).length;
    const averageRating =
      servicesWithRating > 0 ? Number((totalRating / servicesWithRating).toFixed(1)) : 4.8;

    return {
      totalCustomers,
      totalProviders,
      totalServices,
      averageRating,
    };
  }

  async getPartnerStats() {
    // Count active partners (approved providers)
    const activePartners = await this.providerRegistrationModel.countDocuments({
      status: ProviderStatus.APPROVED,
    });

    // Calculate total earnings from completed bookings
    const completedBookings = await this.bookingModel
      .find({ status: BookingStatus.COMPLETED })
      .lean()
      .exec();
    const totalEarnings = completedBookings.reduce((sum, booking) => sum + (booking.amount || 0), 0);

    // Count jobs completed
    const jobsCompleted = await this.bookingModel.countDocuments({
      status: BookingStatus.COMPLETED,
    });

    // Calculate average rating from all services
    const services = await this.serviceModel
      .find({ rating: { $exists: true, $ne: null } })
      .lean()
      .exec();
    const totalRating = services.reduce((sum, s) => sum + (s.rating || 0), 0);
    const servicesWithRating = services.filter((s) => s.rating && s.rating > 0).length;
    const averageRating =
      servicesWithRating > 0 ? Number((totalRating / servicesWithRating).toFixed(1)) : 4.8;

    return {
      activePartners,
      totalEarnings,
      jobsCompleted,
      averageRating,
    };
  }
}
