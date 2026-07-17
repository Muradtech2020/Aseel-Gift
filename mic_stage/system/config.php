<?php
$load_addons = 'mic_stage';
require_once '../../../system/config_addons.php';

$settings = micStageSettings();
$seatOptions = '';
for ($i = 2; $i <= 12; $i++) {
	$selected = ($settings['seats'] == $i) ? ' selected' : '';
	$seatOptions .= '<option value="' . $i . '"' . $selected . '>' . $i . '</option>';
}
?>
<?php echo elementTitle($addons['addons'], 'loadLob(\'admin/setting_addons.php\');'); ?>
<style>
	.docu_box { border: 1px solid #dcdcdc; border-radius: 6px; margin-bottom: 18px; background: #fafafa; }
	.docu_head { padding: 10px 14px; font-weight: bold; font-size: 15px; }
	.docu_content { padding: 12px 16px; font-size: 13px; line-height: 1.7; color: #34495e; }
	.docu_content ul { margin: 10px 0 10px 20px; padding: 0; list-style: disc; }
	.docu_content ol { margin: 10px 0 10px 20px; padding: 0; list-style: decimal; }
	.settings_note { font-size: 12px; color: #7f8c8d; margin-top: 6px; }
</style>
<div class="page_full">
	<div>
		<div class="tab_menu">
			<ul>
				<li class="tab_menu_item tab_selected" data="mic_stage_tabs" data-z="mic_stage_settings_zone">
					<i class="fa fa-sliders"></i> الإعدادات
				</li>
				<li class="tab_menu_item" data="mic_stage_tabs" data-z="mic_stage_help_zone">
					<i class="fa fa-question-circle"></i> مساعدة
				</li>
			</ul>
		</div>
	</div>
	<div class="page_element">
		<div class="tpad15">
			<div id="mic_stage_tabs">
				<div id="mic_stage_help_zone" class="tab_zone hide_zone no_rtl">
					<div class="docu_box">
						<div class="docu_head bback">1. تجهيز الخادم والبنية التحتية</div>
						<div class="docu_content">
							<ol>
								<li>احجز خادماً (VPS) بنظام Ubuntu 22 أو ما يعادله بموارد مناسبة (على الأقل 2 vCPU و 4 جيجابايت RAM).</li>
								<li>فعّل الجدار الناري ثم اسمح بمنافذ 80 و443 للـ HTTPS، والمنفذ المخصص للبوابة (مثل 3100)، ونطاق منافذ UDP ‏40000-49999 الخاص بـ Mediasoup.</li>
								<li>ثبّت Node.js 18 أو أحدث مع الحزم الأساسية build-essential، ثم نصّب ‎pm2‎ لإدارة الخدمة، ولا تنسَ تفعيل شهادة SSL للنطاق.</li>
							</ol>
						</div>
					</div>
					<div class="docu_box">
						<div class="docu_head bback">2. نشر بوابة Mediasoup / Socket.IO</div>
						<div class="docu_content">
							<ol>
								<li>انسخ ملفات البوابة إلى مسار آمن (مثل ‎/www/node-services/mic-stage‎).</li>
								<li>ثبّت التبعيات بتنفيذ ‎npm install express socket.io cors mediasoup uuid axios dotenv‎.</li>
								<li>أنشئ ملف ‎.env‎ واضبط المتغيرات: <strong>PORT</strong>، <strong>API_BASE_URL</strong> (رابط ‎api.php‎ على موقعك)، <strong>API_KEY</strong> (من هذه الصفحة)، <strong>PUBLIC_DOMAIN</strong> أو <strong>ANNOUNCED_IP</strong>، وحدود منافذ Mediasoup.</li>
								<li>شغّل الخدمة عبر ‎pm2 start server.js --name mic-stage‎ ثم ثبّت الإقلاع التلقائي بـ ‎pm2 save && pm2 startup‎.</li>
							</ol>
						</div>
					</div>
					<div class="docu_box">
						<div class="docu_head bback">3. إعداد Nginx / Reverse Proxy</div>
						<div class="docu_content">
							<ul>
								<li>أضف بلوك <code>location /ms-io/</code> يعيد التوجيه إلى <code>http://127.0.0.1:PORT/ms-io/</code> مع تمرير الترويسات <code>Upgrade</code> و<code>Connection</code>.</li>
								<li>أضف بلوك <code>location /ms-ser/</code> يعيد التوجيه إلى <code>http://127.0.0.1:PORT/ms-ser/</code> مع تمير ترويسات <code>Host</code> و<code>X-Forwarded-For</code> و<code>X-Forwarded-Proto</code>.</li>
								<li>تحقق من الضبط باستخدام ‎nginx -t‎ ثم أعد التحميل بـ ‎systemctl reload nginx‎ (أو طبّق المبدأ ذاته على أي Proxy آخر).</li>
							</ul>
						</div>
					</div>
					<div class="docu_box">
						<div class="docu_head bback">4. ضبط الإضافة من لوحة الإدارة</div>
						<div class="docu_content">
							<ul>
								<li>اختر رتبة الوصول التي تستطيع استخدام المسرح عبر خيار “تحديد الوصول”.</li>
								<li>أدخل رابط البوابة بصيغة <code>https://your-domain.com/ms-io/</code> أو <code>wss://your-domain.com/ms-io/</code> بحسب إعداد SSL.</li>
								<li>حدّد عدد المقاعد، وفعّل أو عطّل وضع المعارك، واختر الاتصال التلقائي عند الحاجة.</li>
								<li>إذا قمت بتوليد مفتاح جديد تأكد من نسخه إلى ملف ‎.env‎ في الخادم الخارجي تحت المتغير <code>API_KEY</code>.</li>
							</ul>
						</div>
					</div>
					<div class="docu_box">
						<div class="docu_head bback">5. التحقق والتجربة</div>
						<div class="docu_content">
							<ul>
								<li>أعد تحميل الصفحة بعد الحفظ وتأكد من ظهور رسالة نجاح.</li>
								<li>ادخل غرفة واختبر: الانضمام للمقاعد، كتم الصوت، إرسال الدعوات، بدء المعارك، وتجربة ألعاب RPS/XO.</li>
								<li>راقب Console المتصفح وسجلات خادم Node.js، واستعمل <code>window.micStageLogger</code> لتتبع الأحداث أثناء الاختبارات.</li>
							</ul>
						</div>
					</div>
					<div class="docu_box">
						<div class="docu_head bback">6. الصيانة والأمن</div>
						<div class="docu_content">
							<ul>
								<li>حدّث الحزم بانتظام (‎npm update‎) وأعد تشغيل الخدمة باستخدام <code>pm2 restart mic-stage</code> عند الحاجة.</li>
								<li>احتفظ بنسخ احتياطية من <code>server.js</code> وملف ‎.env‎ وأي ملفات معدّلة قبل التحديث.</li>
								<li>تابع استهلاك الموارد واضبط إعدادات Mediasoup (عدد العمال ونطاق المنافذ) عند توسع الاستخدام.</li>
							</ul>
						</div>
					</div>
					<div class="docu_box">
						<div class="docu_head bback">نصائح إضافية</div>
						<div class="docu_content">
							<ul>
								<li>استخدم <code>window.micStageLogger</code> أو أدوات المطور في المتصفح لتصحيح الأخطاء بسرعة.</li>
								<li>أبلغ فريقك بأي تغيير في مفاتيح الـ API أو إعدادات الخادم حتى يتم تحديث البوابة الخارجية فوراً.</li>
							</ul>
						</div>
					</div>
				</div>
				<div id="mic_stage_settings_zone" class="tab_zone">
					<div class="setting_element">
						<p class="label">تحديد الوصول</p>
						<select id="mic_stage_access">
							<?php echo listRank($addons['addons_access']); ?>
						</select>
					</div>
					<div class="setting_element">
						<p class="label">عنوان بوابة WebSocket / Mediasoup</p>
						<input id="mic_stage_server" type="text" class="full_input" value="<?php echo htmlspecialchars($settings['server']); ?>" placeholder="wss://example.com:4443" />
						<p class="settings_note">ضع الرابط الكامل الذي سيستخدمه المتصفح للاتصال بالبوابة (يفضل بروتوكول wss://).</p>
					</div>
					<div class="setting_element">
						<p class="label">عدد مقاعد الميكروفون</p>
						<select id="mic_stage_seats">
							<?php echo $seatOptions; ?>
						</select>
					</div>
					<div class="setting_element">
						<p class="label">الاتصال التلقائي عند فتح المسرح</p>
						<select id="mic_stage_auto">
							<option value="1"<?php echo ($settings['auto_connect'] ? ' selected' : ''); ?>>نعم</option>
							<option value="0"<?php echo (!$settings['auto_connect'] ? ' selected' : ''); ?>>لا</option>
						</select>
					</div>
					<div class="setting_element">
						<p class="label">تفعيل وضع المعارك</p>
						<select id="mic_stage_battle">
							<option value="1"<?php echo ($settings['allow_battle'] ? ' selected' : ''); ?>>نعم</option>
							<option value="0"<?php echo (!$settings['allow_battle'] ? ' selected' : ''); ?>>لا</option>
						</select>
					</div>
					<div class="setting_element">
						<p class="label">رتبة الحد الأدنى لزر الإعلان الإداري</p>
						<select id="mic_stage_announce_rank">
							<?php echo listRank($settings['announce_rank']); ?>
						</select>
						<p class="settings_note">المستخدمون دون هذه الرتبة لن يظهر لهم زر إرسال الإعلان</p>
					</div>
					<div class="setting_element">
						<p class="label">مفتاح واجهة الخادم الخارجي</p>
						<div style="display:flex; align-items:center; gap:10px; flex-wrap: wrap;">
							<input id="mic_stage_api_key" type="text" class="full_input" value="<?php echo htmlspecialchars($settings['api_key']); ?>" readonly />
							<button type="button" class="reg_button theme_btn" onclick="micStageGenerateKey();">
								<i class="fa fa-refresh"></i> توليد مفتاح جديد
							</button>
						</div>
						<p class="settings_note">يجب استخدام هذا المفتاح في ملف ‎.env‎ الخاص بالخادم الخارجي، ويتم إرساله مع كل طلب إلى ‎/addons/mic_stage/system/api.php‎.</p>
					</div>
					<button class="clear_top reg_button theme_btn" onclick="micStageSaveSettings();">
						<i class="fa fa-floppy-o"></i> حفظ
					</button>
				</div>
			</div>
		</div>
	</div>
</div>

<div class="config_section">
	<script data-cfasync="false">
		function micStageSaveSettings() {
			$.post('addons/mic_stage/system/action.php', {
				token: utk,
				save_mic_stage: 1,
				mic_access: $('#mic_stage_access').val(),
				mic_server: $('#mic_stage_server').val(),
				mic_seats: $('#mic_stage_seats').val(),
				mic_auto: $('#mic_stage_auto').val(),
				mic_battle: $('#mic_stage_battle').val(),
				mic_announce_rank: $('#mic_stage_announce_rank').val(),
				mic_api_key: $('#mic_stage_api_key').val()
			}, function (response) {
				if (response == 1) {
					callSaved(system.saved, 1);
				} else {
					callSaved(system.error, 3);
				}
			});
		}

		function micStageGenerateKey() {
			if (!confirm('توليد مفتاح جديد سيوقف الاتصال بالخادم الحالي إلى أن يتم تحديث الإعدادات هناك. هل تريد المتابعة؟')) {
				return;
			}
			$.post('addons/mic_stage/system/action.php', {
				token: utk,
				generate_mic_stage_key: 1
			}, function (response) {
				try {
					var data = JSON.parse(response);
					if (data && data.success && data.key) {
						$('#mic_stage_api_key').val(data.key);
						callSaved('تم الحفظ بنجاح', 1);
					} else {
						callSaved(system.error, 3);
					}
				} catch (e) {
					callSaved(system.error, 3);
				}
			});
		}
	</script>
</div>
