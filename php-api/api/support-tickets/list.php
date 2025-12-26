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
$status = isset($_GET['status']) ? $_GET['status'] : null;
$priority = isset($_GET['priority']) ? $_GET['priority'] : null;
$assigned_to = isset($_GET['assigned_to']) ? intval($_GET['assigned_to']) : null;
$offset = ($page - 1) * $limit;

$query = "SELECT st.id, st.user_id, u.name as user_name, st.subject, st.description, 
                 st.priority, st.status, st.assigned_to, admin.name as assigned_to_name, st.created_at
          FROM support_tickets st
          LEFT JOIN users u ON st.user_id = u.id
          LEFT JOIN users admin ON st.assigned_to = admin.id
          WHERE 1=1";

if ($status) {
    $query .= " AND st.status = :status";
}
if ($priority) {
    $query .= " AND st.priority = :priority";
}
if ($assigned_to) {
    $query .= " AND st.assigned_to = :assigned_to";
}

$query .= " ORDER BY st.created_at DESC LIMIT :limit OFFSET :offset";

$stmt = $db->prepare($query);

if ($status) $stmt->bindParam(':status', $status);
if ($priority) $stmt->bindParam(':priority', $priority);
if ($assigned_to) $stmt->bindParam(':assigned_to', $assigned_to, PDO::PARAM_INT);

$stmt->bindParam(':limit', $limit, PDO::PARAM_INT);
$stmt->bindParam(':offset', $offset, PDO::PARAM_INT);
$stmt->execute();

$tickets = [];
while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
    $tickets[] = [
        'id' => intval($row['id']),
        'userId' => intval($row['user_id']),
        'userName' => $row['user_name'],
        'subject' => $row['subject'],
        'description' => $row['description'],
        'priority' => $row['priority'],
        'status' => $row['status'],
        'assignedTo' => $row['assigned_to'] ? intval($row['assigned_to']) : null,
        'assignedToName' => $row['assigned_to_name'],
        'createdAt' => $row['created_at']
    ];
}

// Get total count
$count_query = "SELECT COUNT(*) FROM support_tickets WHERE 1=1";
if ($status) $count_query .= " AND status = :status";
if ($priority) $count_query .= " AND priority = :priority";
if ($assigned_to) $count_query .= " AND assigned_to = :assigned_to";

$count_stmt = $db->prepare($count_query);
if ($status) $count_stmt->bindParam(':status', $status);
if ($priority) $count_stmt->bindParam(':priority', $priority);
if ($assigned_to) $count_stmt->bindParam(':assigned_to', $assigned_to, PDO::PARAM_INT);
$count_stmt->execute();
$total = intval($count_stmt->fetchColumn());

Response::success([
    'tickets' => $tickets,
    'total' => $total,
    'page' => $page,
    'lastPage' => ceil($total / $limit)
]);
?>
