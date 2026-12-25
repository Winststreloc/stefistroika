<?php
// Принимает заявку с сайта и отправляет её на почту и (если настроено) в Telegram.
// Настройки лежат в lead.config.php на уровень выше корня сайта, см. lead.config.example.php.
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');

function finish(int $code, bool $ok): void
{
    http_response_code($code);
    echo json_encode(['ok' => $ok]);
    exit;
}

function field(array $data, string $key, int $max): string
{
    $value = isset($data[$key]) && is_string($data[$key]) ? $data[$key] : '';
    // Без управляющих символов, с ограничением длины
    $value = preg_replace('/[\x00-\x1F\x7F]+/u', ' ', $value) ?? '';
    return trim(preg_replace('/^(.{0,' . $max . '}).*$/us', '$1', $value) ?? '');
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') finish(405, false);

$data = json_decode((string) file_get_contents('php://input', false, null, 0, 10000), true);
if (!is_array($data)) finish(400, false);

// Поле-ловушка: люди его не видят, боты заполняют
if (field($data, 'website', 100) !== '') finish(200, true);

$phone = field($data, 'phone', 30);
$digits = strlen((string) preg_replace('/\D/', '', $phone));
if (!preg_match('/^[\d\s()+.-]+$/', $phone) || $digits < 9 || $digits > 15) finish(422, false);

$configFile = dirname($_SERVER['DOCUMENT_ROOT']) . '/lead.config.php';
if (!is_file($configFile)) {
    error_log('lead.php: lead.config.php not found');
    finish(500, false);
}
$config = require $configFile;

// Не больше 5 заявок с одного адреса за 10 минут
$limitFile = sys_get_temp_dir() . '/lead_' . hash('sha256', $_SERVER['REMOTE_ADDR'] . __DIR__);
$handle = fopen($limitFile, 'c+');
if ($handle && flock($handle, LOCK_EX)) {
    $recent = array_filter(explode(',', (string) stream_get_contents($handle)), function ($t) {
        return (int) $t > time() - 600;
    });
    if (count($recent) >= 5) finish(429, false);
    $recent[] = time();
    ftruncate($handle, 0);
    rewind($handle);
    fwrite($handle, implode(',', $recent));
    fclose($handle);
}

$lines = ['Новая заявка с сайта', 'Телефон: ' . $phone];
foreach (['name' => ['Имя', 100], 'message' => ['Сообщение', 1000], 'details' => ['Расчёт', 500], 'page' => ['Страница', 200]] as $key => [$label, $max]) {
    $value = field($data, $key, $max);
    if ($value !== '') $lines[] = $label . ': ' . $value;
}
$text = implode("\n", $lines);

$sent = false;
if (!empty($config['email'])) {
    $headers = ['Content-Type' => 'text/plain; charset=utf-8'];
    if (!empty($config['from'])) $headers['From'] = $config['from'];
    $sent = mail($config['email'], '=?UTF-8?B?' . base64_encode('Заявка с сайта') . '?=', $text, $headers);
}
if (!empty($config['telegram_token']) && !empty($config['telegram_chat_id'])) {
    $context = stream_context_create(['http' => [
        'method' => 'POST',
        'header' => 'Content-Type: application/x-www-form-urlencoded',
        'content' => http_build_query(['chat_id' => $config['telegram_chat_id'], 'text' => $text]),
        'timeout' => 8,
    ]]);
    $sent = @file_get_contents('https://api.telegram.org/bot' . $config['telegram_token'] . '/sendMessage', false, $context) !== false || $sent;
}
if (!$sent) error_log('lead.php: message was not delivered');
finish($sent ? 200 : 502, $sent);
