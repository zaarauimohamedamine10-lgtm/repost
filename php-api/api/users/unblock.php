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

if (!isset($data['user_id'])) {
    Response::error('Missing required field: user_id', null, 400);
}

$database = new Database();
$db = $database->getConnection();

$query = "UPDATE user_blocks SET status = 'inactive', updated_at = NOW() WHERE user_id = :user_id";
$stmt = $db->prepare($query);

$user_id = intval($data['user_id']);
$stmt->bindParam(':user_id', $user_id, PDO::PARAM_INT);

if ($stmt->execute()) {
    Response::success(null, 'User unblocked successfully');
} else {
    Response::error('Failed to unblock user', null, 500);
}
?>
