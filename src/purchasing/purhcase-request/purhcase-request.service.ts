import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { CreatePurchaseRequestDto } from './dto/create-purchase-request.dto';
import { StatusPurchaseRequest } from 'src/generated/prisma/enums';
import { UpdatePurchaseRequestDto } from './dto/update-purchase-request.dto';
import { ChangeStatusPurchaseRequestDto } from './dto/change-status-purchase-request.dto';

@Injectable()
export class PurhcaseRequestService {
    constructor(private readonly prismaService: PrismaService) { }

    async createPurchaseRequest(payload: CreatePurchaseRequestDto) {
        return await this.prismaService.$transaction(async (tx) => {
            const generateNumber = await this.generateRequestNumber()

            const productIds = payload.items.map((item) => item.productId);

            const existingProducts = await tx.product.findMany({
                where: {
                    id: { in: productIds },
                },
                select: { id: true },
            });

            const existingIds = existingProducts.map((p) => p.id);

            const invalidIds = productIds.filter((id) => !existingIds.includes(id));

            if (invalidIds.length > 0) {
                throw new BadRequestException(`Product not found: ${invalidIds.join(", ")}`);
            }
            const purhcaseRequest = await tx.purchaseRequest.create({
                data: {
                    description: payload.description,
                    requestNumber: payload.requestNumber ? payload.requestNumber : generateNumber.requestNumber,
                    date: payload.date,
                    requestedBy: payload.requestedBy,
                    status: payload.status ? payload.status : StatusPurchaseRequest.PENDING,
                },
            });

            const items = payload.items.map((item) => ({
                purchaseRequestId: purhcaseRequest.id,
                productId: item.productId,
                quantity: item.quantity,
                unitPrice: item.unitPrice,
                totalPrice: item.quantity * item.unitPrice,
            }));

            await tx.purchaseRequestItem.createMany({
                data: items,
            });

            return purhcaseRequest;
        })
    }

