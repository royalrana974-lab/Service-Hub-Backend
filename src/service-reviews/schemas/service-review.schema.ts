import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ServiceReviewDocument = ServiceReview & Document;

@Schema({ timestamps: true })
export class ServiceReview {
  @Prop({ type: Types.ObjectId, ref: 'Service', required: true, index: true })
  serviceId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  userId: Types.ObjectId;

  @Prop({ type: Number, required: true, min: 1, max: 5 })
  rating: number;

  @Prop({ type: String, required: false })
  review?: string;
}

export const ServiceReviewSchema = SchemaFactory.createForClass(ServiceReview);
ServiceReviewSchema.index({ serviceId: 1, userId: 1 }, { unique: true });
