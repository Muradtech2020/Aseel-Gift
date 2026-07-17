<?php
if (!defined('BOOM')) {
	die();
}

$api_key = '';
try {
	$api_key = bin2hex(random_bytes(24));
} catch (Exception $e) {
	$api_key = md5(uniqid('mic_stage', true));
}

$ad = array(
	'name' => 'mic_stage',
	'access' => 0,
	'custom1' => '',
	'custom2' => 4, // default seats
	'custom3' => 1, // auto connect
	'custom4' => 1, // allow battle
	'custom5' => $api_key, // API secret used by external gateway
	'custom6' => 200, // minimum rank required to send admin announcements
);

// Database schema for mic stage backend state tracking.
$mysqli->query("
	CREATE TABLE IF NOT EXISTS `ms_rooms` (
		`id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
		`room_id` INT NOT NULL,
		`channel_id` VARCHAR(64) NOT NULL,
		`mic_count` TINYINT UNSIGNED NOT NULL DEFAULT 4,
		`allow_battle` TINYINT(1) NOT NULL DEFAULT 1,
		`status` ENUM('idle','live','battle') NOT NULL DEFAULT 'idle',
		`updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
		UNIQUE KEY `uniq_room` (`room_id`),
		PRIMARY KEY (`id`)
	) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
");

$mysqli->query("
	CREATE TABLE IF NOT EXISTS `ms_mic_slots` (
		`id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
		`room_id` INT NOT NULL,
		`slot_id` TINYINT UNSIGNED NOT NULL,
		`user_id` INT NOT NULL,
		`user_name` VARCHAR(100) DEFAULT NULL,
		`avatar` VARCHAR(255) DEFAULT NULL,
		`producer_id` VARCHAR(64) DEFAULT NULL,
		`is_muted` TINYINT(1) NOT NULL DEFAULT 0,
		`is_talking` TINYINT(1) NOT NULL DEFAULT 0,
		`claimed_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
		`released_at` TIMESTAMP NULL DEFAULT NULL,
		PRIMARY KEY (`id`),
		UNIQUE KEY `uniq_room_slot` (`room_id`, `slot_id`),
		KEY `idx_room_slot` (`room_id`, `slot_id`),
		KEY `idx_user` (`user_id`)
	) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
");

$mysqli->query("
	CREATE TABLE IF NOT EXISTS `ms_mic_history` (
		`id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
		`room_id` INT NOT NULL,
		`slot_id` TINYINT UNSIGNED NOT NULL,
		`user_id` INT NOT NULL,
		`action` ENUM('claim','leave','kick','mute','unmute') NOT NULL,
		`payload` JSON NULL,
		`created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
		PRIMARY KEY (`id`),
		KEY `idx_room_time` (`room_id`, `created_at`),
		KEY `idx_user_time` (`user_id`, `created_at`)
	) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
");

$mysqli->query("
	CREATE TABLE IF NOT EXISTS `ms_invites` (
		`id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
		`invite_uuid` CHAR(36) NOT NULL,
		`room_id` INT NOT NULL,
		`slot_id` TINYINT UNSIGNED DEFAULT NULL,
		`sender_id` INT NOT NULL,
		`target_id` INT NOT NULL,
		`status` ENUM('pending','accepted','declined','expired','canceled') NOT NULL DEFAULT 'pending',
		`created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
		`responded_at` TIMESTAMP NULL DEFAULT NULL,
		PRIMARY KEY (`id`),
		UNIQUE KEY `uniq_invite` (`invite_uuid`),
		KEY `idx_target_status` (`target_id`, `status`)
	) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
");

$mysqli->query("
	CREATE TABLE IF NOT EXISTS `ms_battles` (
		`id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
		`room_id` INT NOT NULL,
		`state` ENUM('idle','preparing','active','ended') NOT NULL DEFAULT 'idle',
		`started_at` TIMESTAMP NULL DEFAULT NULL,
		`ends_at` TIMESTAMP NULL DEFAULT NULL,
		`winner_team` TINYINT UNSIGNED DEFAULT NULL,
		`created_by` INT NOT NULL,
		`created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
		PRIMARY KEY (`id`),
		KEY `idx_room_state` (`room_id`, `state`)
	) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
");

$mysqli->query("
	CREATE TABLE IF NOT EXISTS `ms_battle_scores` (
		`id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
		`battle_id` BIGINT UNSIGNED NOT NULL,
		`team_id` TINYINT UNSIGNED NOT NULL,
		`user_id` INT NOT NULL,
		`points` INT NOT NULL DEFAULT 0,
		`last_gift_id` BIGINT UNSIGNED DEFAULT NULL,
		`updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
		PRIMARY KEY (`id`),
		UNIQUE KEY `uniq_battle_user` (`battle_id`, `user_id`),
		KEY `idx_battle_team` (`battle_id`, `team_id`),
		KEY `idx_user` (`user_id`),
		CONSTRAINT `fk_battle_scores` FOREIGN KEY (`battle_id`) REFERENCES `ms_battles`(`id`) ON DELETE CASCADE
	) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
");

$mysqli->query("
	CREATE TABLE IF NOT EXISTS `ms_gift_log` (
		`id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
		`room_id` INT NOT NULL,
		`battle_id` BIGINT UNSIGNED DEFAULT NULL,
		`sender_id` INT NOT NULL,
		`receiver_id` INT DEFAULT NULL,
		`gift_code` VARCHAR(64) NOT NULL,
		`gift_value` INT NOT NULL,
		`quantity` INT NOT NULL DEFAULT 1,
		`total_value` INT NOT NULL,
		`currency` ENUM('gold','ruby') NOT NULL DEFAULT 'gold',
		`is_battle` TINYINT(1) NOT NULL DEFAULT 0,
		`created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
		PRIMARY KEY (`id`),
		KEY `idx_room_time` (`room_id`, `created_at`),
		KEY `idx_sender` (`sender_id`),
		KEY `idx_receiver` (`receiver_id`),
		CONSTRAINT `fk_gift_battle` FOREIGN KEY (`battle_id`) REFERENCES `ms_battles`(`id`) ON DELETE SET NULL
	) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
");

$mysqli->query("
	CREATE TABLE IF NOT EXISTS `ms_mic_bans` (
		`id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
		`room_id` INT NOT NULL,
		`user_id` INT NOT NULL,
		`banned_by` INT NOT NULL,
		`reason` VARCHAR(255) DEFAULT NULL,
		`expires_at` TIMESTAMP NULL DEFAULT NULL,
		`created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
		PRIMARY KEY (`id`),
		UNIQUE KEY `uniq_room_user` (`room_id`, `user_id`)
	) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
");
