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

if (!isset($data['user_id']) || !isset($data['subject']) || !isset($data['description'])) {
    Response::error('Missing required fields: user_id, subject, description', null, 400);
}

$database = new Database();
$db = $database->getConnection();

$priority = $data['priority'] ?? 'medium';
$assigned_to = isset($data['assigned_to']) ? intval($data['assigned_to']) : null;

$query = "INSERT INTO support_tickets (user_id, subject, description, priority, assigned_to, status) 
          VALUES (:user_id, :subject, :description, :priority, :assigned_to, 'open')";

$stmt = $db->prepare($query);

$user_id = intval($data['user_id']);
$subject = $data['subject'];
$description = $data['description'];

$stmt->bindParam(':user_id', $user_id, PDO::PARAM_INT);
$stmt->bindParam(':subject', $subject);
$stmt->bindParam(':description', $description);
$stmt->bindParam(':priority', $priority);
$stmt->bindParam(':assigned_to', $assigned_to, PDO::PARAM_INT);

if ($stmt->execute()) {
    $ticket_id = $db->lastInsertId();
    Response::success(['id' => intval($ticket_id)], 'Support ticket created successfully', 201);
} else {
    Response::error('Failed to create support ticket', null, 500);
}
?>
