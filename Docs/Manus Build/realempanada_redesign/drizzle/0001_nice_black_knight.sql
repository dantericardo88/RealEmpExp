CREATE TABLE `boxSelections` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`subscriptionId` int NOT NULL,
	`weekOf` timestamp NOT NULL,
	`planSize` int NOT NULL,
	`isComplete` boolean DEFAULT false,
	`isCommitted` boolean DEFAULT false,
	`isLocked` boolean DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `boxSelections_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `boxSlots` (
	`id` int AUTO_INCREMENT NOT NULL,
	`boxSelectionId` int NOT NULL,
	`slotIndex` int NOT NULL,
	`productId` int NOT NULL,
	`isAutoFilled` boolean DEFAULT false,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `boxSlots_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `emailSubscribers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`email` varchar(320) NOT NULL,
	`source` varchar(100),
	`isActive` boolean DEFAULT true,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `emailSubscribers_id` PRIMARY KEY(`id`),
	CONSTRAINT `emailSubscribers_email_unique` UNIQUE(`email`)
);
--> statement-breakpoint
CREATE TABLE `orderItems` (
	`id` int AUTO_INCREMENT NOT NULL,
	`orderId` int NOT NULL,
	`productId` int NOT NULL,
	`quantity` int NOT NULL,
	`priceCents` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `orderItems_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `orders` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`subscriptionId` int,
	`boxSelectionId` int,
	`orderNumber` varchar(50) NOT NULL,
	`totalCents` int NOT NULL,
	`deliveryDate` timestamp NOT NULL,
	`deliveryStreet` text,
	`deliveryCity` varchar(100),
	`deliveryPostalCode` varchar(20),
	`deliveryInstructions` text,
	`status` enum('pending','prepared','out_for_delivery','delivered','failed','skipped') NOT NULL DEFAULT 'pending',
	`trackingNumber` varchar(100),
	`deliveredAt` timestamp,
	`failureReason` text,
	`stripeInvoiceId` varchar(255),
	`stripePaymentIntentId` varchar(255),
	`isLocked` boolean DEFAULT false,
	`lockedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `orders_id` PRIMARY KEY(`id`),
	CONSTRAINT `orders_orderNumber_unique` UNIQUE(`orderNumber`)
);
--> statement-breakpoint
CREATE TABLE `products` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(200) NOT NULL,
	`slug` varchar(200) NOT NULL,
	`shortDescription` text,
	`longDescription` text,
	`category` enum('empanada','salsa','popsicle','chicharron','precooked') NOT NULL,
	`priceCents` int NOT NULL,
	`bulkPriceCents` int,
	`imageUrl` text,
	`imageUrls` json,
	`spiceLevel` enum('mild','medium','hot','fire') DEFAULT 'mild',
	`isVegetarian` boolean DEFAULT false,
	`isVegan` boolean DEFAULT false,
	`isKidFriendly` boolean DEFAULT false,
	`isGlutenFree` boolean DEFAULT true,
	`isHalal` boolean DEFAULT true,
	`caloriesPerServing` int,
	`proteinGrams` decimal(5,1),
	`carbsGrams` decimal(5,1),
	`fatGrams` decimal(5,1),
	`allergens` json,
	`isAvailable` boolean DEFAULT true,
	`isSoldOut` boolean DEFAULT false,
	`isLowStock` boolean DEFAULT false,
	`stockQuantity` int DEFAULT 0,
	`isPopular` boolean DEFAULT false,
	`sortOrder` int DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `products_id` PRIMARY KEY(`id`),
	CONSTRAINT `products_slug_unique` UNIQUE(`slug`)
);
--> statement-breakpoint
CREATE TABLE `promotions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`code` varchar(50) NOT NULL,
	`description` text,
	`discountType` enum('percentage','fixed') NOT NULL,
	`discountValue` int NOT NULL,
	`isActive` boolean DEFAULT true,
	`validFrom` timestamp,
	`validUntil` timestamp,
	`maxUses` int,
	`usedCount` int DEFAULT 0,
	`minOrderCents` int,
	`applicableCategories` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `promotions_id` PRIMARY KEY(`id`),
	CONSTRAINT `promotions_code_unique` UNIQUE(`code`)
);
--> statement-breakpoint
CREATE TABLE `referrals` (
	`id` int AUTO_INCREMENT NOT NULL,
	`referrerId` int NOT NULL,
	`referredUserId` int NOT NULL,
	`rewardType` enum('discount','credit','free_item'),
	`rewardValueCents` int,
	`rewardClaimed` boolean DEFAULT false,
	`rewardClaimedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `referrals_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `subscriptions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`planSize` int NOT NULL,
	`planName` varchar(100) NOT NULL,
	`pricePerWeekCents` int NOT NULL,
	`status` enum('active','paused','cancelled','expired') NOT NULL DEFAULT 'active',
	`stripeSubscriptionId` varchar(255),
	`stripeCustomerId` varchar(255),
	`currentPeriodStart` timestamp,
	`currentPeriodEnd` timestamp,
	`nextBillingDate` timestamp,
	`deliveryDay` enum('monday','tuesday','wednesday','thursday','friday','saturday','sunday'),
	`cancelledAt` timestamp,
	`cancelReason` text,
	`pausedAt` timestamp,
	`pauseReason` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `subscriptions_id` PRIMARY KEY(`id`),
	CONSTRAINT `subscriptions_stripeSubscriptionId_unique` UNIQUE(`stripeSubscriptionId`)
);
--> statement-breakpoint
CREATE TABLE `supportTickets` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int,
	`subject` varchar(255) NOT NULL,
	`category` enum('catering','wholesale','subscription','delivery','billing','other') NOT NULL,
	`message` text NOT NULL,
	`contactName` varchar(200),
	`contactEmail` varchar(320),
	`contactPhone` varchar(20),
	`eventDate` timestamp,
	`guestCount` int,
	`eventType` varchar(100),
	`status` enum('open','in_progress','resolved','closed') NOT NULL DEFAULT 'open',
	`adminResponse` text,
	`respondedAt` timestamp,
	`respondedBy` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `supportTickets_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` ADD `phone` varchar(20);--> statement-breakpoint
ALTER TABLE `users` ADD `deliveryStreet` text;--> statement-breakpoint
ALTER TABLE `users` ADD `deliveryCity` varchar(100);--> statement-breakpoint
ALTER TABLE `users` ADD `deliveryPostalCode` varchar(20);--> statement-breakpoint
ALTER TABLE `users` ADD `deliveryInstructions` text;--> statement-breakpoint
ALTER TABLE `users` ADD `preferredDeliveryDay` enum('monday','tuesday','wednesday','thursday','friday','saturday','sunday');--> statement-breakpoint
ALTER TABLE `users` ADD `dietaryRestrictions` json;--> statement-breakpoint
ALTER TABLE `users` ADD `favoriteProducts` json;--> statement-breakpoint
ALTER TABLE `users` ADD `emailNotifications` boolean DEFAULT true;--> statement-breakpoint
ALTER TABLE `users` ADD `smsNotifications` boolean DEFAULT false;--> statement-breakpoint
ALTER TABLE `users` ADD `referralCode` varchar(20);--> statement-breakpoint
ALTER TABLE `users` ADD `referredBy` int;--> statement-breakpoint
ALTER TABLE `users` ADD CONSTRAINT `users_referralCode_unique` UNIQUE(`referralCode`);