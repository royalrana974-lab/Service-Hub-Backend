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
exports.Step2BusinessInfoDto = void 0;
const class_validator_1 = require("class-validator");
class Step2BusinessInfoDto {
}
exports.Step2BusinessInfoDto = Step2BusinessInfoDto;
__decorate([
    (0, class_validator_1.IsString)({ message: 'Business name must be a string' }),
    (0, class_validator_1.IsNotEmpty)({ message: 'Business name is required' }),
    __metadata("design:type", String)
], Step2BusinessInfoDto.prototype, "businessName", void 0);
__decorate([
    (0, class_validator_1.IsString)({ message: 'Address must be a string' }),
    (0, class_validator_1.IsNotEmpty)({ message: 'Address is required' }),
    __metadata("design:type", String)
], Step2BusinessInfoDto.prototype, "address", void 0);
__decorate([
    (0, class_validator_1.IsString)({ message: 'Years of experience must be a string' }),
    (0, class_validator_1.IsNotEmpty)({ message: 'Years of experience is required' }),
    __metadata("design:type", String)
], Step2BusinessInfoDto.prototype, "yearsOfExperience", void 0);
__decorate([
    (0, class_validator_1.IsArray)({ message: 'Selected services must be an array' }),
    (0, class_validator_1.IsMongoId)({ each: true, message: 'Each service must be a valid MongoDB ObjectId' }),
    (0, class_validator_1.IsNotEmpty)({ message: 'At least one service must be selected' }),
    __metadata("design:type", Array)
], Step2BusinessInfoDto.prototype, "selectedServices", void 0);
//# sourceMappingURL=step2-business-info.dto.js.map