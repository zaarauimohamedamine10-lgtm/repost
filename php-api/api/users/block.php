<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

include_once '../../config/database.php';
include_once '../../config/cors.php';

Response::setCorsHeaders();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::error('Method not allowed', null, 405);
}

$data = json_decode(file_get_contents("php://input"), true);

if (!isset($data['user_id']) || !isset($data['block_type'])) {
    Response::error('Missing required fields: user_id, block_type', null, 400);
}

$valid_types = ['login', 'purchase', 'full'];
if (!in_array($data['block_type'], $valid_types)) {
    Response::error('Invalid block_type. Must be: login, purchase, or full', null, 400);
}

$database = new Database();
$db = $database->getConnection();

// Check if user exists
$check_query = "SELECT id FROM users WHERE id = :user_id";
$check_stmt = $db->prepare($check_query);
$check_stmt->bindParam(':user_id', $data['user_id'], PDO::PARAM_INT);
$check_stmt->execute();

if ($check_stmt->rowCount() === 0) {
    Response::error('User not found', null, 404);
}

$reason = $data['reason'] ?? 'Administrative action';

$query = "INSERT INTO user_blocks (user_id, block_type, reason, status) 
          VALUES (:user_id, :block_type, :reason, 'active')
          ON DUPLICATE KEY UPDATE 
          block_type = :block_type, reason = :reason, status = 'active', updated_at = NOW()";

$stmt = $db->prepare($query);

$user_id = intval($data['user_id']);
$block_type = $data['block_type'];

$stmt->bindParam(':user_id', $user_id, PDO::PARAM_INT);
$stmt->bindParam(':block_type', $block_type);
$stmt->bindParam(':reason', $reason);

if ($stmt->execute()) {
    Response::success(null, 'User blocked successfully', 201);
} else {
    Response::error('Failed to block user', null, 500);
}
?>
