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
$search = isset($_GET['search']) ? $_GET['search'] : '';
$offset = ($page - 1) * $limit;

$query = "SELECT u.id, u.name, u.email, r.name as role, u.created_at, 
                 (SELECT COUNT(*) FROM user_blocks WHERE user_id = u.id AND status = 'active') as is_blocked
          FROM users u
          LEFT JOIN roles r ON u.role_id = r.id
          WHERE u.name LIKE :search OR u.email LIKE :search
          ORDER BY u.created_at DESC
          LIMIT :limit OFFSET :offset";

$stmt = $db->prepare($query);
$search_term = "%$search%";
$stmt->bindParam(':search', $search_term);
$stmt->bindParam(':limit', $limit, PDO::PARAM_INT);
$stmt->bindParam(':offset', $offset, PDO::PARAM_INT);
$stmt->execute();

$users = [];
while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
    $users[] = [
        'id' => intval($row['id']),
        'name' => $row['name'],
        'email' => $row['email'],
        'role' => $row['role'],
        'isBlocked' => boolval($row['is_blocked']),
        'createdAt' => $row['created_at']
    ];
}

// Get total count
$count_query = "SELECT COUNT(*) FROM users WHERE name LIKE :search OR email LIKE :search";
$count_stmt = $db->prepare($count_query);
$count_stmt->bindParam(':search', $search_term);
$count_stmt->execute();
$total = intval($count_stmt->fetchColumn());

Response::success([
    'users' => $users,
    'total' => $total,
    'page' => $page,
    'lastPage' => ceil($total / $limit)
]);
?>
