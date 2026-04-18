-- AlterTable
ALTER TABLE `purchaserequest` ADD COLUMN `reasonRejected` TEXT NULL,
    ADD COLUMN `rejectedBy` VARCHAR(191) NULL;
