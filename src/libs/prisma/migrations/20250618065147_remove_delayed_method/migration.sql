/*
  Warnings:

  - The values [DELAYED] on the enum `Settings_automaticMethod` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterTable
ALTER TABLE `Settings` MODIFY `automaticMethod` ENUM('ORDER_CREATED', 'FULFILLMENT_CREATED', 'MANUAL') NOT NULL DEFAULT 'ORDER_CREATED';
