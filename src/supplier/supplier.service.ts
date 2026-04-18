import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateSupplierDto } from './dto/create-supplier.dto';
import { UpdateSupplierDto } from './dto/update-supplier.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class SupplierService {
  constructor(private readonly prismaService: PrismaService) { }
  async create(createSupplierDto: CreateSupplierDto) {
    const checkExistingSupplier = await this.prismaService.supplier.findFirst({
      where: {
        name: createSupplierDto.name
      }
    })

    if (checkExistingSupplier) {
      throw new BadRequestException('Supplier with this name already exists');
    }

    const newSupplier = await this.prismaService.supplier.create({
      data: createSupplierDto
    })

    return newSupplier;
  }

  async findAll(page: number = 1,
    limit: number = 10,
    search?: string) {
    const skip = (page - 1) * limit

    const where = search
      ? {
        contactName: {
          contains: search
        },
        name: {
          contains: search
        },
        region: {
          contains: search
        },
        city: {
          contains: search
        }
      }
      : {}
    const [data, total] = await Promise.all([
      this.prismaService.supplier.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          createdAt: "desc"
        }
      }),
      this.prismaService.supplier.count({ where })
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
    return `This action returns a #${id} supplier`;
  }

  update(id: number, updateSupplierDto: UpdateSupplierDto) {
    return `This action updates a #${id} supplier`;
  }

  remove(id: number) {
    return `This action removes a #${id} supplier`;
  }
}
