import { Injectable } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class ProductService {
  constructor(private readonly prismaService: PrismaService) { }
  create(createProductDto: CreateProductDto) {
    return 'This action adds a new product';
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
        sku: {
          contains: search
        },
        description: {
          contains: search
        }
      }
      : {}
    const [data, total] = await Promise.all([
      this.prismaService.product.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          createdAt: "desc"
        }
      }),
      this.prismaService.product.count({ where })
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
    return `This action returns a #${id} product`;
  }

  update(id: number, updateProductDto: UpdateProductDto) {
    return `This action updates a #${id} product`;
  }

  remove(id: number) {
    return `This action removes a #${id} product`;
  }
}
