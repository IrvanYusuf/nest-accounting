import { Injectable } from '@nestjs/common';
import { CreateBrandSectorDto } from './dto/create-brand-sector.dto';
import { UpdateBrandSectorDto } from './dto/update-brand-sector.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class BrandSectorService {
  constructor(private readonly prismaService: PrismaService) { }
  create(createBrandSectorDto: CreateBrandSectorDto) {
    return 'This action adds a new brandSector';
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
      this.prismaService.brandSector.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          createdAt: "desc"
        }
      }),
      this.prismaService.brandSector.count({ where })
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
    return `This action returns a #${id} brandSector`;
  }

  update(id: number, updateBrandSectorDto: UpdateBrandSectorDto) {
    return `This action updates a #${id} brandSector`;
  }

  remove(id: number) {
    return `This action removes a #${id} brandSector`;
  }
}
