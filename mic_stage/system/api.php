<?php
/**
 * تم تعديل الملف لدعم ميزة نبض الصوت وربط العمليات الحقيقية
 * + إضافة get_talking_state للي يدخل متأخر
 */
$load_addons = 'mic_stage';
require_once '../../../system/config_cron.php';

header('Content-Type: application/json; charset=utf-8');

function micStageApiResponse($success, $payload = array(), $status = 200)
{
	http_response_code($status);
	echo json_encode(array_merge(array('success' => (bool) $success), $payload));
	exit;
}

$raw = file_get_contents('php://input');
$input = array();
if ($raw) {
	$decoded = json_decode($raw, true);
	if (is_array($decoded)) {
		$input = $decoded;
	}
}
if (empty($input) && !empty($_POST)) {
	$input = $_POST;
}

$action = isset($input['action']) ? trim((string) $input['action']) : '';
$providedKey = isset($input['api_key']) ? trim((string) $input['api_key']) : '';
$settings = micStageSettings();
$savedKey = isset($settings['api_key']) ? trim((string) $settings['api_key']) : '';

if ($savedKey === '') {
	micStageApiResponse(false, array('error' => 'api_key_missing'), 403);
}

// دالة الأمان
if (!function_exists('hash_equals')) {
	function hash_equals($known_string, $user_string)
	{
		if (!is_string($known_string) || !is_string($user_string)) return false;
		if (strlen($known_string) !== strlen($user_string)) return false;
		$res = $known_string ^ $user_string;
		$ret = 0;
		for ($i = strlen($res) - 1; $i >= 0; $i--) $ret |= ord($res[$i]);
		return !$ret;
	}
}

if ($providedKey === '' || !hash_equals($savedKey, $providedKey)) {
	micStageApiResponse(false, array('error' => 'api_key_invalid'), 403);
}

if ($action === '') {
	micStageApiResponse(false, array('error' => 'action_required'), 400);
}

try {
	switch ($action) {
		case 'ping':
			micStageApiResponse(true, array('message' => 'pong'));
			break;

		// --- تحديث حالة الكلام (نبض الصوت) ---
		case 'slot_talking':
			$room_id = isset($input['room_id']) ? (int) $input['room_id'] : 0;
			$slot_id = isset($input['slot_id']) ? (int) $input['slot_id'] : 0;
			$is_talking = isset($input['is_talking']) ? (int) $input['is_talking'] : 0;

			if (!$room_id || !$slot_id) {
				micStageApiResponse(false, array('error' => 'missing_parameters'), 400);
			}

			micStageUpdateTalkingState($room_id, $slot_id, $is_talking);
			micStageApiResponse(true, array('is_talking' => $is_talking));
			break;

		// --- جلب حالة الكلام (للي يدخل متأخر) ---
		case 'get_talking_state':
			$room_id = isset($input['room_id']) ? (int)$input['room_id'] : 0;
			if (!$room_id) {
				micStageApiResponse(false, array('error' => 'room_id_required'), 400);
			}

			$slots = micStageGetActiveSlots($room_id);
			$talking = array();

			foreach ($slots as $slot) {
				$talking[(int)$slot['slot_id']] = (int)$slot['is_talking'];
			}

			micStageApiResponse(true, array('talking' => $talking));
			break;

		// --- عمليات الذهب والروبي ---
		case 'convert_points_to_ruby':
			$user_id = isset($input['user_id']) ? (int) $input['user_id'] : 0;
			$ruby_amount = isset($input['ruby_amount']) ? (int) $input['ruby_amount'] : 0;

			if (!$user_id || $ruby_amount <= 0) {
				micStageApiResponse(false, array('error' => 'invalid_parameters'), 400);
			}

			$result = micStageConvertPointsToRuby($user_id, $ruby_amount);
			if ($result === false) {
				micStageApiResponse(false, array('error' => 'conversion_failed'), 500);
			}
			micStageApiResponse(true, $result);
			break;

		case 'user_balance':
			$user_id = isset($input['user_id']) ? (int) $input['user_id'] : 0;
			if (!$user_id) {
				micStageApiResponse(false, array('error' => 'user_id_required'), 400);
			}
			$balance = micStageGetUserBalance($user_id);
			if (!$balance) {
				micStageApiResponse(false, array('error' => 'user_not_found'), 404);
			}
			micStageApiResponse(true, array(
				'user_id' => $balance['user_id'],
				'points' => $balance['gold'],
				'ruby' => $balance['ruby']
			));
			break;

		case 'sync_room':
			$room_id = isset($input['room_id']) ? (int) $input['room_id'] : 0;
			$mic_count = isset($input['mic_count']) ? (int) $input['mic_count'] : null;
			$allow_battle = isset($input['allow_battle']) ? (int) $input['allow_battle'] : null;
			$room = micStageEnsureRoom($room_id, $mic_count, $allow_battle);
			micStageApiResponse(true, array('room' => $room));
			break;

		case 'slot_claim':
			micStageClaimSlot(
				(int)$input['room_id'],
				(int)$input['slot_id'],
				(int)$input['user_id'],
				$input['user_name'],
				$input['avatar'],
				$input['producer_id'],
				(int)$input['is_muted']
			);
			micStageApiResponse(true);
			break;

		case 'slot_release':
			micStageReleaseSlot(
				(int)$input['room_id'],
				(int)$input['slot_id'],
				(int)$input['user_id']
			);
			micStageApiResponse(true);
			break;

		case 'user_details':
			$user = userDetails((int)$input['user_id']);
			if (empty($user)) {
				micStageApiResponse(false, array('error' => 'user_not_found'), 404);
			}
			micStageApiResponse(true, array(
				'user_id' => (int)$user['user_id'],
				'user_name' => $user['user_name'],
				'avatar' => function_exists('myAvatar') ? myAvatar($user['user_tumb']) : $user['user_tumb']
			));
			break;

		default:
			micStageApiResponse(false, array('error' => 'unknown_action'), 400);
	}
} catch (Exception $e) {
	micStageApiResponse(false, array(
		'error' => 'server_error',
		'message' => $e->getMessage()
	), 500);
}
