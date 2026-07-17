<?php
if (!defined('BOOM')) {
	die();
}

function micStageSettings()
{
	static $cache = null;
	if ($cache !== null) {
		return $cache;
	}
	$addon = addonsDetails('mic_stage');
	if (empty($addon)) {
		$cache = array(
		'access' => 0,
		'server' => '',
		'seats' => 4,
		'auto_connect' => 1,
		'allow_battle' => 1,
		'api_key' => '',
		'announce_rank' => 200,
		);
		return $cache;
	}
	$cache = array(
		'access' => isset($addon['addons_access']) ? (int) $addon['addons_access'] : 0,
		'server' => trim($addon['custom1']),
		'seats' => max(1, min(12, (int) $addon['custom2'])),
		'auto_connect' => (isset($addon['custom3']) && $addon['custom3'] !== '') ? (int) $addon['custom3'] : 1,
		'allow_battle' => (isset($addon['custom4']) && $addon['custom4'] !== '') ? (int) $addon['custom4'] : 1,
		'api_key' => !empty($addon['custom5']) ? trim($addon['custom5']) : '',
		'announce_rank' => isset($addon['custom6']) ? (int) $addon['custom6'] : 200,
	);
	return $cache;
}

function micStageIsEnabled()
{
	return boomAllow(1) && !empty(addonsDetails('mic_stage'));
}

function micStageChannelId($room_id)
{
	$room = trim((string) $room_id);
	if ($room === '') {
		return '';
	}
	return (strpos($room, 'room_') === 0) ? $room : 'room_' . $room;
}

function micStageGetRoom($room_id)
{
	global $mysqli;
	$room_id = (int) $room_id;
	if (!$room_id) {
		return null;
	}
	$stmt = $mysqli->prepare("SELECT * FROM ms_rooms WHERE room_id = ? LIMIT 1");
	if (!$stmt) {
		return null;
	}
	$stmt->bind_param('i', $room_id);
	$stmt->execute();
	$result = $stmt->get_result();
	$data = $result->fetch_assoc();
	$stmt->close();
	return $data ?: null;
}

function micStageEnsureRoom($room_id, $mic_count = null, $allow_battle = null)
{
	global $mysqli;
	$room_id = (int) $room_id;
	if (!$room_id) {
		return null;
	}
	$channel_id = micStageChannelId($room_id);
	$mic_count = ($mic_count !== null) ? max(1, min(12, (int) $mic_count)) : null;
	$allow_battle = ($allow_battle !== null) ? (int) !empty($allow_battle) : null;

	$current = micStageGetRoom($room_id);
	if (!$current) {
		$insert_mic = ($mic_count !== null) ? $mic_count : 4;
		$insert_battle = ($allow_battle !== null) ? $allow_battle : 1;
		$stmt = $mysqli->prepare("INSERT INTO ms_rooms (room_id, channel_id, mic_count, allow_battle) VALUES (?,?,?,?)");
		if ($stmt) {
			$stmt->bind_param('isii', $room_id, $channel_id, $insert_mic, $insert_battle);
			$stmt->execute();
			$stmt->close();
		}
	} else {
		$updates = array();
		$params = array();
		$types = '';
		if (!empty($channel_id) && $current['channel_id'] !== $channel_id) {
			$updates[] = 'channel_id = ?';
			$types .= 's';
			$params[] = $channel_id;
		}
		if ($mic_count !== null && (int) $current['mic_count'] !== $mic_count) {
			$updates[] = 'mic_count = ?';
			$types .= 'i';
			$params[] = $mic_count;
		}
		if ($allow_battle !== null && (int) $current['allow_battle'] !== $allow_battle) {
			$updates[] = 'allow_battle = ?';
			$types .= 'i';
			$params[] = $allow_battle;
		}
		if (!empty($updates)) {
			$types .= 'i';
			$params[] = $room_id;
			$stmt = $mysqli->prepare("UPDATE ms_rooms SET " . implode(',', $updates) . " WHERE room_id = ?");
			if ($stmt) {
				$stmt->bind_param($types, ...$params);
				$stmt->execute();
				$stmt->close();
			}
		}
	}
	return micStageGetRoom($room_id);
}

