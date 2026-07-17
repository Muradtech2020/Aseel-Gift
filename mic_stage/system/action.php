<?php
$load_addons = 'mic_stage';
require_once '../../../system/config_addons.php';

if (isset($_POST['generate_mic_stage_key'])) {
	if (!canManageAddons()) {
		echo json_encode(array('success' => false));
		exit;
	}
	try {
		$new_key = bin2hex(random_bytes(24));
	} catch (Exception $e) {
		$new_key = md5(uniqid('mic_stage', true));
	}
	$stmt = $mysqli->prepare("UPDATE boom_addons SET custom5 = ? WHERE addons = 'mic_stage'");
	if ($stmt) {
		$stmt->bind_param('s', $new_key);
		$stmt->execute();
		$stmt->close();
	}
	redisUpdateAddons('mic_stage');
	echo json_encode(array('success' => true, 'key' => $new_key));
	exit;
}

if (isset($_POST['save_mic_stage'])) {
	if (!canManageAddons()) {
		echo 0;
		exit;
	}

	$access = escape($_POST['mic_access'], true);
	$server = escape($_POST['mic_server']);
	$seats = escape($_POST['mic_seats'], true);
	$auto = escape($_POST['mic_auto'], true);
	$battle = escape($_POST['mic_battle'], true);
	$announce_rank = escape($_POST['mic_announce_rank'], true);
	$api_key = isset($_POST['mic_api_key']) ? trim($_POST['mic_api_key']) : '';

	if ($seats === false || $auto === false || $battle === false || $announce_rank === false) {
		echo 0;
		exit;
	}

	$access = ($access !== false && validRank($access)) ? (int) $access : 0;
	$server = substr($server, 0, 255);
	$seats = max(2, min(12, (int) $seats));
	$auto = ($auto == 1) ? 1 : 0;
	$battle = ($battle == 1) ? 1 : 0;
	$announce_rank = ($announce_rank !== false && validRank($announce_rank)) ? (int) $announce_rank : 200;
	$api_key = substr($api_key, 0, 64);

	$stmt = $mysqli->prepare("
		UPDATE boom_addons
		SET addons_access = ?,
			custom1 = ?,
			custom2 = ?,
			custom3 = ?,
			custom4 = ?,
			custom5 = IF(? = '', custom5, ?),
			custom6 = ?
		WHERE addons = 'mic_stage'
	");

	if ($stmt) {
		$stmt->bind_param('isiiissi', $access, $server, $seats, $auto, $battle, $api_key, $api_key, $announce_rank);
		$stmt->execute();
		$stmt->close();
	}

	redisUpdateAddons('mic_stage');
	echo 1;
	exit;
}

echo 0;
exit;
