<?php
// Read-only proxy for Hostinger: /api/* and /storage/* come from el-ehsan.org.
// shortcut: no server cache and the API allows 120 requests a minute for this one server IP, cache responses here before real traffic.
$uri = $_SERVER['REQUEST_URI'];
$path = rawurldecode((string) parse_url($uri, PHP_URL_PATH));

if ($_SERVER['REQUEST_METHOD'] !== 'GET' || !preg_match('#^/(api|storage)/#', $path, $m) || strpos($path, '..') !== false) {
    http_response_code(404);
    exit;
}

$ch = curl_init('https://el-ehsan.org' . $uri);
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_TIMEOUT => 20,
    CURLOPT_HTTPHEADER => ['Accept-Language: ' . ($_SERVER['HTTP_ACCEPT_LANGUAGE'] ?? 'ar')],
]);
$body = curl_exec($ch);

if ($body === false) {
    http_response_code(502);
    exit;
}

$status = curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
http_response_code($status);
header('Content-Type: ' . (curl_getinfo($ch, CURLINFO_CONTENT_TYPE) ?: 'application/octet-stream'));
if ($status === 200) {
    // API text depends on the language header, so shared caches must not keep it.
    header('Cache-Control: ' . ($m[1] === 'storage' ? 'public, max-age=604800' : 'private, max-age=60'));
}
echo $body;
