-- CreateTable
CREATE TABLE `Installation` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `domain` VARCHAR(191) NOT NULL,
    `courier` ENUM('HFD') NOT NULL DEFAULT 'HFD',

    UNIQUE INDEX `Installation_domain_courier_key`(`domain`, `courier`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Settings` (
    `id` INTEGER UNSIGNED NOT NULL AUTO_INCREMENT,
    `installationId` INTEGER UNSIGNED NOT NULL,
    `automaticMethod` ENUM('ORDER_CREATED', 'FULFILLMENT_CREATED', 'DELAYED', 'MANUAL') NOT NULL DEFAULT 'ORDER_CREATED',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    UNIQUE INDEX `Settings_installationId_key`(`installationId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Settings` ADD CONSTRAINT `Settings_installationId_fkey` FOREIGN KEY (`installationId`) REFERENCES `Installation`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
