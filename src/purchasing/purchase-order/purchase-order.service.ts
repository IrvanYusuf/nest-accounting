import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { CreatePurchaseOrderDto } from './dto/create-purchase-order.dto';
import { PrismaService } from 'src/prisma/prisma.service';
import { StatusPurchaseOrder, StatusPurchaseRequest } from 'src/generated/prisma/enums';
import { UserRole } from 'src/users/dto/create-user-dto';
import { UpdatePurchaseOrderDto } from './dto/update-purchase-order.dto';

@Injectable()
export class PurchaseOrderService {
  constructor(private readonly prismaService: PrismaService) { }


  async createPurchaseOrder(
    payload: CreatePurchaseOrderDto,
    userId: string
  ) {
    return this.prismaService.$transaction(async (tx) => {

      // 1. get PR
      const pr = await tx.purchaseRequest.findUnique({
        where: { id: payload.purchaseRequestId },
        include: {
          purchaseRequestItems: true,
        },
      });

      if (!pr) {
        throw new NotFoundException("Purchase Request not found");
      }

      // ❌ kalau rejected
      if (pr.status === StatusPurchaseRequest.REJECTED) {
        throw new BadRequestException("Purchase Request is rejected");
      }

      // 2. role check (hybrid)
      const user = await tx.user.findUnique({
        where: { id: userId },
      });

      if (!user) throw new NotFoundException("User not found");

      if (pr.status !== StatusPurchaseRequest.APPROVED) {
        if (user.role === UserRole.STAFF) {
          throw new BadRequestException("Purchase Request must be approved first");
        }

        // auto approve kalau admin
        await tx.purchaseRequest.update({
          where: { id: pr.id },
          data: {
            status: StatusPurchaseRequest.APPROVED,
            approvedBy: user.id,
          },
        });
      }

      // 3. map PR items
      const prItemMap = new Map(
        pr.purchaseRequestItems.map((item) => [item.productId, item])
      );

      let subtotal = 0;

      const poItems = payload.items.map((item) => {
        const prItem = prItemMap.get(item.productId);

        if (!prItem) {
          throw new BadRequestException(
            `Product ${item.productId} not in Purchase Request`
          );
        }

        if (item.qty > prItem.quantity - prItem.qtyOrdered) {
          throw new BadRequestException(
            `Qty exceeds Purchase Request for product ${item.productId}`
          );
        }

        const discount = item.discount ?? 0;
        const taxRate = item.taxRate ?? 0;

        const total =
          item.qty * item.unitPrice * (1 - discount / 100) *
          (1 + taxRate / 100);

        subtotal += total;

        return {
          productId: item.productId,
          qty: item.qty,
          unitPrice: item.unitPrice,
          discount,
          taxRate,
          totalPrice: total,
        };
      });

      const poNumber = await this.generateRequestNumber()

      // 4. create PO
      const po = await tx.purchaseOrder.create({
        data: {
          poNumber: payload.poNumber ? payload.poNumber : poNumber.poNumber,
          supplierId: payload.supplierId,
          purchaseRequestId: payload.purchaseRequestId,
          orderDate: payload.orderDate,
          expectedDate: payload.expectedDate,
          subtotal,
          totalAmount: subtotal,
          notes: payload.notes,
          status: StatusPurchaseOrder.DRAFT,
          items: {
            create: poItems,
          },
        },
        include: {
          items: true,
        },
      });

      for (const item of payload.items) {
        const prItem = prItemMap.get(item.productId)!;

        await tx.purchaseRequestItem.update({
          where: { id: prItem.id },
          data: {
            qtyOrdered: { increment: item.qty },
          },
        });
      }

      // 5. update status PR (PARTIAL / COMPLETED)
      const updatedPRItems = await tx.purchaseRequestItem.findMany({
        where: { purchaseRequestId: pr.id },
      });

      const totalPRQty = updatedPRItems.reduce(
        (sum, i) => sum + i.quantity,
        0
      );

      const totalOrderedQty = updatedPRItems.reduce(
        (sum, i) => sum + i.qtyOrdered,
        0
      );

      let newStatus: StatusPurchaseRequest;

      if (totalOrderedQty === 0) {
        newStatus = StatusPurchaseRequest.APPROVED;
      } else if (totalOrderedQty < totalPRQty) {
        newStatus = StatusPurchaseRequest.PARTIAL;
      } else {
        newStatus = StatusPurchaseRequest.COMPLETED;
      }

      await tx.purchaseRequest.update({
        where: { id: pr.id },
        data: {
          status: newStatus,
        },
      });

      return po;
    });
  }

