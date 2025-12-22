import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { CreateServiceReviewDto } from './dto/create-service-review.dto';
import { ServiceReview, ServiceReviewDocument } from './schemas/service-review.schema';
import { Service, ServiceDocument } from '../services/schemas/service.schema';
import { User, UserDocument } from '../user/schemas/user.schema';

@Injectable()
export class ServiceReviewsService {
  constructor(
    @InjectModel(ServiceReview.name)
    private readonly reviewModel: Model<ServiceReviewDocument>,
    @InjectModel(Service.name)
    private readonly serviceModel: Model<ServiceDocument>,
    @InjectModel(User.name)
    private readonly userModel: Model<UserDocument>,
  ) {}

  async create(dto: CreateServiceReviewDto, userId: string): Promise<ServiceReview> {
    if (!Types.ObjectId.isValid(dto.serviceId)) {
      throw new BadRequestException('Invalid serviceId format');
    }
    if (!userId) {
      throw new BadRequestException('userId is required');
    }
    if (!Types.ObjectId.isValid(userId)) {
      throw new BadRequestException('Invalid userId format');
    }

    const [service, user] = await Promise.all([
      this.serviceModel.findById(dto.serviceId).exec(),
      this.userModel.findById(userId).exec(),
    ]);

    if (!service) {
      throw new NotFoundException(`Service with ID ${dto.serviceId} not found`);
    }
    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    const existing = await this.reviewModel.findOne({
      serviceId: new Types.ObjectId(dto.serviceId),
      userId: new Types.ObjectId(userId),
    });
    if (existing) {
      throw new BadRequestException('You have already reviewed this service');
    }

    const review = new this.reviewModel({
      serviceId: new Types.ObjectId(dto.serviceId),
      userId: new Types.ObjectId(userId),
      rating: dto.rating,
      review: dto.review,
    });
    const saved = await review.save();

    await this.recalculateAggregates(dto.serviceId);

    return saved;
  }

  async findByServiceId(serviceId: string): Promise<ServiceReview[]> {
    if (!Types.ObjectId.isValid(serviceId)) {
      throw new BadRequestException('Invalid serviceId format');
    }
    return this.reviewModel
      .find({ serviceId: new Types.ObjectId(serviceId) })
      .populate('userId', 'firstName lastName email')
      .sort({ createdAt: -1 })
      .lean()
      .exec();
  }

  async findByUserId(userId: string): Promise<ServiceReview[]> {
    if (!Types.ObjectId.isValid(userId)) {
      throw new BadRequestException('Invalid userId format');
    }
    return this.reviewModel
      .find({ userId: new Types.ObjectId(userId) })
      .populate('serviceId', 'name categoryId')
      .sort({ createdAt: -1 })
      .lean()
      .exec();
  }

  async findById(id: string): Promise<ServiceReview> {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException('Invalid review ID format');
    }
    const review = await this.reviewModel
      .findById(id)
      .populate('serviceId', 'name categoryId')
      .populate('userId', 'firstName lastName email')
      .lean()
      .exec();
    if (!review) {
      throw new NotFoundException(`Review with ID ${id} not found`);
    }
    return review;
  }

  private async recalculateAggregates(serviceId: string) {
    const reviews = await this.reviewModel
      .find({ serviceId: new Types.ObjectId(serviceId) })
      .lean()
      .exec();

    const total = reviews.reduce((sum, r) => sum + (r.rating || 0), 0);
    const count = reviews.length;
    const average = count === 0 ? 0 : Number((total / count).toFixed(2));

    await this.serviceModel.findByIdAndUpdate(serviceId, {
      rating: average,
      reviewsCount: count,
    });
  }
}
