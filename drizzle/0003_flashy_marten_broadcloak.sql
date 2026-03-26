CREATE TABLE `distance_tracker` (
	`id` int AUTO_INCREMENT NOT NULL,
	`milesTraveled` int NOT NULL DEFAULT 0,
	`totalMiles` int NOT NULL DEFAULT 54,
	`label` varchar(255) NOT NULL DEFAULT 'Selma to Montgomery',
	`description` text,
	`lastUpdatedBy` varchar(255),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `distance_tracker_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `tcc_applications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`firstName` varchar(255) NOT NULL,
	`lastName` varchar(255) NOT NULL,
	`email` varchar(320) NOT NULL,
	`phone` varchar(30),
	`streetAddress` varchar(500),
	`city` varchar(255),
	`state` varchar(100),
	`zipCode` varchar(20),
	`householdSize` int,
	`monthlyIncome` varchar(50),
	`currentHousingSituation` enum('renting','unhoused','transitional','staying_with_family','other'),
	`employmentStatus` enum('employed','self_employed','unemployed','student','retired','other'),
	`communityTies` text,
	`needStatement` text,
	`status` enum('pending','reviewing','approved','declined') NOT NULL DEFAULT 'pending',
	`adminNotes` text,
	`reviewedBy` int,
	`reviewedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `tcc_applications_id` PRIMARY KEY(`id`)
);