  async findAll(page: number = 1,
    limit: number = 10,
    search?: string) {
    const skip = (page - 1) * limit

    const where = search
      ? {
        OR: [
          { poNumber: { contains: search } },
          {
            purchaseOrderItems: {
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
      this.prismaService.purchaseOrder.findMany({
        where,
        skip,
        take: limit,
        orderBy: {
          createdAt: "desc"
        },
        include: {
          items: {
            include: {
              product: true
            }
          }
        }
      }),
      this.prismaService.purchaseOrder.count({ where })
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

  async updatePurchaseOrder(
    poId: string,
    payload: UpdatePurchaseOrderDto,
    userId?: string
  ) {
    return this.prismaService.$transaction(async (tx) => {
      const existingPO = await tx.purchaseOrder.findUnique({
        where: { id: poId },
        include: {
          items: true,
          goodsReceipts: true,
          purchaseRequest: {
            include: { purchaseRequestItems: true },
          },
        },
      });

      if (!existingPO) throw new NotFoundException("Purchase Order not found");
      if (!["DRAFT", "SENT"].includes(existingPO.status)) {
        throw new BadRequestException("Only DRAFT or SENT PO can be updated");
      }
      if (existingPO.goodsReceipts.length > 0) {
        throw new BadRequestException("Cannot update PO with Goods Receipt");
      }

      const pr = existingPO.purchaseRequest;
      if (!pr) throw new BadRequestException("Purchase Request not found");

      const prItemMap = new Map(
        pr.purchaseRequestItems.map((i) => [i.productId, i])
      );

      // Buat Map item PO yang ada saat ini untuk referensi "fallback"
      const existingPOItemsMap = new Map(
        existingPO.items.map((i) => [i.productId, i])
      );

      // 1. REVERT: Kembalikan qtyOrdered PR ke 0 khusus untuk PO ini
      for (const item of existingPO.items) {
        const prItem = prItemMap.get(item.productId);
        if (prItem) {
          await tx.purchaseRequestItem.update({
            where: { id: prItem.id },
            data: { qtyOrdered: { decrement: item.qty } },
          });
          prItem.qtyOrdered -= item.qty; // Update local map
        }
      }

      let subtotal = 0;
      const finalItemsToSave: any[] = [];
      const processedProductIds = new Set<string>();

      // 2. PROCESS PAYLOAD
      for (const item of payload.items ?? []) {
        const prItem = prItemMap.get(item.productId!);
        if (!prItem) continue;

        const remainingQty = prItem.quantity - prItem.qtyOrdered;
        const existingItem = existingPOItemsMap.get(item.productId!);

        let itemToPush;

        // CEK: Apakah qty baru melebihi kuota?
        if (item.qty! > remainingQty) {
          // Jika EXCEEDED, gunakan data LAMA (jika ada)
          if (existingItem) {
            console.warn(`Item ${item.productId} exceeded. Falling back to old data.`);
            itemToPush = {
              productId: existingItem.productId,
              qty: existingItem.qty,
              unitPrice: existingItem.unitPrice,
              discount: existingItem.discount,
              taxRate: existingItem.taxRate,
              totalPrice: existingItem.totalPrice,
            };
          } else {
            // Jika item benar-benar baru dan langsung exceed, skip (jangan buat apa-apa)
            continue;
          }
        } else {
          // Jika VALID, gunakan data BARU dari payload
          const discount = item.discount ?? 0;
          const taxRate = item.taxRate ?? 0;
          const total = item.qty! * item.unitPrice! * (1 - discount / 100) * (1 + taxRate / 100);

          itemToPush = {
            productId: item.productId!,
            qty: item.qty!,
            unitPrice: item.unitPrice!,
            discount,
            taxRate,
            totalPrice: total,
          };
        }

        finalItemsToSave.push(itemToPush);
        subtotal += itemToPush.totalPrice;
        processedProductIds.add(itemToPush.productId);

        // Update PR qtyOrdered berdasarkan apa yang akhirnya kita simpan (baru/lama)
        await tx.purchaseRequestItem.update({
          where: { id: prItem.id },
          data: { qtyOrdered: { increment: itemToPush.qty } },
        });
        prItem.qtyOrdered += itemToPush.qty; // Update local map untuk hitung status PR nanti
      }

      // 3. RE-SYNC DATABASE
      // Hapus semua item PO lama
      await tx.purchaseOrderItem.deleteMany({ where: { purchaseOrderId: poId } });

      // Masukkan list gabungan (data baru yang valid + data lama yang fallback karena exceeded)
      if (finalItemsToSave.length > 0) {
        await tx.purchaseOrderItem.createMany({
          data: finalItemsToSave.map(i => ({ ...i, purchaseOrderId: poId })),
        });
      }

      // 4. UPDATE PO HEADER
      const updatedPO = await tx.purchaseOrder.update({
        where: { id: poId },
        data: {
          supplierId: payload.supplierId,
          orderDate: payload.orderDate,
          expectedDate: payload.expectedDate,
          subtotal,
          totalAmount: subtotal,
          notes: payload.notes,
        },
        include: { items: true },
      });

      // 5. UPDATE PR STATUS (menggunakan nilai prItemMap yang sudah terupdate)
      const updatedPRItems = Array.from(prItemMap.values());
      const totalPRQty = updatedPRItems.reduce((sum, i) => sum + i.quantity, 0);
      const totalOrderedQty = updatedPRItems.reduce((sum, i) => sum + i.qtyOrdered, 0);

      let newStatus: StatusPurchaseRequest;
      if (totalOrderedQty === 0) newStatus = StatusPurchaseRequest.APPROVED;
      else if (totalOrderedQty < totalPRQty) newStatus = StatusPurchaseRequest.PARTIAL;
      else newStatus = StatusPurchaseRequest.COMPLETED;

      await tx.purchaseRequest.update({
        where: { id: pr.id },
        data: { status: newStatus },
      });

      return updatedPO;
    });
  }

  async removePurchaseOrder(poId: string) {
    return this.prismaService.$transaction(async (tx) => {

      // =========================
      // 1. GET PO
      // =========================
      const po = await tx.purchaseOrder.findUnique({
        where: { id: poId },
        include: {
          items: true,
          goodsReceipts: true,
          purchaseRequest: {
            include: {
              purchaseRequestItems: true,
            },
          },
        },
      });

      if (!po) {
        throw new NotFoundException("Purchase Order not found");
      }

      if (!["DRAFT", "SENT"].includes(po.status)) {
        throw new BadRequestException(
          "Only DRAFT or SENT PO can be deleted"
        );
      }

      if (po.goodsReceipts.length > 0) {
        throw new BadRequestException(
          "Cannot delete PO that already has Goods Receipt"
        );
      }

      const prItemMap = new Map(
        po.purchaseRequest?.purchaseRequestItems.map(
          (item) => [item.productId, item]
        )
      );

      for (const item of po.items) {
        const prItem = prItemMap.get(item.productId);

        if (prItem) {
          await tx.purchaseRequestItem.update({
            where: { id: prItem.id },
            data: {
              qtyOrdered: {
                decrement: item.qty,
              },
            },
          });
        }
      }

      await tx.purchaseOrderItem.deleteMany({
        where: { purchaseOrderId: po.id },
      });

      await tx.purchaseOrder.delete({
        where: { id: po.id },
      });

      if (po.purchaseRequestId) {
        const prItems = await tx.purchaseRequestItem.findMany({
          where: { purchaseRequestId: po.purchaseRequestId },
        });

        const totalPRQty = prItems.reduce(
          (sum, i) => sum + i.quantity,
          0
        );

        const totalOrderedQty = prItems.reduce(
          (sum, i) => sum + i.qtyOrdered,
          0
        );

        let newStatus: StatusPurchaseRequest;

        if (totalOrderedQty === 0) {
          newStatus = StatusPurchaseRequest.APPROVED;
        } else if (totalOrderedQty < totalPRQty) {
          newStatus = StatusPurchaseRequest.PARTIAL;
        } else {
          newStatus = StatusPurchaseRequest.COMPLETED;
        }

        await tx.purchaseRequest.update({
          where: { id: po.purchaseRequestId },
          data: {
            status: newStatus,
          },
        });
      }

      return po;
    });
  }


  async generateRequestNumber() {
    const now = new Date();

    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');

    const prefix = `PO/${year}/${month}/${day}`;

    // cari nomor terakhir hari ini
    const lastPR = await this.prismaService.purchaseOrder.findFirst({
      where: {
        poNumber: {
          startsWith: prefix,
        },
      },
      orderBy: {
        poNumber: 'desc',
      },
    });

    let sequence = 1;

    if (lastPR) {
      const parts = lastPR.poNumber.split('/');
      const lastNumber = parts[parts.length - 1];

      sequence = parseInt(lastNumber, 10) + 1;
    }

    const sequenceStr = String(sequence).padStart(4, '0');

    return {
      poNumber: `${prefix}/${sequenceStr}`,
    };
  }
}
