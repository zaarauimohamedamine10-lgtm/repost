<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

include_once '../../config/database.php';
include_once '../../config/cors.php';

Response::setCorsHeaders();

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    Response::error('Method not allowed', null, 405);
}

$user_id = isset($_GET['user_id']) ? intval($_GET['user_id']) : 0;

if (!$user_id) {
    Response::error('User ID is required', null, 400);
}

$database = new Database();
$db = $database->getConnection();

$query = "SELECT block_type, reason, status, updated_at FROM user_blocks 
          WHERE user_id = :user_id AND status = 'active'";

$stmt = $db->prepare($query);
$stmt->bindParam(':user_id', $user_id, PDO::PARAM_INT);
$stmt->execute();

$block = $stmt->fetch(PDO::FETCH_ASSOC);

if ($block) {
    Response::success([
        'isBlocked' => true,
        'blockType' => $block['block_type'],
        'reason' => $block['reason'],
        'blockedAt' => $block['updated_at']
    ]);
} else {
    Response::success([
        'isBlocked' => false,
        'blockType' => null,
        'reason' => null,
        'blockedAt' => null
    ]);
}
?>
