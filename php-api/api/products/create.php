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

if (!isset($data['name']) || !isset($data['price'])) {
    Response::error('Missing required fields: name, price', null, 400);
}

$database = new Database();
$db = $database->getConnection();

$query = "INSERT INTO products (name, description, price, category_id, stock_quantity, is_active, is_featured) 
          VALUES (:name, :description, :price, :category_id, :stock_quantity, :is_active, :is_featured)";

$stmt = $db->prepare($query);

$name = $data['name'];
$description = $data['description'] ?? '';
$price = floatval($data['price']);
$category_id = isset($data['category_id']) ? intval($data['category_id']) : null;
$stock_quantity = isset($data['stock_quantity']) ? intval($data['stock_quantity']) : 0;
$is_active = isset($data['is_active']) ? boolval($data['is_active']) : true;
$is_featured = isset($data['is_featured']) ? boolval($data['is_featured']) : false;

$stmt->bindParam(':name', $name);
$stmt->bindParam(':description', $description);
$stmt->bindParam(':price', $price);
$stmt->bindParam(':category_id', $category_id);
$stmt->bindParam(':stock_quantity', $stock_quantity, PDO::PARAM_INT);
$stmt->bindParam(':is_active', $is_active, PDO::PARAM_BOOL);
$stmt->bindParam(':is_featured', $is_featured, PDO::PARAM_BOOL);

if ($stmt->execute()) {
    $product_id = $db->lastInsertId();
    Response::success(['id' => intval($product_id)], 'Product created successfully', 201);
} else {
    Response::error('Failed to create product', null, 500);
}
?>
