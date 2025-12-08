-- Ensure soft-delete timestamp exists (add if missing)
ALTER TABLE `CustomerProfile` ADD COLUMN IF NOT EXISTS `deletedAt` DATETIME(3) NULL;

ALTER TABLE `InvestigatorProfile` ADD COLUMN IF NOT EXISTS `deletedAt` DATETIME(3) NULL;

ALTER TABLE `User` ADD COLUMN IF NOT EXISTS `deletedAt` DATETIME(3) NULL;
