<?php
if (!defined('BOOM')) {
	die();
}

if (boomAllow(11)) {
	global $mysqli;

	$tables = array(
		'ms_mic_bans',
		'ms_gift_log',
		'ms_battle_scores',
		'ms_battles',
		'ms_invites',
		'ms_mic_history',
		'ms_mic_slots',
		'ms_rooms',
	);

	foreach ($tables as $table) {
		$mysqli->query("DROP TABLE IF EXISTS `$table`");
	}
}
