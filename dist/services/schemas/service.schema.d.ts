import { Document, Types } from 'mongoose';
export type ServiceDocument = Service & Document;
export declare class Service {
    name: string;
    categoryId: Types.ObjectId;
    description?: string;
    icon?: string;
    price?: number;
    rating?: number;
    duration?: string;
    reviewsCount?: number;
}
export declare const ServiceSchema: import("mongoose").Schema<Service, import("mongoose").Model<Service, any, any, any, Document<unknown, any, Service, any, {}> & Service & {
    _id: Types.ObjectId;
} & {
    __v: number;
}, any>, {}, {}, {}, {}, import("mongoose").DefaultSchemaOptions, Service, Document<unknown, {}, import("mongoose").FlatRecord<Service>, {}, import("mongoose").ResolveSchemaOptions<import("mongoose").DefaultSchemaOptions>> & import("mongoose").FlatRecord<Service> & {
    _id: Types.ObjectId;
} & {
    __v: number;
}>;
