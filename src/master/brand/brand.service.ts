import { Injectable } from '@nestjs/common';
import { CreateBrandDto } from './dto/create-brand.dto';
import { UpdateBrandDto } from './dto/update-brand.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class BrandService {
  constructor(private readonly prismaService: PrismaService) { }
  create(createBrandDto: CreateBrandDto) {
    return 'This action adds a new brand';
  }

  async findAll(page: number = 1,
    limit: number = 10,
    search?: string) {
    const skip = (page - 1) * limit

    const where = search
      ? {
        name: {
          contains: search
        },
      }
      : {}
    const [data, total] = await Promise.all([
      this.prismaService.brand.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          createdAt: "desc"
        }
      }),
      this.prismaService.brand.count({ where })
    ])

    return {
      data,
      meta: {
        total,
        page,
        lastPage: Math.ceil(total / limit),
        limit
      }
    }
  }

  findOne(id: number) {
    return `This action returns a #${id} brand`;
  }

  update(id: number, updateBrandDto: UpdateBrandDto) {
    return `This action updates a #${id} brand`;
  }

  remove(id: number) {
    return `This action removes a #${id} brand`;
  }
}
