-- Add soft delete timestamps to user and profile tables
ALTER TABLE `User`
  ADD COLUMN IF NOT EXISTS `deletedAt` DATETIME NULL;

ALTER TABLE `InvestigatorProfile`
  ADD COLUMN IF NOT EXISTS `deletedAt` DATETIME NULL;

ALTER TABLE `CustomerProfile`
  ADD COLUMN IF NOT EXISTS `deletedAt` DATETIME NULL;
