<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

include_once '../../config/database.php';
include_once '../../config/cors.php';

Response::setCorsHeaders();

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    Response::error('Method not allowed', null, 405);
}

$database = new Database();
$db = $database->getConnection();

$page = isset($_GET['page']) ? intval($_GET['page']) : 1;
$limit = isset($_GET['limit']) ? intval($_GET['limit']) : 10;
$user_id = isset($_GET['user_id']) ? intval($_GET['user_id']) : null;
$status = isset($_GET['status']) ? $_GET['status'] : null;
$offset = ($page - 1) * $limit;

$query = "SELECT o.id, o.user_id, u.name as user_name, o.total_amount, o.status, o.created_at
          FROM orders o
          LEFT JOIN users u ON o.user_id = u.id
          WHERE 1=1";

if ($user_id) {
    $query .= " AND o.user_id = :user_id";
}
if ($status) {
    $query .= " AND o.status = :status";
}

$query .= " ORDER BY o.created_at DESC LIMIT :limit OFFSET :offset";

$stmt = $db->prepare($query);

if ($user_id) {
    $stmt->bindParam(':user_id', $user_id, PDO::PARAM_INT);
}
if ($status) {
    $stmt->bindParam(':status', $status);
}

$stmt->bindParam(':limit', $limit, PDO::PARAM_INT);
$stmt->bindParam(':offset', $offset, PDO::PARAM_INT);
$stmt->execute();

$orders = [];
while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
    $orders[] = [
        'id' => intval($row['id']),
        'userId' => intval($row['user_id']),
        'userName' => $row['user_name'],
        'totalAmount' => floatval($row['total_amount']),
        'status' => $row['status'],
        'createdAt' => $row['created_at']
    ];
}

// Get total count
$count_query = "SELECT COUNT(*) FROM orders WHERE 1=1";
if ($user_id) $count_query .= " AND user_id = :user_id";
if ($status) $count_query .= " AND status = :status";

$count_stmt = $db->prepare($count_query);
if ($user_id) $count_stmt->bindParam(':user_id', $user_id, PDO::PARAM_INT);
if ($status) $count_stmt->bindParam(':status', $status);
$count_stmt->execute();
$total = intval($count_stmt->fetchColumn());

Response::success([
    'orders' => $orders,
    'total' => $total,
    'page' => $page,
    'lastPage' => ceil($total / $limit)
]);
?>
