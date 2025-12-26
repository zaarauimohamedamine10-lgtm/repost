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

if (!isset($data['from_user_id']) || !isset($data['to_user_id']) || !isset($data['message'])) {
    Response::error('Missing required fields: from_user_id, to_user_id, message', null, 400);
}

$database = new Database();
$db = $database->getConnection();

$query = "INSERT INTO messages (from_user_id, to_user_id, message, is_read) 
          VALUES (:from_user_id, :to_user_id, :message, 0)";

$stmt = $db->prepare($query);

$from_user_id = intval($data['from_user_id']);
$to_user_id = intval($data['to_user_id']);
$message = $data['message'];

$stmt->bindParam(':from_user_id', $from_user_id, PDO::PARAM_INT);
$stmt->bindParam(':to_user_id', $to_user_id, PDO::PARAM_INT);
$stmt->bindParam(':message', $message);

if ($stmt->execute()) {
    $message_id = $db->lastInsertId();
    Response::success(['id' => intval($message_id)], 'Message sent successfully', 201);
} else {
    Response::error('Failed to send message', null, 500);
}
?>
