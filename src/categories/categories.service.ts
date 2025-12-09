import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateCategoryDto } from './dto/create-category.dto';
import { Category, CategoryDocument } from './schemas/category.schema';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectModel(Category.name)
    private categoryModel: Model<CategoryDocument>,
  ) {}

  async create(dto: CreateCategoryDto): Promise<Category> {
    const exists = await this.categoryModel.exists({ refId: dto.refId });
    if (exists) {
      throw new ConflictException('Category with this refId already exists');
    }
    const category = new this.categoryModel(dto);
    return category.save();
  }

  async findAll(): Promise<Category[]> {
    return this.categoryModel.find().sort({ name: 1 }).lean().exec();
  }

  async findById(id: string): Promise<Category> {
    const category = await this.categoryModel.findById(id).lean().exec();
    if (!category) {
      throw new NotFoundException(`Category with ID ${id} not found`);
    }
    return category;
  }

  async findByRefId(refId: string): Promise<Category> {
    const category = await this.categoryModel.findOne({ refId }).lean().exec();
    if (!category) {
      throw new NotFoundException(`Category with refId '${refId}' not found`);
    }
    return category;
  }

  async seedDefaults(): Promise<{ inserted: number; skipped: number }> {
    const defaults: CreateCategoryDto[] = [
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
}

