import {
  ConflictException,
  HttpException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { DrizzleService } from 'src/db/drizzle.service';
import { CreateProviderDto } from './dto/create-provider.dto';
import * as bcrypt from 'bcrypt';
import { providers } from 'src/db/schema';
import { CreateServicesDto } from './dto/create-services.dto';
import { eq } from 'drizzle-orm';
import { providerServices } from 'src/db/schema/providerServices.schema';

@Injectable()
export class ProviderService {
  constructor(private db: DrizzleService) {}

  async signup(dto: CreateProviderDto) {
    const hash = await bcrypt.hash(dto.password, 10);
    try {
      const provider = await this.db.db
        .insert(providers)
        .values({
          name: dto.name,
          email: dto.email,
          phone: dto.phone,
          password: hash,
        })
        .returning();
      delete provider[0].password;
      return provider[0];
    } catch (err) {
      // Postgres duplicate key error
      if (err.cause.code === '23505') {
        throw new ConflictException('Provider already exists');
      }

      console.log(err);
      throw new InternalServerErrorException('Something went wrong');
    }
  }

  async addBusinessDetail(dto: CreateServicesDto, id: string) {
    const providerId = Number(id);
    try {
      const service = await this.db.db
        .update(providers)
        .set({
          businessName: dto.businessName,
          businessAddress: dto.address,
          experience: dto.yearsOfExperience,
        })
        .where(eq(providers.id, providerId))
        .returning();

      if (service.length === 0) {
        throw new NotFoundException('Provider not found');
      }
      return service;
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }
      throw new InternalServerErrorException('Failed to update business details');
    }
  }

  async addServices(dto: CreateServicesDto, id: string) {
    const providerId = Number(id);

    try {
      const rows = dto.serviceTypes.map((service) => ({
        providerId,
        service,
      }));
      return await this.db.db.insert(providerServices).values(rows).returning();
    } catch (error) {
      // Handle foreign key violation specifically
      if (error.cause?.code === '23503') {
        // Foreign key violation
        throw new NotFoundException('Provider not found');
      }
      throw new InternalServerErrorException('Failed to add services');
    }
  }
}
