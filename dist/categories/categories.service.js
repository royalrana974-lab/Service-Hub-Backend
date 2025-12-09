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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CategoriesService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const category_schema_1 = require("./schemas/category.schema");
let CategoriesService = class CategoriesService {
    constructor(categoryModel) {
        this.categoryModel = categoryModel;
    }
    async create(dto) {
        const exists = await this.categoryModel.exists({ refId: dto.refId });
        if (exists) {
            throw new common_1.ConflictException('Category with this refId already exists');
        }
        const category = new this.categoryModel(dto);
        return category.save();
    }
    async findAll() {
        return this.categoryModel.find().sort({ name: 1 }).lean().exec();
    }
    async findById(id) {
        const category = await this.categoryModel.findById(id).lean().exec();
        if (!category) {
            throw new common_1.NotFoundException(`Category with ID ${id} not found`);
        }
        return category;
    }
    async findByRefId(refId) {
        const category = await this.categoryModel.findOne({ refId }).lean().exec();
        if (!category) {
            throw new common_1.NotFoundException(`Category with refId '${refId}' not found`);
        }
        return category;
    }
    async seedDefaults() {
        const defaults = [
            { refId: 'cleaning', name: 'Cleaning', icon: 'cleaning' },
            { refId: 'plumbing', name: 'Plumbing', icon: 'plumbing' },
            { refId: 'electrical', name: 'Electrical', icon: 'electrical' },
            { refId: 'salon-spa', name: 'Salon & Spa', icon: 'salon-spa' },
            { refId: 'carpentry', name: 'Carpentry', icon: 'carpentry' },
            { refId: 'painting', name: 'Painting', icon: 'painting' },
            { refId: 'appliances', name: 'Appliances', icon: 'appliances' },
        ];
        let inserted = 0;
        let skipped = 0;
        for (const item of defaults) {
            const exists = await this.categoryModel.exists({ refId: item.refId });
            if (exists) {
                skipped += 1;
                continue;
            }
            await this.categoryModel.create(item);
            inserted += 1;
        }
        return { inserted, skipped };
    }
};
exports.CategoriesService = CategoriesService;
exports.CategoriesService = CategoriesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(category_schema_1.Category.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], CategoriesService);
//# sourceMappingURL=categories.service.js.map