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

// Total Revenue
$revenue_query = "SELECT COALESCE(SUM(total_amount), 0) as total FROM orders";
$revenue_stmt = $db->prepare($revenue_query);
$revenue_stmt->execute();
$total_revenue = floatval($revenue_stmt->fetchColumn());

// Total Orders
$orders_query = "SELECT COUNT(*) as total FROM orders";
$orders_stmt = $db->prepare($orders_query);
$orders_stmt->execute();
$total_orders = intval($orders_stmt->fetchColumn());

// Total Users
$users_query = "SELECT COUNT(*) as total FROM users WHERE role_id = (SELECT id FROM roles WHERE slug = 'customer')";
$users_stmt = $db->prepare($users_query);
$users_stmt->execute();
$total_users = intval($users_stmt->fetchColumn());

// Total Products
$products_query = "SELECT COUNT(*) as total FROM products WHERE is_active = 1";
$products_stmt = $db->prepare($products_query);
$products_stmt->execute();
$total_products = intval($products_stmt->fetchColumn());

// Recent Orders (last 7 days)
$recent_orders_query = "SELECT COUNT(*) as total FROM orders WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)";
$recent_orders_stmt = $db->prepare($recent_orders_query);
$recent_orders_stmt->execute();
$recent_orders_count = intval($recent_orders_stmt->fetchColumn());

// Active Blocked Users
$blocked_users_query = "SELECT COUNT(DISTINCT user_id) as total FROM user_blocks WHERE status = 'active'";
$blocked_users_stmt = $db->prepare($blocked_users_query);
$blocked_users_stmt->execute();
$blocked_users = intval($blocked_users_stmt->fetchColumn());

// Order Status Distribution
$status_query = "SELECT status, COUNT(*) as count FROM orders GROUP BY status";
$status_stmt = $db->prepare($status_query);
$status_stmt->execute();

$order_status_distribution = [];
while ($row = $status_stmt->fetch(PDO::FETCH_ASSOC)) {
    $order_status_distribution[] = [
        'status' => $row['status'],
        'count' => intval($row['count'])
    ];
}

// Revenue trend (last 30 days)
$revenue_trend_query = "SELECT DATE(created_at) as date, SUM(total_amount) as revenue 
                        FROM orders 
                        WHERE created_at >= DATE_SUB(NOW(), INTERVAL 30 DAY)
                        GROUP BY DATE(created_at)
                        ORDER BY date ASC";
$revenue_trend_stmt = $db->prepare($revenue_trend_query);
$revenue_trend_stmt->execute();

$revenue_trend = [];
while ($row = $revenue_trend_stmt->fetch(PDO::FETCH_ASSOC)) {
    $revenue_trend[] = [
        'date' => $row['date'],
        'revenue' => floatval($row['revenue'])
    ];
}

Response::success([
    'metrics' => [
        'totalRevenue' => $total_revenue,
        'totalOrders' => $total_orders,
        'totalUsers' => $total_users,
        'totalProducts' => $total_products,
        'recentOrders' => $recent_orders_count,
        'blockedUsers' => $blocked_users
    ],
    'orderStatusDistribution' => $order_status_distribution,
    'revenueTrend' => $revenue_trend
]);
?>
