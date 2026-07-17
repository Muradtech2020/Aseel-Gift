<?php
if (!defined('BOOM')) {
	die();
}

if (!function_exists('micStageSettings')) {
	require_once BOOM_PATH . '/addons/mic_stage/system/addons_function.php';
}

$config = micStageSettings();
$bbfv = boomFileVersion();
$addonBase = 'addons/mic_stage/files/';
global $data;
$minAccess = isset($config['access']) ? (int) $config['access'] : 0;
if (!isset($data) || !is_array($data) || ($minAccess > 0 && !boomAllow($minAccess))) {
	return;
}
$currentUserName = isset($data['user_name']) ? $data['user_name'] : '';
$rawAvatar = isset($data['user_tumb']) ? $data['user_tumb'] : '';
$userAvatar = function_exists('myAvatar') ? myAvatar($rawAvatar) : $rawAvatar;
$nameBg = isset($data['name_bg']) ? $data['name_bg'] : '';
$nameBgShadow = isset($data['name_bg_shadow']) ? $data['name_bg_shadow'] : '';
$nameClass = isset($data['user_color']) ? $data['user_color'] : '';
$nameFont = isset($data['user_font']) ? $data['user_font'] : '';
$avatarBorder = isset($data['av_border']) ? $data['av_border'] : '';
$profileBorder = isset($data['border']) ? $data['border'] : '';
?>
<script data-cfasync="false">
(function () {
	var defaults = {
		mic_rank: 0,
		mic_status: {},
		mic_ui: {},
		mic_update: function () {},
		mic_invite: {},
		mic_invite_sent: [],
		mic_invite_received: [],
		mic_invite_error: '',
		mic_invite_response: null,
		mic_invite_accepted_slot: null,
		mic_invite_declined: null,
		mic_ban_notification: null,
		mic_container_folded: false
	};

	Object.keys(defaults).forEach(function (key) {
		if (typeof window[key] === 'undefined' || window[key] === null) {
			window[key] = defaults[key];
		}
	});
})();
</script>
<style>
	.mic-announcement-overlay {
		position: fixed;
		inset: 0;
		display: none;
		align-items: center;
		justify-content: center;
		padding: 20px;
		background: rgba(10, 12, 24, 0.65);
		backdrop-filter: blur(6px);
		z-index: 9999;
	}
	.mic-announcement-overlay.active {
		display: flex;
	}
	.mic-announcement-card {
		width: min(480px, 90vw);
		background: rgba(20, 22, 35, 0.95);
		border-radius: 18px;
		border: 1px solid rgba(255, 255, 255, 0.08);
		box-shadow: 0 20px 45px rgba(0, 0, 0, 0.45);
		padding: 22px;
		color: #f7f8fb;
		position: relative;
		overflow: hidden;
	}
	.mic-announcement-close {
		position: absolute;
		top: 14px;
		right: 14px;
		width: 36px;
		height: 36px;
		border-radius: 50%;
		border: none;
		background: rgba(255, 255, 255, 0.1);
		color: #fff;
		font-size: 18px;
		cursor: pointer;
		transition: background 0.2s ease;
	}
	.mic-announcement-close:hover {
		background: rgba(255, 255, 255, 0.2);
	}
	.mic-announcement-user {
		display: flex;
		align-items: center;
		gap: 12px;
		margin-bottom: 16px;
	}
	.mic-announcement-avatar {
		width: 64px;
		height: 64px;
		border-radius: 16px;
		overflow: hidden;
		position: relative;
		display: inline-flex;
		align-items: center;
		justify-content: center;
	}
	.mic-announcement-avatar img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		border-radius: 14px;
	}
	.mic-announcement-avatar-fallback {
		width: 100%;
		height: 100%;
		display: flex;
		align-items: center;
		justify-content: center;
		font-size: 24px;
		color: #c5ceff;
		background: rgba(255, 255, 255, 0.05);
		border-radius: 14px;
	}
	.mic-announcement-meta {
		display: flex;
		flex-direction: column;
		gap: 6px;
	}
	.mic-announcement-name {
		font-size: 18px;
		font-weight: 600;
	}
	.mic-announcement-badge {
		font-size: 12px;
		text-transform: uppercase;
		letter-spacing: 0.08em;
		color: #9fb7ff;
	}
	.mic-announcement-message {
		padding: 16px;
		background: rgba(255, 255, 255, 0.05);
		border-radius: 14px;
		font-size: 15px;
		line-height: 1.6;
		color: #fdfdfd;
		margin-bottom: 18px;
	}
	.mic-announcement-footer {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
		font-size: 13px;
		color: #c5ceff;
	}
	.mic-announcement-timer {
		height: 6px;
		border-radius: 999px;
		background: rgba(255, 255, 255, 0.1);
		overflow: hidden;
		flex: 1;
	}
	.mic-announcement-timer-fill {
		height: 100%;
		width: 100%;
		background: linear-gradient(90deg, #5a8dff, #9c63ff);
		transition: width 0.2s linear;
	}
	.mic-announcement-composer {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}
	.mic-announcement-composer textarea {
		width: 100%;
		min-height: 120px;
		border-radius: 12px;
		background: rgba(20, 20, 35, 0.85);
		color: #f4f6ff;
		border: 1px solid rgba(255, 255, 255, 0.15);
		padding: 12px;
		resize: vertical;
	}
	.mic-announcement-composer textarea:focus {
		border-color: #5a8dff;
		outline: none;
		box-shadow: 0 0 0 2px rgba(90, 141, 255, 0.25);
	}
	.mic-announcement-hint {
		font-size: 13px;
		color: #c5ceff;
		margin: 0;
	}
	.mic-announcement-actions {
		display: flex;
		justify-content: flex-end;
	}
</style>
<script data-cfasync="false">
(function () {
	if (window.micStageLogger) {
		return;
	}

	var history = [];
	var maxEntries = 300;
	var enabled = true;

	function sliceArgs(source) {
		return Array.prototype.slice.call(source || []);
	}

	function normalizeEntry(entry, fallbackArgs) {
		var base = (entry && typeof entry === 'object' && !Array.isArray(entry)) ? entry : { label: entry };
		var normalized = {
			time: (typeof base.time === 'number') ? base.time : Date.now(),
			label: base.label || base.event || 'log',
			event: base.event || null,
			args: Array.isArray(base.args) ? sliceArgs(base.args) : sliceArgs(fallbackArgs)
		};
		if (!normalized.args.length && base.args && !Array.isArray(base.args)) {
			normalized.args = [base.args];
		}
		if (typeof base.seat !== 'undefined' && typeof normalized.seat === 'undefined') {
			normalized.seat = base.seat;
		}
		if (typeof base.data !== 'undefined' && typeof normalized.data === 'undefined') {
			normalized.data = base.data;
		}
		return normalized;
	}

	var logger = {
		history: history,
		record: function (entry) {
			var payload = normalizeEntry(entry, sliceArgs(arguments).slice(1));
			history.push(payload);
			if (history.length > maxEntries) {
				history.shift();
			}
			if (enabled && typeof console !== 'undefined' && typeof console.debug === 'function') {
				console.debug('[MicStageLogger]', payload.label || payload.event || 'log', payload);
			}
			return payload;
		},
		enable: function () {
			enabled = true;
		},
		disable: function () {
			enabled = false;
		},
		clear: function () {
			history.length = 0;
		},
		getEvents: function (filter) {
			if (!filter) {
				return history.slice();
			}
			return history.filter(function (event) {
				return event.label === filter || event.event === filter;
			});
		},
		bindSocket: function (socket) {
			if (!socket || socket.__micLoggerWrapped) {
				return socket;
			}
			var self = this;
			var emit = socket.emit && socket.emit.bind(socket);
			if (emit) {
				socket.emit = function (eventName) {
					var args = sliceArgs(arguments).slice(1);
					self.record({ label: 'socket.emit', event: eventName, args: args });
					return emit.apply(socket, arguments);
				};
			}
			if (typeof socket.onAny === 'function') {
				socket.onAny(function (eventName) {
					var payload = {
						label: 'socket.on',
						event: eventName,
						args: sliceArgs(arguments).slice(1)
					};
					self.record(payload);
				});
			}
			socket.__micLoggerWrapped = true;
			return socket;
		}
	};

	document.addEventListener('click', function (evt) {
		if (!evt || !evt.target) {
			return;
		}
		var seat = typeof evt.target.closest === 'function' ? evt.target.closest('.star_audio') : null;
		if (!seat) {
			return;
		}
		var icon = seat.querySelector('.icon[id^="avatar_mic"]');
		var seatId = icon ? icon.id : (seat.id || 'unknown');
		logger.record({
			label: 'ui.click',
			event: 'seat_click',
			seat: seatId,
			args: [seatId]
		});
	}, true);

	window.micStageLogger = logger;
})();
</script>
<script data-cfasync="false">
(function () {
	var micGlobals = <?php echo json_encode(array(
		'user_name' => $currentUserName,
		'user_id' => isset($data['user_id']) ? (int) $data['user_id'] : 0,
		'user_rank' => isset($data['user_rank']) ? (int) $data['user_rank'] : 0,
		'user_role' => isset($data['user_role']) ? (int) $data['user_role'] : 0,
		'user_room' => isset($data['user_roomid']) ? (int) $data['user_roomid'] : 0,
	)); ?>;

	if (typeof window.USER_NAME === 'undefined' || !window.USER_NAME) {
		window.USER_NAME = micGlobals.user_name || '';
	}
	if (typeof window.my_username === 'undefined' || !window.my_username) {
		window.my_username = window.USER_NAME || micGlobals.user_name || '';
	}
	if (typeof window.user_id === 'undefined' || !window.user_id) {
		window.user_id = micGlobals.user_id;
	}
	if (typeof window.user_rank === 'undefined' || !window.user_rank) {
		window.user_rank = micGlobals.user_rank;
	}
	if (typeof window.user_role === 'undefined' || window.user_role === null) {
		window.user_role = micGlobals.user_role;
	}
	if (typeof window.user_room === 'undefined' || window.user_room === null) {
		window.user_room = micGlobals.user_room;
	}
	if (typeof window.room_id === 'undefined' || !window.room_id) {
		window.room_id = micGlobals.user_room;
	}
	if (typeof window.USER_ID === 'undefined' || !window.USER_ID) {
		window.USER_ID = micGlobals.user_id;
	}
	if (typeof window.USER_RANK === 'undefined' || !window.USER_RANK) {
		window.USER_RANK = micGlobals.user_rank;
	}
	if (typeof window.USER_ROLE === 'undefined' || window.USER_ROLE === null) {
		window.USER_ROLE = micGlobals.user_role;
	}
})();
</script>
<div id="mic_stage_root">
	<div style="position: absolute; z-index: 9; top: 5px; right: 0px; left: 0px; width: fit-content; margin: 0px auto; display: block;" id="room_mic_ui" class="mic-container-expanded">
		<div class="panel_top bhead" style="position: relative;border-bottom:3px solid #2c8aff;color:#222;background: rgba(255, 255, 255, 0.2);backdrop-filter: blur(10px);-webkit-backdrop-filter: blur(10px);">
			<div class="icon-container" id="mic-container" style="">
				<div class="icon-box" onclick="showMicOptions();">
					<div class="icon"><i class="fa fa-bars"></i></div>
				</div>
				<div class="icon-box star_audio">
					<div id="avatar_mic4" class="icon" onclick=""><i class="fa fa-microphone"></i></div>
					<i id="muteIcon4" class="fa fa-microphone-slash mic-muted-icon" style="display: none;"></i>
					<span style="display: flex;font-size: 10px;align-items: center;" id="name_mic4">4</span>
				</div>
				<div class="icon-box star_audio">
					<div id="avatar_mic3" class="icon" onclick=""><i class="fa fa-microphone"></i></div>
					<i id="muteIcon3" class="fa fa-microphone-slash mic-muted-icon" style="display: none;"></i>
					<span style="display: flex;font-size: 10px;align-items: center;" id="name_mic3">3</span>
				</div>
				<div class="icon-box star_audio">
					<div id="avatar_mic2" class="icon" onclick=""><i class="fa fa-microphone"></i></div>
					<i id="muteIcon2" class="fa fa-microphone-slash mic-muted-icon" style="display: none;"></i>
					<span style="display: flex;font-size: 10px;align-items: center;" id="name_mic2">2</span>
				</div>
				<div class="icon-box star_audio">
					<div id="avatar_mic1" class="icon" onclick=""><i class="fa fa-microphone"></i></div>
					<i id="muteIcon1" class="fa fa-microphone-slash mic-muted-icon" style="display: none;"></i>
					<span style="display: flex;font-size: 10px;align-items: center;" id="name_mic1">1</span>
				</div>
			</div>
			<div class="mic-toggle-container">
				<button id="mic-fold-toggle" class="mic-fold-btn" onclick="toggleMicContainer()" title="Collapse/Expand Microphones">
					<i class="fa fa-arrows-alt-v" id="fold-icon"></i>
				</button>
			</div>
		</div>
		<div class="battle-progress-bar" id="battleProgressBar" style="display: none;">
			<div class="battle-header">
				<div class="battle-timer" id="battleTimer">5:00</div>
				<div class="battle-title">Mic Battle</div>
			</div>
			<div class="players-container" id="playersContainer"></div>
			<div class="progress-container">
				<div class="progress-bar" id="progressBar"></div>
				<div class="progress-labels" id="progressLabels"></div>
			</div>
			<button id="battle-gift-toggle" class="mic-fold-btn" onclick="showBattleGifts()" title="Send Gift" style="display: none;">
				<i class="fa fa-gift" id="gift-icon"></i>
			</button>
		</div>
	</div>
</div>

<div id="bigGiftOverlay" class="big-gift-overlay">
	<div class="big-gift-card">
		<div class="big-gift-particles" id="bigGiftParticles"></div>
		<div class="big-gift-sparkles" id="bigGiftSparkles"></div>
		<div class="big-gift-glow"></div>
		<img id="bigGiftImage" class="big-gift-image" src="" alt="Gift">
		<div class="big-gift-info">
			<div class="big-gift-sender" id="bigGiftSender"></div>
			<div class="big-gift-title" id="bigGiftTitle"></div>
			<div class="big-gift-quantity" id="bigGiftQuantity" style="display: none;">x1</div>
			<div class="big-gift-value" id="bigGiftValue">
				<i class="fa fa-diamond"></i>
				<span>0</span>
			</div>
			<div class="big-gift-receiver" id="bigGiftReceiver"></div>
		</div>
	</div>
</div>

<div id="micAnnouncementOverlay" class="mic-announcement-overlay" aria-hidden="true">
	<div class="mic-announcement-card">
		<button type="button" class="mic-announcement-close" data-announcement-close>&times;</button>
		<div class="mic-announcement-user">
			<div class="mic-announcement-avatar" data-announcement-avatar></div>
			<div class="mic-announcement-meta">
				<div class="mic-announcement-name" data-announcement-name></div>
			<div class="mic-announcement-badge">إعلان إداري</div>
			</div>
		</div>
		<div class="mic-announcement-message" data-announcement-message></div>
		<div class="mic-announcement-footer">
			<span class="mic-announcement-countdown" data-announcement-countdown></span>
			<div class="mic-announcement-timer">
				<div class="mic-announcement-timer-fill" data-announcement-timer-fill></div>
			</div>
		</div>
	</div>
</div>

<div id="micModalRoot"></div>

<script data-cfasync="false">
(function () {
	if (window.__micStageBooted) {
		return;
	}
	window.__micStageBooted = true;

	function mountStage() {
		var target = document.getElementById('chat_toping');
		var root = document.getElementById('mic_stage_root');
		if (target && root && root.parentNode !== target) {
			target.insertBefore(root, target.firstChild || null);
		}
		var overlay = document.getElementById('bigGiftOverlay');
		if (overlay && overlay.parentNode !== document.body) {
			document.body.appendChild(overlay);
		}
		var modalRoot = document.getElementById('micModalRoot');
		if (modalRoot && modalRoot.parentNode !== document.body) {
			document.body.appendChild(modalRoot);
		}
		var adminOverlay = document.getElementById('micAnnouncementOverlay');
		if (adminOverlay && adminOverlay.parentNode !== document.body) {
			document.body.appendChild(adminOverlay);
		}
	}

	if (typeof boomAddCss === 'function') {
		boomAddCss('<?php echo $addonBase; ?>H0sS.min.css<?php echo $bbfv; ?>');
	}

	window.mic_stage_settings = {
		server: <?php echo json_encode($config['server']); ?>,
		seats: <?php echo (int) $config['seats']; ?>,
		autoConnect: <?php echo (int) $config['auto_connect']; ?>,
		allowBattle: <?php echo (int) $config['allow_battle']; ?>,
		announceRank: <?php echo (int) $config['announce_rank']; ?>,
		version: '<?php echo substr(md5($bbfv), 0, 8); ?>'
	};

	(function () {
		var meta = <?php echo json_encode(array(
			'user_id' => isset($data['user_id']) ? (int) $data['user_id'] : 0,
			'user_name' => $currentUserName,
			'name_class' => $nameClass,
			'name_font' => $nameFont,
			'name_bg' => $nameBg,
			'name_bg_shadow' => $nameBgShadow,
			'avatar' => $userAvatar,
			'av_border' => $avatarBorder,
			'border' => $profileBorder,
		)); ?>;
		window.micStageUserMeta = meta;
	})();

	(function () {
		var rawServer = window.mic_stage_settings.server || '';
		if (!rawServer) {
			return;
		}
		try {
			var parser = document.createElement('a');
			parser.href = rawServer;
			if (!parser.protocol || !parser.host) {
				parser = new URL(rawServer, window.location.origin);
			}
			var origin = parser.origin || (parser.protocol + '//' + parser.host);
			var path = parser.pathname || '/ms-io/';
			if (!path.endsWith('/')) {
				path += '/';
			}
			window.MS_SIGNAL_ORIGIN = origin;
			window.MS_SIGNAL_PATH = path;
		} catch (err) {
			console.warn('[MicStage] Failed to parse gateway URL:', rawServer, err);
		}
	})();

	if (window.mic_stage_settings.seats && (!window.mic_count || window.mic_count < window.mic_stage_settings.seats)) {
		window.mic_count = window.mic_stage_settings.seats;
	}

	function loadScript(src, callback) {
		var script = document.createElement('script');
		script.type = 'text/javascript';
		script.src = src + (src.indexOf('?') === -1 ? '?' : '&') + 'v=' + window.mic_stage_settings.version;
		if (typeof callback === 'function') {
			script.onload = callback;
		}
		document.head.appendChild(script);
	}

	function loadMediasoup(callback) {
		if (window.mediasoupClient) {
			if (typeof callback === 'function') {
				callback();
			}
			return;
		}

		if (!window.__mediasoupLoading) {
			var cdnUrl = 'https://esm.sh/mediasoup-client@3.17.1?bundle';
			window.__mediasoupLoading = import(cdnUrl)
				.then(function (module) {
					if (!module) {
						throw new Error('mediasoup-client module returned empty');
					}
					window.mediasoupClient = module;
					return module;
				})
				.catch(function (err) {
					console.error('[MicStage] Failed importing mediasoup-client:', err);
					throw err;
				});
		}

		window.__mediasoupLoading
			.then(function () {
				if (typeof callback === 'function') {
					callback();
				}
			})
			.catch(function () {
				if (typeof callback === 'function') {
					callback();
				}
			});
	}

	function autoConnectSocket() {
		if (!window.mic_stage_settings.server) {
			return;
		}
		if (window.msio && typeof window.msio === 'object' && window.msio.connected) {
			return;
		}
		if (typeof io !== 'function') {
			return;
		}
		try {
			var rawServer = window.mic_stage_settings.server;
			var origin = window.MS_SIGNAL_ORIGIN || '';
			var signalPath = window.MS_SIGNAL_PATH || '/ms-io/';
			if (!origin) {
				var parsed = document.createElement('a');
				parsed.href = rawServer;
				if (!parsed.protocol || !parsed.host) {
					parsed = new URL(rawServer, window.location.origin);
				}
				origin = parsed.origin || (parsed.protocol + '//' + parsed.host);
				var tempPath = parsed.pathname || '/ms-io/';
				if (!tempPath.endsWith('/')) {
					tempPath += '/';
				}
				signalPath = tempPath;
			}
			window.MS_SIGNAL_ORIGIN = origin;
			window.MS_SIGNAL_PATH = signalPath;
			window.msio = io(origin, {
				transports: ['websocket'],
				path: signalPath,
				secure: /^https?:\/\//i.test(origin) ? origin.indexOf('https://') === 0 : false,
				reconnection: true,
				reconnectionAttempts: Infinity
			});
		} catch (e) {
			console.error('[MicStage] Failed to connect to socket server:', e);
		}
	}

	function bootVero() {
		mountStage();
		if (window.mic_stage_settings.autoConnect) {
			autoConnectSocket();
		}
		if (typeof window.micStageInit === 'function') {
			window.micStageInit(window.mic_stage_settings);
		}
	}

	mountStage();
	loadScript('<?php echo $addonBase; ?>socket.io.js', function () {
		loadScript('<?php echo $addonBase; ?>global-h0ss.min.js', function () {
			loadMediasoup(function () {
				if (!window.mediasoupClient) {
					console.warn('[MicStage] mediasoup-client module missing. Mediasoup features may not work.');
				}
				loadScript('<?php echo $addonBase; ?>H0sSBoot.js', bootVero);
			});
		});
	});
})();
</script>