    async findAll(page: number = 1,
        limit: number = 10,
        search?: string) {
        const skip = (page - 1) * limit

        const where = search
            ? {
                OR: [
                    { requestNumber: { contains: search } },
                    {
                        purchaseRequestItems: {
                            some: {
                                product: {
                                    OR: [
                                        { name: { contains: search, mode: "insensitive" } },
                                        { sku: { contains: search, mode: "insensitive" } },
                                    ],
                                },
                            },
                        },
                    },
                ],
            }
            : {}
        const [data, total] = await Promise.all([
            this.prismaService.purchaseRequest.findMany({
                where,
                skip,
                take: limit,
                orderBy: {
                    createdAt: "desc"
                },
                include: {
                    purchaseRequestItems: {
                        include: {
                            product: true
                        }
                    }
                }
            }),
            this.prismaService.purchaseRequest.count({ where })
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

    async update(
        purchaseRequestId: string,
        payload: UpdatePurchaseRequestDto,
        userId: string) {
        return await this.prismaService.$transaction(async (tx) => {
            const existingPR = await tx.purchaseRequest.findUnique({
                where: { id: purchaseRequestId },
                include: {
                    purchaseOrders: true
                }
            });

            if (!existingPR) {
                throw new NotFoundException(`Purchase request with id ${purchaseRequestId} not found`)
            }

            if (existingPR.purchaseOrders.length > 0) {
                throw new BadRequestException(`Cannot update purchase request with id ${purchaseRequestId} because it has related purchase orders`)
            }

            if (existingPR.status !== StatusPurchaseRequest.PENDING) {
                throw new BadRequestException(`Cannot update purchase request with id ${purchaseRequestId} because its status is not PENDING`)
            }

            const user = await tx.user.findUnique({
                where: {
                    id: userId
                }
            })

            if (user?.role === "STAFF") {
                if (existingPR.requestedBy !== userId) {
                    throw new BadRequestException(`Cannot update purchase request with id ${purchaseRequestId} because you are not the requester`)
                }
            }

            const updated = await tx.purchaseRequest.update({
                where: { id: purchaseRequestId },
                data: {
                    description: payload.description,
                    date: payload.date,
                },
            });

            // 2. update items (FULL REPLACE)
            if (payload.items) {

                await tx.purchaseRequestItem.deleteMany({
                    where: { purchaseRequestId },
                });

                await tx.purchaseRequestItem.createMany({
                    data: payload.items.map((item) => ({
                        purchaseRequestId,
                        productId: item.productId!,
                        quantity: item.quantity!,
                        unitPrice: item.unitPrice!,
                        totalPrice: item.quantity! * item.unitPrice!,
                    })),
                });
            }
            console.log('updated');

            return updated;
        })
    }

    async changeStatus(
        purchaseRequestId: string,
        personInCharge: string,
        payload: ChangeStatusPurchaseRequestDto) {
        return await this.prismaService.$transaction(async (tx) => {

            // 1. Get user + validate role
            const approver = await tx.user.findUnique({
                where: { id: personInCharge },
                select: { id: true, role: true }
            });

            if (!approver) {
                throw new NotFoundException(`User not found`);
            }

            if (approver.role === "STAFF") {
                throw new BadRequestException(
                    `User does not have permission to ${status.toLocaleLowerCase()} purchase request`
                );
            }

            // 2. Get PR (minimal data only)
            const pr = await tx.purchaseRequest.findUnique({
                where: { id: purchaseRequestId },
                select: {
                    id: true,
                    status: true,
                    _count: {
                        select: { purchaseOrders: true }
                    }
                }
            });

            if (!pr) {
                throw new NotFoundException(`Purchase request not found`);
            }

            if (pr._count.purchaseOrders > 0) {
                throw new BadRequestException(
                    `Cannot ${payload.status?.toLocaleLowerCase()} because PR already has purchase orders`
                );
            }

            if (pr.status !== StatusPurchaseRequest.PENDING) {
                throw new BadRequestException(
                    `Only PENDING purchase request can be ${payload?.status === StatusPurchaseRequest.APPROVED ? 'approved' : 'rejected'}`
                );
            }

            // 3. Update
            return await tx.purchaseRequest.update({
                where: { id: purchaseRequestId },
                data: {
                    ...(payload.status === StatusPurchaseRequest.REJECTED && {
                        status: StatusPurchaseRequest.REJECTED,
                        reasonRejected: payload?.reasonRejected,
                        rejectedBy: personInCharge,
                        approvedBy: null
                    }),
                    ...(payload.status === StatusPurchaseRequest.APPROVED && {
                        status: StatusPurchaseRequest.APPROVED,
                        approvedBy: personInCharge,
                        rejectedBy: null,
                        reasonRejected: null
                    })
                }
            });
        });
    }

    async findOne(purchaseRequestId: string) {
        const purchaseRequest = await this.prismaService.purchaseRequest.findUnique({
            where: { id: purchaseRequestId },
            include: {
                purchaseRequestItems: true,
                approvedByUser: {
                    omit: { password: true }
                },
                requestedByUser: {
                    omit: { password: true }
                },
                rejectedByUser: {
                    omit: { password: true }
                }
            }
        });
        if (!purchaseRequest) {
            throw new NotFoundException(`Purchase request not found`);
        }
        return purchaseRequest;
    }

    async generateRequestNumber() {
        const now = new Date();

        const year = now.getFullYear();
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');

        const prefix = `PR/${year}/${month}/${day}`;

        // cari nomor terakhir hari ini
        const lastPR = await this.prismaService.purchaseRequest.findFirst({
            where: {
                requestNumber: {
                    startsWith: prefix,
                },
            },
            orderBy: {
                requestNumber: 'desc',
            },
        });

        let sequence = 1;

        if (lastPR) {
            const lastNumber = lastPR.requestNumber.split('-')[2];
            sequence = parseInt(lastNumber) + 1;
        }

        const sequenceStr = String(sequence).padStart(4, '0');

        return {
            requestNumber: `${prefix}-${sequenceStr}`,
        };
    }
}