function micStageRecordHistory($room_id, $slot_id, $user_id, $action, $payload = array())
{
	global $mysqli;
	$room_id = (int) $room_id;
	$slot_id = (int) $slot_id;
	$user_id = (int) $user_id;
	$action = substr(trim((string) $action), 0, 16);
	$json = '';
	if (!empty($payload)) {
		$json = json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
	}
	$stmt = $mysqli->prepare("INSERT INTO ms_mic_history (room_id, slot_id, user_id, action, payload) VALUES (?,?,?,?,?)");
	if ($stmt) {
		$stmt->bind_param('iiiss', $room_id, $slot_id, $user_id, $action, $json);
		$stmt->execute();
		$stmt->close();
	}
}

function micStageClaimSlot($room_id, $slot_id, $user_id, $user_name = '', $avatar = '', $producer_id = '', $is_muted = 0)
{
	global $mysqli;
	$room_id = (int) $room_id;
	$slot_id = (int) $slot_id;
	$user_id = (int) $user_id;
	if (!$room_id || !$slot_id || !$user_id) {
		return false;
	}
	if (micStageIsUserBanned($room_id, $user_id)) {
		return 'banned';
	}
	$room = micStageEnsureRoom($room_id);
	$mic_limit = isset($room['mic_count']) ? (int) $room['mic_count'] : 0;
	if ($mic_limit > 0 && ($slot_id < 1 || $slot_id > $mic_limit)) {
		return 'invalid_slot';
	}
	$user_name = substr(trim((string) $user_name), 0, 100);
	$avatar = substr(trim((string) $avatar), 0, 255);
	$producer_id = substr(trim((string) $producer_id), 0, 64);
	$is_muted = (int) !empty($is_muted);

	$current = null;
	$stmt = $mysqli->prepare("SELECT user_id FROM ms_mic_slots WHERE room_id = ? AND slot_id = ? AND released_at IS NULL LIMIT 1");
	if ($stmt) {
		$stmt->bind_param('ii', $room_id, $slot_id);
		$stmt->execute();
		$result = $stmt->get_result();
		$current = $result->fetch_assoc();
		$stmt->close();
	}
	if ($current && !empty($current['user_id']) && (int) $current['user_id'] !== $user_id) {
		return 'occupied';
	}

	$stmt = $mysqli->prepare("
		UPDATE ms_mic_slots
		SET released_at = NOW(), is_talking = 0, producer_id = NULL
		WHERE room_id = ? AND user_id = ? AND slot_id <> ? AND released_at IS NULL
	");
	if ($stmt) {
		$stmt->bind_param('iii', $room_id, $user_id, $slot_id);
		$stmt->execute();
		$stmt->close();
	}

	$stmt = $mysqli->prepare("
		INSERT INTO ms_mic_slots (room_id, slot_id, user_id, user_name, avatar, producer_id, is_muted, is_talking, claimed_at, released_at)
		VALUES (?,?,?,?,?,?,?,0,NOW(),NULL)
		ON DUPLICATE KEY UPDATE
			user_id = VALUES(user_id),
			user_name = VALUES(user_name),
			avatar = VALUES(avatar),
			producer_id = VALUES(producer_id),
			is_muted = VALUES(is_muted),
			is_talking = VALUES(is_talking),
			claimed_at = VALUES(claimed_at),
			released_at = NULL
	");
	if ($stmt) {
		$stmt->bind_param('iiisssi', $room_id, $slot_id, $user_id, $user_name, $avatar, $producer_id, $is_muted);
		$stmt->execute();
		$stmt->close();
	}

	micStageRecordHistory($room_id, $slot_id, $user_id, 'claim', array(
		'producer_id' => $producer_id,
		'user_name' => $user_name,
	));
	return true;
}

function micStageReleaseSlot($room_id, $slot_id, $user_id = null, $reason = 'leave')
{
	global $mysqli;
	$room_id = (int) $room_id;
	$slot_id = (int) $slot_id;
	$user_id = ($user_id !== null) ? (int) $user_id : null;
	if (!$room_id || !$slot_id) {
		return false;
	}
	$query = "UPDATE ms_mic_slots SET released_at = NOW(), is_talking = 0, producer_id = NULL WHERE room_id = ? AND slot_id = ? AND released_at IS NULL";
	$types = 'ii';
	$params = array($room_id, $slot_id);
	if ($user_id) {
		$query .= " AND user_id = ?";
		$types .= 'i';
		$params[] = $user_id;
	}
	$stmt = $mysqli->prepare($query);
	if ($stmt) {
		$stmt->bind_param($types, ...$params);
		$stmt->execute();
		$affected = $stmt->affected_rows;
		$stmt->close();
		if ($affected > 0) {
			micStageRecordHistory($room_id, $slot_id, (int) $user_id, $reason ?: 'leave');
			return true;
		}
	}
	return false;
}

function micStageUpdateMuteState($room_id, $slot_id, $is_muted)
{
	global $mysqli;
	$room_id = (int) $room_id;
	$slot_id = (int) $slot_id;
	$is_muted = (int) !empty($is_muted);
	$stmt = $mysqli->prepare("UPDATE ms_mic_slots SET is_muted = ? WHERE room_id = ? AND slot_id = ? AND released_at IS NULL");
	if ($stmt) {
		$stmt->bind_param('iii', $is_muted, $room_id, $slot_id);
		$stmt->execute();
		$stmt->close();
	}
}

function micStageUpdateTalkingState($room_id, $slot_id, $is_talking)
{
	global $mysqli;
	$room_id = (int) $room_id;
	$slot_id = (int) $slot_id;
	$is_talking = (int) !empty($is_talking);
	$stmt = $mysqli->prepare("UPDATE ms_mic_slots SET is_talking = ? WHERE room_id = ? AND slot_id = ? AND released_at IS NULL");
	if ($stmt) {
		$stmt->bind_param('iii', $is_talking, $room_id, $slot_id);
		$stmt->execute();
		$stmt->close();
	}
}

function micStageGetActiveSlots($room_id)
{
	global $mysqli;
	$room_id = (int) $room_id;
	if (!$room_id) {
		return array();
	}
	$stmt = $mysqli->prepare("
		SELECT s.*, IFNULL(u.user_rank, 0) AS user_rank, IFNULL(u.user_role, 0) AS user_role
		FROM ms_mic_slots s
		LEFT JOIN boom_users u ON u.user_id = s.user_id
		WHERE s.room_id = ? AND s.released_at IS NULL
		ORDER BY s.slot_id ASC
	");
	if (!$stmt) {
		return array();
	}
	$stmt->bind_param('i', $room_id);
	$stmt->execute();
	$result = $stmt->get_result();
	$list = array();
	while ($row = $result->fetch_assoc()) {
		$list[] = $row;
	}
	$stmt->close();
	return $list;
}

function micStageCreateInvite($invite_uuid, $room_id, $slot_id, $sender_id, $target_id)
{
	global $mysqli;
	$invite_uuid = substr(trim((string) $invite_uuid), 0, 36);
	$room_id = (int) $room_id;
	$slot_id = ($slot_id !== null) ? (int) $slot_id : null;
	$sender_id = (int) $sender_id;
	$target_id = (int) $target_id;
	if (!$invite_uuid || !$room_id || !$sender_id || !$target_id) {
		return false;
	}
	$status = 'pending';
	if ($slot_id === null) {
		$stmt = $mysqli->prepare("REPLACE INTO ms_invites (invite_uuid, room_id, sender_id, target_id, status, created_at) VALUES (?,?,?,?,?,NOW())");
		if ($stmt) {
			$stmt->bind_param('siiis', $invite_uuid, $room_id, $sender_id, $target_id, $status);
			$stmt->execute();
			$stmt->close();
		}
	} else {
		$stmt = $mysqli->prepare("REPLACE INTO ms_invites (invite_uuid, room_id, slot_id, sender_id, target_id, status, created_at) VALUES (?,?,?,?,?,?,NOW())");
		if ($stmt) {
			$stmt->bind_param('siiiis', $invite_uuid, $room_id, $slot_id, $sender_id, $target_id, $status);
			$stmt->execute();
			$stmt->close();
		}
	}
	return true;
}

function micStageUpdateInviteStatus($invite_uuid, $status)
{
	global $mysqli;
	$invite_uuid = substr(trim((string) $invite_uuid), 0, 36);
	$status = in_array($status, array('pending', 'accepted', 'declined', 'expired', 'canceled'), true) ? $status : 'pending';
	if (!$invite_uuid) {
		return false;
	}
	$stmt = $mysqli->prepare("UPDATE ms_invites SET status = ?, responded_at = NOW() WHERE invite_uuid = ?");
	if ($stmt) {
		$stmt->bind_param('ss', $status, $invite_uuid);
		$stmt->execute();
		$stmt->close();
	}
	return true;
}

function micStageGetInvites($room_id, $status = 'pending')
{
	global $mysqli;
	$room_id = (int) $room_id;
	if (!$room_id) {
		return array();
	}
	$query = "SELECT * FROM ms_invites WHERE room_id = ? AND status = ? ORDER BY created_at DESC";
	$stmt = $mysqli->prepare($query);
	if (!$stmt) {
		return array();
	}
	$stmt->bind_param('is', $room_id, $status);
	$stmt->execute();
	$result = $stmt->get_result();
	$list = array();
	while ($row = $result->fetch_assoc()) {
		$list[] = $row;
	}
	$stmt->close();
	return $list;
}

function micStageAddBan($room_id, $user_id, $banned_by, $reason = '', $expires_at = null)
{
	global $mysqli;
	$room_id = (int) $room_id;
	$user_id = (int) $user_id;
	$banned_by = (int) $banned_by;
	if (!$room_id || !$user_id || !$banned_by) {
		return false;
	}
	$reason = substr(trim((string) $reason), 0, 255);
	$expires = null;
	if (!empty($expires_at)) {
		$timestamp = strtotime($expires_at);
		if ($timestamp !== false) {
			$expires = date('Y-m-d H:i:s', $timestamp);
		}
	}
	if ($expires) {
		$stmt = $mysqli->prepare("
			REPLACE INTO ms_mic_bans (room_id, user_id, banned_by, reason, expires_at, created_at)
			VALUES (?,?,?,?,?,NOW())
		");
		if ($stmt) {
			$stmt->bind_param('iiiss', $room_id, $user_id, $banned_by, $reason, $expires);
			$stmt->execute();
			$stmt->close();
		}
	} else {
		$stmt = $mysqli->prepare("
			REPLACE INTO ms_mic_bans (room_id, user_id, banned_by, reason, created_at)
			VALUES (?,?,?,?,NOW())
		");
		if ($stmt) {
			$stmt->bind_param('iiis', $room_id, $user_id, $banned_by, $reason);
			$stmt->execute();
			$stmt->close();
		}
	}
	return true;
}

function micStageRemoveBan($room_id, $user_id)
{
	global $mysqli;
	$room_id = (int) $room_id;
	$user_id = (int) $user_id;
	if (!$room_id || !$user_id) {
		return false;
	}
	$stmt = $mysqli->prepare("DELETE FROM ms_mic_bans WHERE room_id = ? AND user_id = ?");
	if ($stmt) {
		$stmt->bind_param('ii', $room_id, $user_id);
		$stmt->execute();
		$stmt->close();
	}
	return true;
}

function micStageGetBans($room_id)
{
	global $mysqli;
	$room_id = (int) $room_id;
	if (!$room_id) {
		return array();
	}
	$query = "
		SELECT b.*, u.user_name AS username, staff.user_name AS staff_name
		FROM ms_mic_bans b
		LEFT JOIN boom_users u ON u.user_id = b.user_id
		LEFT JOIN boom_users staff ON staff.user_id = b.banned_by
		WHERE b.room_id = ? AND (b.expires_at IS NULL OR b.expires_at > NOW())
		ORDER BY b.created_at DESC
	";
	$stmt = $mysqli->prepare($query);
	if (!$stmt) {
		return array();
	}
	$stmt->bind_param('i', $room_id);
	$stmt->execute();
	$result = $stmt->get_result();
	$list = array();
	while ($row = $result->fetch_assoc()) {
		$list[] = array(
			'room_id' => (int) $row['room_id'],
			'user_id' => (int) $row['user_id'],
			'username' => !empty($row['username']) ? $row['username'] : ('User ' . (int) $row['user_id']),
			'banned_by' => (int) $row['banned_by'],
			'staff_id' => (int) $row['banned_by'],
			'staff_name' => !empty($row['staff_name']) ? $row['staff_name'] : '',
			'reason' => isset($row['reason']) ? $row['reason'] : '',
			'expires_at' => isset($row['expires_at']) ? $row['expires_at'] : null,
			'created_at' => isset($row['created_at']) ? $row['created_at'] : null,
		);
	}
	$stmt->close();
	return $list;
}

function micStageIsUserBanned($room_id, $user_id)
{
	global $mysqli;
	$room_id = (int) $room_id;
	$user_id = (int) $user_id;
	if (!$room_id || !$user_id) {
		return false;
	}
	$stmt = $mysqli->prepare("
		SELECT 1
		FROM ms_mic_bans
		WHERE room_id = ? AND user_id = ? AND (expires_at IS NULL OR expires_at > NOW())
		LIMIT 1
	");
	if (!$stmt) {
		return false;
	}
	$stmt->bind_param('ii', $room_id, $user_id);
	$stmt->execute();
	$stmt->store_result();
	$is_banned = $stmt->num_rows > 0;
	$stmt->close();
	return $is_banned;
}

function micStageGetActiveBattle($room_id)
{
	global $mysqli;
	$room_id = (int) $room_id;
	if (!$room_id) {
		return null;
	}
	$stmt = $mysqli->prepare("SELECT * FROM ms_battles WHERE room_id = ? AND state IN ('preparing','active') ORDER BY id DESC LIMIT 1");
	if (!$stmt) {
		return null;
	}
	$stmt->bind_param('i', $room_id);
	$stmt->execute();
	$result = $stmt->get_result();
	$data = $result->fetch_assoc();
	$stmt->close();
	return $data ?: null;
}

function micStageStartBattle($room_id, $created_by, $state = 'active', $started_at = null, $ends_at = null)
{
	global $mysqli;
	$room_id = (int) $room_id;
	$created_by = (int) $created_by;
	if (!$room_id || !$created_by) {
		return false;
	}
	$state = in_array($state, array('idle', 'preparing', 'active', 'ended'), true) ? $state : 'active';
	$start = $started_at ? date('Y-m-d H:i:s', strtotime($started_at)) : date('Y-m-d H:i:s');
	$end = $ends_at ? date('Y-m-d H:i:s', strtotime($ends_at)) : null;

	$mysqli->query("UPDATE ms_battles SET state = 'ended' WHERE room_id = {$room_id} AND state IN ('preparing','active')");

	$stmt = $mysqli->prepare("
		INSERT INTO ms_battles (room_id, state, started_at, ends_at, created_by, created_at)
		VALUES (?,?,?,?,?,NOW())
	");
	if ($stmt) {
		$stmt->bind_param('isssi', $room_id, $state, $start, $end, $created_by);
		$stmt->execute();
		$battle_id = $stmt->insert_id;
		$stmt->close();
		return $battle_id;
	}
	return false;
}

function micStageUpdateBattleScore($battle_id, $team_id, $user_id, $points_delta, $gift_id = null)
{
	global $mysqli;
	$battle_id = (int) $battle_id;
	$team_id = (int) $team_id;
	$user_id = (int) $user_id;
	$points_delta = (int) $points_delta;
	if (!$battle_id || !$team_id || !$user_id || !$points_delta) {
		return false;
	}
	$gift_id = $gift_id ? (int) $gift_id : null;

	$stmt = $mysqli->prepare("
		INSERT INTO ms_battle_scores (battle_id, team_id, user_id, points, last_gift_id)
		VALUES (?,?,?,?,?)
		ON DUPLICATE KEY UPDATE
			points = points + VALUES(points),
			last_gift_id = VALUES(last_gift_id),
			updated_at = CURRENT_TIMESTAMP
	");
	if ($stmt) {
		$gift_ref = $gift_id ?: 0;
		$stmt->bind_param('iiiii', $battle_id, $team_id, $user_id, $points_delta, $gift_ref);
		$stmt->execute();
		$stmt->close();
	}
	return true;
}

function micStageFinishBattle($battle_id, $winner_team = null, $rewards = array())
{
	global $mysqli;
	$battle_id = (int) $battle_id;
	if (!$battle_id) {
		return false;
	}
	if ($winner_team !== null) {
		$winner_team = (int) $winner_team;
		$stmt = $mysqli->prepare("UPDATE ms_battles SET state = 'ended', winner_team = ?, ends_at = NOW() WHERE id = ?");
		if ($stmt) {
			$stmt->bind_param('ii', $winner_team, $battle_id);
			$stmt->execute();
			$stmt->close();
		}
	} else {
		$mysqli->query("UPDATE ms_battles SET state = 'ended', ends_at = NOW() WHERE id = {$battle_id}");
	}

	if (!empty($rewards) && is_array($rewards)) {
		foreach ($rewards as $reward) {
			$user_id = isset($reward['user_id']) ? (int) $reward['user_id'] : 0;
			if (!$user_id) {
				continue;
			}
			$user = userDetails($user_id);
			if (empty($user)) {
				continue;
			}
			if (!empty($reward['gold'])) {
				addGold($user, (int) $reward['gold']);
			}
			if (!empty($reward['ruby'])) {
				addRuby($user, (int) $reward['ruby']);
			}
		}
	}
	return true;
}

function micStageLogGift($room_id, $sender_id, $receiver_id, $gift_code, $gift_value, $quantity, $currency = 'gold', $battle_id = null, $is_battle = false)
{
	global $mysqli;
	$room_id = (int) $room_id;
	$sender_id = (int) $sender_id;
	$receiver_id = $receiver_id !== null ? (int) $receiver_id : null;
	$gift_code = substr(trim((string) $gift_code), 0, 64);
	$gift_value = max(0, (int) $gift_value);
	$quantity = max(1, (int) $quantity);
	$total = $gift_value * $quantity;
	$currency = ($currency === 'ruby') ? 'ruby' : 'gold';
	$battle_id = $battle_id ? (int) $battle_id : null;
	$is_battle = (int) !empty($is_battle);

	if (!$room_id || !$sender_id || !$gift_code) {
		return false;
	}

	if ($gift_value <= 0 || $total <= 0) {
		$gift = null;
		if (is_numeric($gift_code)) {
			$gift = micStageGiftDetails((int) $gift_code);
		}
		if ($gift) {
			$gift_value = max(0, (int) $gift['cost']);
			$total = $gift_value * $quantity;
			$currency = ((int) $gift['method'] === 2) ? 'ruby' : 'gold';
			$gift_code = (string) $gift['id'];
		}
	}

	if (!$total) {
		return false;
	}

	$sender = userDetails($sender_id);
	if (empty($sender)) {
		return false;
	}

	$mysqli->begin_transaction();
	try {
		if ($currency === 'ruby') {
			if (!isset($sender['user_ruby']) || $sender['user_ruby'] < $total) {
				throw new Exception('insufficient_ruby');
			}
			removeRuby($sender, $total);
		} else {
			if (!isset($sender['user_gold']) || $sender['user_gold'] < $total) {
				throw new Exception('insufficient_gold');
			}
			removeGold($sender, $total);
		}

		$stmt = $mysqli->prepare("
			INSERT INTO ms_gift_log (room_id, battle_id, sender_id, receiver_id, gift_code, gift_value, quantity, total_value, currency, is_battle, created_at)
			VALUES (?,?,?,?,?,?,?,?,?,?,NOW())
		");
		if ($stmt) {
			$battle_ref = $battle_id ?: 0;
			$receiver_ref = $receiver_id ?: 0;
			$stmt->bind_param(
				'iiiisiiisi',
				$room_id,
				$battle_ref,
				$sender_id,
				$receiver_ref,
				$gift_code,
				$gift_value,
				$quantity,
				$total,
				$currency,
				$is_battle
			);
			$stmt->execute();
			$stmt->close();
		}
		$mysqli->commit();
	} catch (Exception $e) {
		$mysqli->rollback();
		return false;
	}
	return true;
}

function micStageGetState($room_id)
{
	$room = micStageEnsureRoom($room_id);
	$settings = micStageSettings();
	return array(
		'room' => $room,
		'slots' => micStageGetActiveSlots($room_id),
		'invites' => micStageGetInvites($room_id),
		'bans' => micStageGetBans($room_id),
		'battle' => micStageGetActiveBattle($room_id),
		'settings' => array(
			'announce_rank' => isset($settings['announce_rank']) ? (int) $settings['announce_rank'] : 0,
		),
	);
}

function micStageGiftList()
{
	global $mysqli;
	$list = array();
	$query = $mysqli->query("
		SELECT id, gift_title, gift_cost, gift_method, gift_image
		FROM boom_gift
		ORDER BY gift_rank ASC, id ASC
	");
	if ($query) {
		while ($row = $query->fetch_assoc()) {
			$list[] = array(
				'id' => (int) $row['id'],
				'title' => $row['gift_title'],
				'cost' => (int) $row['gift_cost'],
				'method' => (int) $row['gift_method'],
				'image' => $row['gift_image'],
			);
		}
	}
	return $list;
}

function micStageGiftDetails($gift_id)
{
	global $mysqli;
	$gift_id = (int) $gift_id;
	if (!$gift_id) {
		return null;
	}
	$stmt = $mysqli->prepare("
		SELECT id, gift_title, gift_cost, gift_method, gift_image
		FROM boom_gift
		WHERE id = ?
		LIMIT 1
	");
	if (!$stmt) {
		return null;
	}
	$stmt->bind_param('i', $gift_id);
	$stmt->execute();
	$result = $stmt->get_result();
	$data = $result->fetch_assoc();
	$stmt->close();
	return $data ?: null;
}

function micStageConvertPointsToRuby($user_id, $ruby_amount, $rate = 10)
{
	global $mysqli;
	$user_id = (int) $user_id;
	$ruby_amount = (int) $ruby_amount;
	$rate = max(1, (int) $rate);
	if ($user_id <= 0 || $ruby_amount <= 0) {
		return false;
	}
	if (!$mysqli || !$mysqli instanceof mysqli) {
		return false;
	}
	$points_required = $ruby_amount * $rate;
	$mysqli->begin_transaction();
	try {
		$stmt = $mysqli->prepare("SELECT user_gold, user_ruby FROM boom_users WHERE user_id = ? LIMIT 1 FOR UPDATE");
		if (!$stmt) {
			throw new Exception('user_not_found');
		}
		$stmt->bind_param('i', $user_id);
		$stmt->execute();
		$result = $stmt->get_result();
		$current = $result->fetch_assoc();
		$stmt->close();
		if (!$current) {
			throw new Exception('user_not_found');
		}
		$current_points = isset($current['user_gold']) ? (int) $current['user_gold'] : 0;
		$current_ruby = isset($current['user_ruby']) ? (int) $current['user_ruby'] : 0;
		if ($current_points < $points_required) {
			throw new Exception('insufficient_points');
		}
		$new_points = $current_points - $points_required;
		$new_ruby = $current_ruby + $ruby_amount;
		$update = $mysqli->prepare("UPDATE boom_users SET user_gold = ?, user_ruby = ? WHERE user_id = ?");
		if (!$update) {
			throw new Exception('conversion_failed');
		}
		$update->bind_param('iii', $new_points, $new_ruby, $user_id);
		$update->execute();
		$update->close();
		$mysqli->commit();
		return array(
			'user_id' => $user_id,
			'points_deducted' => $points_required,
			'ruby_added' => $ruby_amount,
			'new_points' => $new_points,
			'new_ruby' => $new_ruby,
		);
	} catch (Exception $e) {
		$mysqli->rollback();
		throw $e;
	}
}

function micStageGetUserBalance($user_id)
{
	$user = userDetails($user_id);
	if (empty($user)) {
		return null;
	}
	return array(
		'user_id' => (int) $user['user_id'],
		'gold' => isset($user['user_gold']) ? (int) $user['user_gold'] : 0,
		'ruby' => isset($user['user_ruby']) ? (int) $user['user_ruby'] : 0,
	);
}
