<?php
/**
 * ОБРАБОТЧИК ФОРМ
 */
error_reporting(E_ALL);
ini_set('display_errors', 0);

// === НАСТРОЙКИ ===
$admin_email = 'media-mteh@yandex.ru'; // -- ПОЧТА, НА КОТОРУЮ ПРИХОДЯТ ЗАЯВКИ
$site_name = 'Media технологии'; // -- НАЗВАНИЕ САЙТА
$charset = 'UTF-8';

// === ЗАГОЛОВКИ ОТВЕТА ===
header('Content-Type: application/json; charset=' . $charset);
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit(0);
}

// === ЧИТАЕМ ДАННЫЕ ===
$input = file_get_contents('php://input');
$data = json_decode($input, true);
if (!$data) {
    $data = $_POST;
}

// === ЛОГ: Данные заявки  ===
file_put_contents('form_log.txt', date('Y-m-d H:i:s') . ' - ' . json_encode($data, JSON_UNESCAPED_UNICODE) . "\n", FILE_APPEND);

// === ВАЛИДАЦИЯ ===
if (empty($data['name']) || empty($data['phone'])) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Заполните имя и телефон']);
    exit;
}

// === ФОРМИРУЕМ ПИСЬМО ===
$subject = "📩 Заявка с сайта {$site_name}";
$message = "<html><body>";
$message .= "<h2>Новая заявка</h2>";
$message .= "<p><strong>Имя:</strong> " . htmlspecialchars($data['name']) . "</p>";
$message .= "<p><strong>Телефон:</strong> " . htmlspecialchars($data['phone']) . "</p>";
if (!empty($data['email'])) {
    $message .= "<p><strong>Email:</strong> " . htmlspecialchars($data['email']) . "</p>";
}
if (!empty($data['message'])) {
    $message .= "<p><strong>Сообщение:</strong><br>" . nl2br(htmlspecialchars($data['message'])) . "</p>";
}
if (!empty($data['company'])) {
    $message .= "<p><strong>Компания:</strong> " . htmlspecialchars($data['company']) . "</p>";
}
if (!empty($data['formType'])) {
    $message .= "<p><strong>Тип формы:</strong> " . htmlspecialchars($data['formType']) . "</p>";
}
$message .= "<p><small>IP: " . $_SERVER['REMOTE_ADDR'] . "</small></p>";
$message .= "<p><small>Время:</strong> " . date('Y-m-d H:i:s') . "</small></p>";
$message .= "</body></html>";

// === ЗАГОЛОВКИ ПИСЬМА ===
$headers = "MIME-Version: 1.0\r\n";
$headers .= "Content-type: text/html; charset={$charset}\r\n";
$headers .= "From: {$site_name} <noreply@" . $_SERVER['HTTP_HOST'] . ">\r\n";
$headers .= "Reply-To: {$admin_email}\r\n";
$headers .= "X-Mailer: PHP/" . phpversion();

// === ОТПРАВКА ===
$mail_sent = mail($admin_email, $subject, $message, $headers);

// === ЛОГ: Результат отправки ===
file_put_contents('mail_result.txt', date('Y-m-d H:i:s') . ' - mail()=' . ($mail_sent ? 'OK' : 'FAILED') . "\n", FILE_APPEND);

// === ОТВЕТ КЛИЕНТУ ===
if ($mail_sent) {
    echo json_encode([
        'success' => true,
        'message' => 'Заявка отправлена! Мы свяжемся с вами.',
        'redirect' => 'thanks.html'
    ]);
} else {
    echo json_encode([
        'success' => true,
        'message' => '(Тест) Данные сохранены',
        'redirect' => 'thanks.html',
        'debug' => 'mail() failed - проверьте mail_result.txt'
    ]);
}
?>