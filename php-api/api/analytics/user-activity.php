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

// Top Customers by Orders
$top_customers_query = "SELECT u.id, u.name, COUNT(o.id) as order_count, SUM(o.total_amount) as total_spent
                        FROM users u
                        LEFT JOIN orders o ON u.id = o.user_id
                        WHERE u.role_id = (SELECT id FROM roles WHERE slug = 'customer')
                        GROUP BY u.id, u.name
                        ORDER BY total_spent DESC
                        LIMIT 10";
$top_customers_stmt = $db->prepare($top_customers_query);
$top_customers_stmt->execute();

$top_customers = [];
while ($row = $top_customers_stmt->fetch(PDO::FETCH_ASSOC)) {
    $top_customers[] = [
        'id' => intval($row['id']),
        'name' => $row['name'],
        'orderCount' => intval($row['order_count']),
        'totalSpent' => floatval($row['total_spent'] ?? 0)
    ];
}

// Admin Activity (messages sent, tickets resolved)
$admin_activity_query = "SELECT u.id, u.name, COUNT(m.id) as messages_sent,
                         (SELECT COUNT(*) FROM support_tickets WHERE assigned_to = u.id) as tickets_assigned
                         FROM users u
                         LEFT JOIN messages m ON u.id = m.from_user_id
                         WHERE u.role_id IN (SELECT id FROM roles WHERE slug IN ('super_admin', 'customer_support'))
                         GROUP BY u.id, u.name";
$admin_activity_stmt = $db->prepare($admin_activity_query);
$admin_activity_stmt->execute();

$admin_activity = [];
while ($row = $admin_activity_stmt->fetch(PDO::FETCH_ASSOC)) {
    $admin_activity[] = [
        'id' => intval($row['id']),
        'name' => $row['name'],
        'messagesSent' => intval($row['messages_sent']),
        'ticketsAssigned' => intval($row['tickets_assigned'])
    ];
}

Response::success([
    'topCustomers' => $top_customers,
    'adminActivity' => $admin_activity
]);
?>
