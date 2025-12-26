<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

include_once '../../config/database.php';
include_once '../../config/cors.php';

Response::setCorsHeaders();

if ($_SERVER['REQUEST_METHOD'] !== 'PATCH') {
    Response::error('Method not allowed', null, 405);
}

$order_id = isset($_GET['id']) ? intval($_GET['id']) : 0;
$data = json_decode(file_get_contents("php://input"), true);

if (!$order_id || !isset($data['status'])) {
    Response::error('Order ID and status are required', null, 400);
}

$valid_statuses = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];
if (!in_array($data['status'], $valid_statuses)) {
    Response::error('Invalid status', null, 400);
}

$database = new Database();
$db = $database->getConnection();

$query = "UPDATE orders SET status = :status, updated_at = NOW() WHERE id = :id";
$stmt = $db->prepare($query);

$status = $data['status'];
$stmt->bindParam(':status', $status);
$stmt->bindParam(':id', $order_id, PDO::PARAM_INT);

if ($stmt->execute()) {
    Response::success(null, 'Order status updated successfully');
} else {
    Response::error('Failed to update order status', null, 500);
}
?>
