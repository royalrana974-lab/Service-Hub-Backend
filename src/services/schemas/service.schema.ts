import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ServiceDocument = Service & Document;

@Schema({ timestamps: true })
export class Service {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true, type: Types.ObjectId, ref: 'Category' })
  categoryId: Types.ObjectId;

  @Prop({ required: false })
  description?: string;

  @Prop({ required: false })
  icon?: string;

  @Prop({ required: false, default: 0 })
  price?: number;

  @Prop({ required: false, default: 0 })
  rating?: number;

  @Prop({ required: false })
  duration?: string; // e.g., "4-6 hours", "1-2 hours"

  @Prop({ required: false, default: 0 })
  reviewsCount?: number;
}

export const ServiceSchema = SchemaFactory.createForClass(Service);

// Index for faster queries by category
ServiceSchema.index({ categoryId: 1 });

