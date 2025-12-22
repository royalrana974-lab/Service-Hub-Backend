import { Document, Types } from 'mongoose';
export type ServiceReviewDocument = ServiceReview & Document;
export declare class ServiceReview {
    serviceId: Types.ObjectId;
    userId: Types.ObjectId;
    rating: number;
    review?: string;
}
export declare const ServiceReviewSchema: import("mongoose").Schema<ServiceReview, import("mongoose").Model<ServiceReview, any, any, any, Document<unknown, any, ServiceReview, any, {}> & ServiceReview & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, ServiceReview, Document<unknown, {}, import("mongoose").FlatRecord<ServiceReview>, {}, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & import("mongoose").FlatRecord<ServiceReview> & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>;
