import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';
import { UserRole } from '../../user/schemas/user.schema';

export type ProviderRegistrationDocument = ProviderRegistration & Document;

export enum ProviderStatus {
  INCOMPLETE = 'INCOMPLETE',
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

@Schema({ timestamps: true })
export class ProviderRegistration {
  @Prop({ required: true, type: Types.ObjectId, ref: 'User', unique: true })
  userId: Types.ObjectId;

  @Prop({ required: false })
  email?: string;

  @Prop({ required: false })
  phoneNumber?: string;

  @Prop({ required: false })
  firstName?: string;

  @Prop({ required: false })
  lastName?: string;

  @Prop({ required: false })
  businessName?: string;

  @Prop({ required: false })
  address?: string;

  @Prop({ required: false })
  yearsOfExperience?: string;

  @Prop({ required: false, type: [Types.ObjectId], ref: 'Category' })
  selectedServices?: Types.ObjectId[];

  @Prop({
    type: {
      idProof: { type: String, required: false },
      businessLicense: { type: String, required: false },
      taxId: { type: String, required: false },
      otherDocuments: { type: [String], required: false },
    },
    required: false,
  })
  documents?: {
    idProof?: string;
    businessLicense?: string;
    taxId?: string;
    otherDocuments?: string[];
  };

  @Prop({ enum: ProviderStatus, default: ProviderStatus.INCOMPLETE })
  status: ProviderStatus;

  @Prop({ required: false, default: 1 })
  currentStep?: number;

  @Prop({ required: false })
  rejectionReason?: string;
}

export const ProviderRegistrationSchema = SchemaFactory.createForClass(ProviderRegistration);

ProviderRegistrationSchema.index({ userId: 1 });
ProviderRegistrationSchema.index({ status: 1 });
