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
$limit = isset($_GET['limit']) ? intval($_GET['limit']) : 20;
$user_id = isset($_GET['user_id']) ? intval($_GET['user_id']) : 0;
$offset = ($page - 1) * $limit;

if (!$user_id) {
    Response::error('User ID is required', null, 400);
}

$query = "SELECT m.id, m.from_user_id, m.to_user_id, m.message, m.is_read, m.created_at,
                 u1.name as from_user_name, u2.name as to_user_name
          FROM messages m
          LEFT JOIN users u1 ON m.from_user_id = u1.id
          LEFT JOIN users u2 ON m.to_user_id = u2.id
          WHERE (m.from_user_id = :user_id OR m.to_user_id = :user_id)
          ORDER BY m.created_at DESC
          LIMIT :limit OFFSET :offset";

$stmt = $db->prepare($query);
$stmt->bindParam(':user_id', $user_id, PDO::PARAM_INT);
$stmt->bindParam(':limit', $limit, PDO::PARAM_INT);
$stmt->bindParam(':offset', $offset, PDO::PARAM_INT);
$stmt->execute();

$messages = [];
while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
    $messages[] = [
        'id' => intval($row['id']),
        'fromUserId' => intval($row['from_user_id']),
        'toUserId' => intval($row['to_user_id']),
        'fromUserName' => $row['from_user_name'],
        'toUserName' => $row['to_user_name'],
        'message' => $row['message'],
        'isRead' => boolval($row['is_read']),
        'createdAt' => $row['created_at']
    ];
}

// Get total count
$count_query = "SELECT COUNT(*) FROM messages WHERE from_user_id = :user_id OR to_user_id = :user_id";
$count_stmt = $db->prepare($count_query);
$count_stmt->bindParam(':user_id', $user_id, PDO::PARAM_INT);
$count_stmt->execute();
$total = intval($count_stmt->fetchColumn());

Response::success([
    'messages' => $messages,
    'total' => $total,
    'page' => $page,
    'lastPage' => ceil($total / $limit)
]);
?>
