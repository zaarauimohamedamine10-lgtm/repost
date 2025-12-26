<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

include_once '../../config/database.php';
include_once '../../config/cors.php';

Response::setCorsHeaders();

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    Response::error('Method not allowed', null, 405);
}

$user_id = isset($_GET['id']) ? intval($_GET['id']) : 0;

if (!$user_id) {
    Response::error('User ID is required', null, 400);
}

$database = new Database();
$db = $database->getConnection();

$query = "SELECT u.id, u.name, u.email, r.name as role, u.created_at, u.updated_at,
                 (SELECT COUNT(*) FROM orders WHERE user_id = u.id) as total_orders,
                 (SELECT SUM(total_amount) FROM orders WHERE user_id = u.id) as total_spent
          FROM users u
          LEFT JOIN roles r ON u.role_id = r.id
          WHERE u.id = :id";

$stmt = $db->prepare($query);
$stmt->bindParam(':id', $user_id, PDO::PARAM_INT);
$stmt->execute();

$user = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$user) {
    Response::error('User not found', null, 404);
}

Response::success([
    'id' => intval($user['id']),
    'name' => $user['name'],
    'email' => $user['email'],
    'role' => $user['role'],
    'totalOrders' => intval($user['total_orders']),
    'totalSpent' => floatval($user['total_spent'] ?? 0),
    'createdAt' => $user['created_at'],
    'updatedAt' => $user['updated_at']
]);
?>
