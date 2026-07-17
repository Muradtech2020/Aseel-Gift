<?php
// Mic Stage addon default (English) strings.
$lang['mic_stage_gateway'] = 'WebSocket / Mediasoup Gateway URL';
$lang['mic_stage_gateway_hint'] = 'Provide the secure Socket.IO endpoint that proxies to your media server (for example: wss://your-domain.com:4443). Leave empty to disable automatic connections.';
$lang['mic_stage_seats_label'] = 'Number of microphone seats shown to users';
$lang['mic_stage_auto_label'] = 'Auto connect to the audio gateway when the stage loads';
$lang['mic_stage_battle_label'] = 'Enable microphone battles (Battle Mode)';
$lang['mic_stage_help_title'] = 'Information about the external audio server';
$lang['mic_stage_help_intro'] = 'The Mic Stage UI depends on a dedicated realtime audio backend (Socket.IO + WebRTC/Mediasoup or an equivalent solution). Deploy it on a VPS, configure SSL, and expose both /ms-io/ (websocket) and /ms-ser/ (REST) paths.';
$lang['mic_stage_help_security'] = 'Remember to open the required TCP/UDP ports on your firewall, enforce HTTPS (wss://), and keep the Node.js stack updated to avoid security risks.';
$lang['mic_stage_help_assets'] = 'Clear the CDN/cache after uploading the addon assets (CSS / JS) so that clients receive the latest stage interface.';
$lang['mic_stage_logger_title'] = 'Logger utilities';
$lang['mic_stage_logger_hint'] = 'Use the built-in logger (window.micStageLogger) to inspect socket events and UI actions after completing the frontend setup.';
$lang['mic_stage_api_key'] = 'External Gateway API Key';
$lang['mic_stage_api_key_hint'] = 'The external media gateway must include this key in every request to /addons/mic_stage/system/api.php. Regenerate it if you suspect the key was exposed.';
$lang['mic_stage_generate_key'] = 'Generate new key';
$lang['mic_stage_api_warning'] = 'Generating a new API key will break existing server connections until the new key is configured on the gateway. Continue?';
