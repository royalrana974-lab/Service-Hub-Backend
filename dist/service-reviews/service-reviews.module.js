"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ServiceReviewsModule = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const service_reviews_controller_1 = require("./service-reviews.controller");
const service_reviews_service_1 = require("./service-reviews.service");
const service_review_schema_1 = require("./schemas/service-review.schema");
const service_schema_1 = require("../services/schemas/service.schema");
const user_schema_1 = require("../user/schemas/user.schema");
let ServiceReviewsModule = class ServiceReviewsModule {
};
exports.ServiceReviewsModule = ServiceReviewsModule;
exports.ServiceReviewsModule = ServiceReviewsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            mongoose_1.MongooseModule.forFeature([
                { name: service_review_schema_1.ServiceReview.name, schema: service_review_schema_1.ServiceReviewSchema },
                { name: service_schema_1.Service.name, schema: service_schema_1.ServiceSchema },
                { name: user_schema_1.User.name, schema: user_schema_1.UserSchema },
            ]),
        ],
        controllers: [service_reviews_controller_1.ServiceReviewsController],
        providers: [service_reviews_service_1.ServiceReviewsService],
        exports: [service_reviews_service_1.ServiceReviewsService],
    })
], ServiceReviewsModule);
//# sourceMappingURL=service-reviews.module.js.map