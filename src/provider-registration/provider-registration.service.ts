import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import { User, UserDocument, UserRole } from '../user/schemas/user.schema';
import { Category, CategoryDocument } from '../categories/schemas/category.schema';
import {
  ProviderRegistration,
  ProviderRegistrationDocument,
  ProviderStatus,
} from './schemas/provider-registration.schema';
import { Booking, BookingDocument, BookingStatus } from '../bookings/schemas/booking.schema';
import { Service, ServiceDocument } from '../services/schemas/service.schema';
import { Step1ProviderInfoDto } from './dto/step1-provider-info.dto';
import { Step2BusinessInfoDto } from './dto/step2-business-info.dto';
import { Step3DocumentsDto } from './dto/step3-documents.dto';
import { EmailService } from '../email/email.service';

@Injectable()
export class ProviderRegistrationService {
  constructor(
    @InjectModel(ProviderRegistration.name)
    private providerRegistrationModel: Model<ProviderRegistrationDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Category.name) private categoryModel: Model<CategoryDocument>,
    @InjectModel(Booking.name) private bookingModel: Model<BookingDocument>,
    @InjectModel(Service.name) private serviceModel: Model<ServiceDocument>,
    private jwtService: JwtService,
    private emailService: EmailService,
  ) {}

  async step1ProviderInfo(dto: Step1ProviderInfoDto) {
    // Check if user with this email already exists
    const existingUser = await this.userModel.findOne({ email: dto.email }).exec();
    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(dto.password, 10);

    // Create user with PROVIDER role
    const user = new this.userModel({
      email: dto.email,
      password: hashedPassword,
      firstName: dto.firstName,
      lastName: dto.lastName,
      phoneNumber: dto.phoneNumber,
      role: UserRole.PROVIDER,
      isEmailVerified: false,
    });
    await user.save();

    // Create provider registration document
    const providerRegistration = new this.providerRegistrationModel({
      userId: user._id,
      email: user.email,
      phoneNumber: user.phoneNumber,
      firstName: user.firstName,
      lastName: user.lastName,
      status: ProviderStatus.INCOMPLETE,
      currentStep: 1,
    });
    await providerRegistration.save();

    // Generate JWT token
    const token = this.jwtService.sign({
      sub: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    // Send registration welcome email
    try {
      console.log(`[EMAIL] Attempting to send registration email to ${user.email}`);
      await this.emailService.sendProviderRegistrationEmail(
        user.email,
        dto.firstName || 'Provider',
      );
      console.log(`[EMAIL] ✅ Provider registration email sent successfully to ${user.email}`);
    } catch (error) {
      console.error(`[EMAIL] ❌ Failed to send provider registration email to ${user.email}:`, error);
      if (error instanceof Error) {
        console.error(`[EMAIL] Error message: ${error.message}`);
        console.error(`[EMAIL] Error stack: ${error.stack}`);
      }
      // Don't throw error - user is still registered, but log the issue
    }

    return {
      user: {
        _id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phoneNumber: user.phoneNumber,
        role: user.role,
      },
      provider: {
        _id: providerRegistration._id,
        currentStep: providerRegistration.currentStep,
      },
      token,
    };
  }

  async loginProvider(email: string, password: string) {
    const user = await this.userModel.findOne({ email }).exec();
    if (!user) {
      throw new NotFoundException('Invalid email or password');
    }
    if (user.role !== UserRole.PROVIDER) {
      throw new BadRequestException('This account is not a provider');
    }
    const isPasswordValid = await bcrypt.compare(password, user.password || '');
    if (!isPasswordValid) {
      throw new NotFoundException('Invalid email or password');
    }

    // Ensure registration document exists
    let provider = await this.providerRegistrationModel.findOne({ userId: user._id }).exec();
    if (!provider) {
      provider = new this.providerRegistrationModel({
        userId: user._id,
        email: user.email,
        phoneNumber: user.phoneNumber,
        firstName: user.firstName,
        lastName: user.lastName,
        status: ProviderStatus.INCOMPLETE,
        currentStep: 1,
      });
      await provider.save();
    }

    const token = this.jwtService.sign({
      sub: user._id.toString(),
      email: user.email,
      role: user.role,
    });

    return {
      user: {
        _id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        phoneNumber: user.phoneNumber,
        role: user.role,
      },
      provider: {
        _id: provider._id,
        currentStep: provider.currentStep,
        status: provider.status,
      },
      token,
    };
  }

  async step2BusinessInfo(userId: string, dto: Step2BusinessInfoDto) {
    console.log(`Step2Service: Looking for provider registration with userId: ${userId}`);
    
    // Try multiple formats to find the provider registration
    let provider = await this.providerRegistrationModel
      .findOne({ userId: new Types.ObjectId(userId) })
      .exec();

    // If not found, try with string format
    if (!provider) {
      console.log(`Step2Service: Not found with ObjectId, trying string format...`);
      provider = await this.providerRegistrationModel
        .findOne({ userId: userId })
        .exec();
    }

    // If still not found, try with $or query
    if (!provider) {
      console.log(`Step2Service: Not found with string, trying $or query...`);
      provider = await this.providerRegistrationModel
        .findOne({
          $or: [
            { userId: new Types.ObjectId(userId) },
            { userId: userId },
          ],
        })
        .exec();
    }

    if (!provider) {
      console.error(`Step2Service: Provider registration not found for userId: ${userId}`);
      // Check if user exists
      const user = await this.userModel.findById(userId).exec();
      if (!user) {
        throw new NotFoundException('User not found. Please complete step 1 first.');
      }
      
      // If user exists but provider registration doesn't, create it (similar to login flow)
      console.log(`Step2Service: User exists but provider registration missing. Creating it...`);
      provider = new this.providerRegistrationModel({
        userId: user._id,
        email: user.email,
        phoneNumber: user.phoneNumber,
        firstName: user.firstName,
        lastName: user.lastName,
        status: ProviderStatus.INCOMPLETE,
        currentStep: 1,
      });
      await provider.save();
      console.log(`Step2Service: Created provider registration: ${provider._id}`);
    } else {
      console.log(`Step2Service: Found provider registration: ${provider._id}`);
    }

    // Validate category IDs exist
    for (const categoryId of dto.selectedServices) {
      const category = await this.categoryModel.findById(categoryId).exec();
      if (!category) {
        throw new BadRequestException(`Category with ID ${categoryId} not found`);
      }
    }

    // Update business information
    provider.businessName = dto.businessName;
    provider.address = dto.address;
    provider.yearsOfExperience = dto.yearsOfExperience;
    provider.selectedServices = dto.selectedServices.map((id) => new Types.ObjectId(id));
    provider.currentStep = 2;
    provider.status = ProviderStatus.INCOMPLETE;

    await provider.save();

    // Populate selectedServices before returning
    await provider.populate('selectedServices', 'name refId icon description');
    
    // Populate user data for email
    await provider.populate('userId', 'firstName lastName email');

    // Send email notification that business details are saved
    try {
      const user = provider.userId as any;
      const email = provider.email || user?.email;
      const firstName = user?.firstName || provider.firstName || 'Provider';
      const businessName = provider.businessName || 'Your Business';
      
      if (email) {
        console.log(`[EMAIL] Attempting to send business details confirmation email to ${email}`);
        await this.emailService.sendProviderBusinessDetailsEmail(email, firstName, businessName);
        console.log(`[EMAIL] ✅ Business details confirmation email sent successfully to ${email}`);
      } else {
        console.error(`[EMAIL] ❌ No email address found for provider ${provider._id}. Cannot send business details email.`);
      }
    } catch (error) {
      console.error(`[EMAIL] ❌ Failed to send business details confirmation email:`, error);
      if (error instanceof Error) {
        console.error(`[EMAIL] Error message: ${error.message}`);
        console.error(`[EMAIL] Error stack: ${error.stack}`);
      }
      // Don't throw error - business details are still saved
    }

    return provider;
  }

  async step3Documents(userId: string, dto: Step3DocumentsDto) {
    console.log(`Step3Service: Looking for provider registration with userId: ${userId}`);
    
    // Try multiple formats to find the provider registration
    let provider = await this.providerRegistrationModel
      .findOne({ userId: new Types.ObjectId(userId) })
      .exec();

    // If not found, try with string format
    if (!provider) {
      console.log(`Step3Service: Not found with ObjectId, trying string format...`);
      provider = await this.providerRegistrationModel
        .findOne({ userId: userId })
        .exec();
    }

    // If still not found, try with $or query
    if (!provider) {
      console.log(`Step3Service: Not found with string, trying $or query...`);
      provider = await this.providerRegistrationModel
        .findOne({
          $or: [
            { userId: new Types.ObjectId(userId) },
            { userId: userId },
          ],
        })
        .exec();
    }

    if (!provider) {
      console.error(`Step3Service: Provider registration not found for userId: ${userId}`);
      // Check if user exists
      const user = await this.userModel.findById(userId).exec();
      if (!user) {
        throw new NotFoundException('User not found. Please complete step 1 first.');
      }
      
      // If user exists but provider registration doesn't, create it
      console.log(`Step3Service: User exists but provider registration missing. Creating it...`);
      provider = new this.providerRegistrationModel({
        userId: user._id,
        email: user.email,
        phoneNumber: user.phoneNumber,
        firstName: user.firstName,
        lastName: user.lastName,
        status: ProviderStatus.INCOMPLETE,
        currentStep: 1,
      });
      await provider.save();
      console.log(`Step3Service: Created provider registration: ${provider._id}`);
    } else {
      console.log(`Step3Service: Found provider registration: ${provider._id}`);
    }

    // Check if step 2 is completed
    if (!provider.businessName || !provider.address || !provider.selectedServices?.length) {
      throw new BadRequestException('Please complete step 2 (Business Information) first');
    }

    // Update documents
    provider.documents = {
      idProof: dto.idProof,
      businessLicense: dto.businessLicense,
      taxId: dto.taxId,
      otherDocuments: dto.otherDocuments || [],
    };
    provider.currentStep = 3;
    provider.status = ProviderStatus.PENDING; // Ready for admin approval

    await provider.save();

    // Populate user data for email
    await provider.populate('userId', 'firstName lastName email');

    // Send email notification that registration is complete and under review
    try {
      const user = provider.userId as any;
      const email = provider.email || user?.email;
      const firstName = user?.firstName || provider.firstName || 'Provider';
      const businessName = provider.businessName || 'Your Business';
      
      if (email) {
        console.log(`[EMAIL] Attempting to send registration complete email to ${email}`);
        await this.emailService.sendProviderRegistrationCompleteEmail(
          email,
          firstName,
          businessName,
        );
        console.log(`[EMAIL] ✅ Registration complete email sent successfully to ${email}`);
      } else {
        console.error(`[EMAIL] ❌ No email address found for provider ${provider._id}. Cannot send registration complete email.`);
      }
    } catch (error) {
      console.error(`[EMAIL] ❌ Failed to send registration complete email:`, error);
      if (error instanceof Error) {
        console.error(`[EMAIL] Error message: ${error.message}`);
        console.error(`[EMAIL] Error stack: ${error.stack}`);
      }
      // Don't throw error - registration is still saved
    }

    return provider;
  }

  async getProviderRegistrationByUserId(userId: string) {
    console.log(`GetProviderByUserId: Looking for provider registration with userId: ${userId}`);
    
    // Try multiple formats to find the provider registration
    let provider = await this.providerRegistrationModel
      .findOne({ userId: new Types.ObjectId(userId) })
      .populate('userId', 'email firstName lastName phoneNumber')
      .populate('selectedServices', 'name refId icon')
      .lean()
      .exec();

    // If not found, try with string format
    if (!provider) {
      console.log(`GetProviderByUserId: Not found with ObjectId, trying string format...`);
      provider = await this.providerRegistrationModel
        .findOne({ userId: userId })
        .populate('userId', 'email firstName lastName phoneNumber')
        .populate('selectedServices', 'name refId icon')
        .lean()
        .exec();
    }

    // If still not found, try with $or query
    if (!provider) {
      console.log(`GetProviderByUserId: Not found with string, trying $or query...`);
      provider = await this.providerRegistrationModel
        .findOne({
          $or: [
            { userId: new Types.ObjectId(userId) },
            { userId: userId },
          ],
        })
        .populate('userId', 'email firstName lastName phoneNumber')
        .populate('selectedServices', 'name refId icon')
        .lean()
        .exec();
    }

    if (!provider) {
      console.log(`GetProviderByUserId: Provider registration not found for userId: ${userId} (this is normal for first-time registration)`);
      // Throw NotFoundException so frontend can handle 404 gracefully
      throw new NotFoundException('Provider registration not found');
    }

    console.log(`GetProviderByUserId: Found provider registration: ${provider._id}`);
    return provider;
  }

  async getProvidersByCategory(categoryId: string) {
    if (!Types.ObjectId.isValid(categoryId)) {
      throw new BadRequestException('Invalid category ID format');
    }

    // Find all approved providers that have this category in their selectedServices
    const providers = await this.providerRegistrationModel
      .find({
        status: ProviderStatus.APPROVED,
        selectedServices: new Types.ObjectId(categoryId),
      })
      .populate('userId', 'firstName lastName email phoneNumber')
      .populate('selectedServices', 'name refId icon')
      .lean()
      .exec();

    // Format the response to include provider details with dynamic jobs done count and rating
    const providersWithStats = await Promise.all(
      providers.map(async (provider) => {
        // Count completed bookings for this provider
        // Try both ObjectId and string formats for providerId
        const providerObjectId = new Types.ObjectId(provider._id);
        const jobsDone = await this.bookingModel.countDocuments({
          providerId: { $in: [providerObjectId, provider._id.toString()] },
          status: BookingStatus.COMPLETED,
        });

        // Calculate average rating from services that have completed bookings for this provider
        const completedBookings = await this.bookingModel
          .find({
            providerId: { $in: [providerObjectId, provider._id.toString()] },
            status: BookingStatus.COMPLETED,
          })
          .select('serviceId')
          .lean()
          .exec();

        // Get unique service IDs from completed bookings
        const serviceIds = [
          ...new Set(
            completedBookings
              .map((booking: any) => {
                const serviceId =
                  typeof booking.serviceId === 'object'
                    ? booking.serviceId?._id || booking.serviceId
                    : booking.serviceId;
                return serviceId?.toString();
              })
              .filter(Boolean),
          ),
        ].map((id) => new Types.ObjectId(id));

        // Calculate average rating from these services
        let averageRating = 4.8; // Default rating
        if (serviceIds.length > 0) {
          const services = await this.serviceModel
            .find({ _id: { $in: serviceIds }, rating: { $exists: true, $ne: null } })
            .select('rating')
            .lean()
            .exec();

          if (services.length > 0) {
            const totalRating = services.reduce((sum, s) => sum + (s.rating || 0), 0);
            averageRating = Number((totalRating / services.length).toFixed(1));
          }
        }

        console.log(
          `Provider ${provider._id} (${provider.businessName || 'N/A'}): ${jobsDone} completed jobs, rating: ${averageRating}`,
        );

        return {
          _id: provider._id,
          userId: provider.userId,
          businessName: provider.businessName,
          address: provider.address,
          yearsOfExperience: provider.yearsOfExperience,
          email: provider.email,
          phoneNumber: provider.phoneNumber,
          firstName: provider.firstName,
          lastName: provider.lastName,
          selectedServices: provider.selectedServices,
          rating: averageRating,
          jobsDone: jobsDone,
          distance: null, // Can be calculated based on address later
        };
      }),
    );

    return providersWithStats;
  }

  async getAllProviders() {
    // Get all providers (for admin dashboard)
    const providers = await this.providerRegistrationModel
      .find({})
      .populate('userId', 'firstName lastName email phoneNumber')
      .populate('selectedServices', 'name refId icon')
      .sort({ createdAt: -1 })
      .lean()
      .exec();

    // Format the response with dynamic rating and jobsDone
    const providersWithStats = await Promise.all(
      providers.map(async (provider: any) => {
        const providerObjectId = new Types.ObjectId(provider._id);

        // Count completed bookings for this provider
        const jobsDone = await this.bookingModel.countDocuments({
          providerId: { $in: [providerObjectId, provider._id.toString()] },
          status: BookingStatus.COMPLETED,
        });

        // Calculate average rating from services that have completed bookings for this provider
        const completedBookings = await this.bookingModel
          .find({
            providerId: { $in: [providerObjectId, provider._id.toString()] },
            status: BookingStatus.COMPLETED,
          })
          .select('serviceId')
          .lean()
          .exec();

        // Get unique service IDs from completed bookings
        const serviceIds = [
          ...new Set(
            completedBookings
              .map((booking: any) => {
                const serviceId =
                  typeof booking.serviceId === 'object'
                    ? booking.serviceId?._id || booking.serviceId
                    : booking.serviceId;
                return serviceId?.toString();
              })
              .filter(Boolean),
          ),
        ].map((id) => new Types.ObjectId(id));

        // Calculate average rating from these services
        let averageRating = 4.8; // Default rating
        if (serviceIds.length > 0) {
          const services = await this.serviceModel
            .find({ _id: { $in: serviceIds }, rating: { $exists: true, $ne: null } })
            .select('rating')
            .lean()
            .exec();

          if (services.length > 0) {
            const totalRating = services.reduce((sum, s) => sum + (s.rating || 0), 0);
            averageRating = Number((totalRating / services.length).toFixed(1));
          }
        }

        return {
          _id: provider._id,
          userId: provider.userId,
          businessName: provider.businessName,
          address: provider.address,
          yearsOfExperience: provider.yearsOfExperience,
          email: provider.email,
          phoneNumber: provider.phoneNumber,
          firstName: provider.firstName,
          lastName: provider.lastName,
          selectedServices: provider.selectedServices,
          status: provider.status,
          rating: averageRating,
          jobsDone: jobsDone,
          createdAt: provider.createdAt,
          updatedAt: provider.updatedAt,
          rejectionReason: provider.rejectionReason,
        };
      }),
    );

    return providersWithStats;
  }

  async updateProviderStatus(providerId: string, status: ProviderStatus, rejectionReason?: string) {
    if (!Types.ObjectId.isValid(providerId)) {
      throw new BadRequestException('Invalid provider ID format');
    }

    const updateData: any = { status };
    if (status === ProviderStatus.REJECTED) {
      // Always save rejection reason, use provided one or default
      updateData.rejectionReason = rejectionReason || 'Your application did not meet our requirements.';
    }

    const provider = await this.providerRegistrationModel
      .findByIdAndUpdate(providerId, updateData, { new: true })
      .populate('userId', 'firstName lastName email phoneNumber')
      .populate('selectedServices', 'name refId icon')
      .lean()
      .exec();

    if (!provider) {
      throw new NotFoundException(`Provider with ID ${providerId} not found`);
    }

    // Send email notification based on status
    try {
      const user = provider.userId as any;
      const email = provider.email || user?.email;
      const firstName = user?.firstName || provider.firstName || 'Provider';
      const businessName = provider.businessName || 'Your Business';

      if (!email) {
        console.error(`[EMAIL] ❌ No email address found for provider ${providerId}. Cannot send email.`);
        console.error(`[EMAIL] Provider data:`, JSON.stringify(provider, null, 2));
      } else {
        if (status === ProviderStatus.APPROVED) {
          console.log(`[EMAIL] Attempting to send approval email to ${email}`);
          await this.emailService.sendProviderApprovalEmail(email, firstName, businessName);
          console.log(`[EMAIL] ✅ Provider approval email sent successfully to ${email}`);
        } else if (status === ProviderStatus.REJECTED) {
          console.log(`[EMAIL] Attempting to send rejection email to ${email}`);
          console.log(`[EMAIL] Rejection reason: ${rejectionReason || 'Not provided'}`);
          await this.emailService.sendProviderRejectionEmail(
            email,
            firstName,
            businessName,
            rejectionReason || 'Your application did not meet our requirements.',
          );
          console.log(`[EMAIL] ✅ Provider rejection email sent successfully to ${email}`);
        }
      }
    } catch (error) {
      console.error(`[EMAIL] ❌ Failed to send status update email:`, error);
      if (error instanceof Error) {
        console.error(`[EMAIL] Error message: ${error.message}`);
        console.error(`[EMAIL] Error stack: ${error.stack}`);
      }
      // Don't throw error - status is still updated, but log the issue
    }

    return provider;
  }

  async updateProvider(providerId: string, updateData: Partial<ProviderRegistration>) {
    if (!Types.ObjectId.isValid(providerId)) {
      throw new BadRequestException('Invalid provider ID format');
    }

    const provider = await this.providerRegistrationModel
      .findByIdAndUpdate(providerId, updateData, { new: true })
      .populate('userId', 'firstName lastName email phoneNumber')
      .populate('selectedServices', 'name refId icon')
      .lean()
      .exec();

    if (!provider) {
      throw new NotFoundException(`Provider with ID ${providerId} not found`);
    }

    return provider;
  }
}
