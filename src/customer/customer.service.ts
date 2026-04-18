import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { PrismaService } from 'src/prisma/prisma.service';

@Injectable()
export class CustomerService {
  constructor(private readonly prismaService: PrismaService) { }
  async create(createCustomerDto: CreateCustomerDto) {
    const checkCustomer = await this.prismaService.customer.findFirst({
      where: {
        name: createCustomerDto.name,
      }
    })

    if (checkCustomer) {
      throw new BadRequestException('Customer with this name already exists');
    }

    return this.prismaService.customer.create({
      data: createCustomerDto
    });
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
      this.prismaService.customer.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          createdAt: "desc"
        }
      }),
      this.prismaService.customer.count({ where })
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
    return `This action returns a #${id} customer`;
  }

  update(id: number, updateCustomerDto: UpdateCustomerDto) {
    return `This action updates a #${id} customer`;
  }

  remove(id: number) {
    return `This action removes a #${id} customer`;
  }
}
