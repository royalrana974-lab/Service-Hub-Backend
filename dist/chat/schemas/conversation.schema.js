"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ConversationSchema = exports.Conversation = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const CustomerMessageSchema = {
    _id: { type: mongoose_2.Types.ObjectId, default: () => new mongoose_2.Types.ObjectId() },
    content: { type: String, required: true },
    messageType: { type: String, enum: ['text', 'image', 'file', 'system'], default: 'text' },
    isRead: { type: Boolean, default: false },
    readAt: { type: Date },
    isAutoReply: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
};
const ProviderMessageSchema = {
    _id: { type: mongoose_2.Types.ObjectId, default: () => new mongoose_2.Types.ObjectId() },
    content: { type: String, required: true },
    messageType: { type: String, enum: ['text', 'image', 'file', 'system'], default: 'text' },
    isRead: { type: Boolean, default: false },
    readAt: { type: Date },
    isAutoReply: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
};
let Conversation = class Conversation {
};
exports.Conversation = Conversation;
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'User', required: true, index: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Conversation.prototype, "customerId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'User', required: true, index: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Conversation.prototype, "providerId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'Service', required: false, index: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Conversation.prototype, "serviceId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'Booking', required: false, index: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Conversation.prototype, "bookingId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Date, default: Date.now }),
    __metadata("design:type", Date)
], Conversation.prototype, "lastMessageAt", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Boolean, default: false }),
    __metadata("design:type", Boolean)
], Conversation.prototype, "isProviderOnline", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Boolean, default: false }),
    __metadata("design:type", Boolean)
], Conversation.prototype, "isCustomerOnline", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Number, default: 0 }),
    __metadata("design:type", Number)
], Conversation.prototype, "unreadCountCustomer", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Number, default: 0 }),
    __metadata("design:type", Number)
], Conversation.prototype, "unreadCountProvider", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [CustomerMessageSchema], default: [] }),
    __metadata("design:type", Array)
], Conversation.prototype, "customerMessages", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [ProviderMessageSchema], default: [] }),
    __metadata("design:type", Array)
], Conversation.prototype, "providerMessages", void 0);
exports.Conversation = Conversation = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true })
], Conversation);
exports.ConversationSchema = mongoose_1.SchemaFactory.createForClass(Conversation);
exports.ConversationSchema.index({ customerId: 1, providerId: 1 }, { unique: true });
exports.ConversationSchema.index({ providerId: 1, lastMessageAt: -1 });
exports.ConversationSchema.index({ customerId: 1, lastMessageAt: -1 });
//# sourceMappingURL=conversation.schema.js.map