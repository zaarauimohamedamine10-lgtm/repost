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

// Top Selling Products
$top_products_query = "SELECT p.id, p.name, SUM(oi.quantity) as units_sold, SUM(oi.quantity * oi.price) as revenue
                       FROM products p
                       LEFT JOIN order_items oi ON p.id = oi.product_id
                       GROUP BY p.id, p.name
                       ORDER BY units_sold DESC
                       LIMIT 10";
$top_products_stmt = $db->prepare($top_products_query);
$top_products_stmt->execute();

$top_products = [];
while ($row = $top_products_stmt->fetch(PDO::FETCH_ASSOC)) {
    $top_products[] = [
        'id' => intval($row['id']),
        'name' => $row['name'],
        'unitsSold' => intval($row['units_sold'] ?? 0),
        'revenue' => floatval($row['revenue'] ?? 0)
    ];
}

// Low Stock Products
$low_stock_query = "SELECT id, name, stock_quantity FROM products WHERE stock_quantity < 10 AND is_active = 1 ORDER BY stock_quantity ASC";
$low_stock_stmt = $db->prepare($low_stock_query);
$low_stock_stmt->execute();

$low_stock_products = [];
while ($row = $low_stock_stmt->fetch(PDO::FETCH_ASSOC)) {
    $low_stock_products[] = [
        'id' => intval($row['id']),
        'name' => $row['name'],
        'stockQuantity' => intval($row['stock_quantity'])
    ];
}

Response::success([
    'topProducts' => $top_products,
    'lowStockProducts' => $low_stock_products
]);
?>
