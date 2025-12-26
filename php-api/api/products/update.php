<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

include_once '../../config/database.php';
include_once '../../config/cors.php';

Response::setCorsHeaders();

if ($_SERVER['REQUEST_METHOD'] !== 'PUT' && $_SERVER['REQUEST_METHOD'] !== 'PATCH') {
    Response::error('Method not allowed', null, 405);
}

$product_id = isset($_GET['id']) ? intval($_GET['id']) : 0;
if (!$product_id) {
    Response::error('Product ID is required', null, 400);
}

$data = json_decode(file_get_contents("php://input"), true);

$database = new Database();
$db = $database->getConnection();

$fields = [];
$params = [];

if (isset($data['name'])) {
    $fields[] = "name = :name";
    $params[':name'] = $data['name'];
}
if (isset($data['description'])) {
    $fields[] = "description = :description";
    $params[':description'] = $data['description'];
}
if (isset($data['price'])) {
    $fields[] = "price = :price";
    $params[':price'] = floatval($data['price']);
}
if (isset($data['stock_quantity'])) {
    $fields[] = "stock_quantity = :stock_quantity";
    $params[':stock_quantity'] = intval($data['stock_quantity']);
}
if (isset($data['is_active'])) {
    $fields[] = "is_active = :is_active";
    $params[':is_active'] = boolval($data['is_active']);
}
if (isset($data['is_featured'])) {
    $fields[] = "is_featured = :is_featured";
    $params[':is_featured'] = boolval($data['is_featured']);
}

if (empty($fields)) {
    Response::error('No fields to update', null, 400);
}

$fields[] = "updated_at = NOW()";
$query = "UPDATE products SET " . implode(', ', $fields) . " WHERE id = :id";
$params[':id'] = $product_id;

$stmt = $db->prepare($query);
foreach ($params as $key => $value) {
    if ($key === ':stock_quantity' || $key === ':id') {
        $stmt->bindParam($key, $value, PDO::PARAM_INT);
    } elseif ($key === ':price') {
        $stmt->bindParam($key, $value);
    } elseif ($key === ':is_active' || $key === ':is_featured') {
        $stmt->bindParam($key, $value, PDO::PARAM_BOOL);
    } else {
        $stmt->bindParam($key, $value);
    }
}

if ($stmt->execute()) {
    Response::success(null, 'Product updated successfully');
} else {
    Response::error('Failed to update product', null, 500);
}
?>
