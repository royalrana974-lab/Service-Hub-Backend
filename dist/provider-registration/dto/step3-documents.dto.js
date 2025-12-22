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
exports.Step3DocumentsDto = void 0;
const class_validator_1 = require("class-validator");
class Step3DocumentsDto {
}
exports.Step3DocumentsDto = Step3DocumentsDto;
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUrl)({}, { message: 'ID proof must be a valid URL' }),
    (0, class_validator_1.MaxLength)(500, { message: 'ID proof URL must not exceed 500 characters' }),
    __metadata("design:type", String)
], Step3DocumentsDto.prototype, "idProof", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUrl)({}, { message: 'Business license must be a valid URL' }),
    (0, class_validator_1.MaxLength)(500, { message: 'Business license URL must not exceed 500 characters' }),
    __metadata("design:type", String)
], Step3DocumentsDto.prototype, "businessLicense", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsUrl)({}, { message: 'Tax ID must be a valid URL' }),
    (0, class_validator_1.MaxLength)(500, { message: 'Tax ID URL must not exceed 500 characters' }),
    __metadata("design:type", String)
], Step3DocumentsDto.prototype, "taxId", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsArray)({ message: 'Other documents must be an array' }),
    (0, class_validator_1.IsUrl)({}, { each: true, message: 'Each other document must be a valid URL' }),
    (0, class_validator_1.MaxLength)(500, { each: true, message: 'Each document URL must not exceed 500 characters' }),
    __metadata("design:type", Array)
], Step3DocumentsDto.prototype, "otherDocuments", void 0);
//# sourceMappingURL=step3-documents.dto.js.map