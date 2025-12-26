<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

include_once '../../config/database.php';
include_once '../../config/cors.php';

Response::setCorsHeaders();

if ($_SERVER['REQUEST_METHOD'] !== 'DELETE') {
    Response::error('Method not allowed', null, 405);
}

$product_id = isset($_GET['id']) ? intval($_GET['id']) : 0;
if (!$product_id) {
    Response::error('Product ID is required', null, 400);
}

$database = new Database();
$db = $database->getConnection();

// Check if product exists
$check_query = "SELECT id FROM products WHERE id = :id";
$check_stmt = $db->prepare($check_query);
$check_stmt->bindParam(':id', $product_id, PDO::PARAM_INT);
$check_stmt->execute();

if ($check_stmt->rowCount() === 0) {
    Response::error('Product not found', null, 404);
}

$query = "DELETE FROM products WHERE id = :id";
$stmt = $db->prepare($query);
$stmt->bindParam(':id', $product_id, PDO::PARAM_INT);

if ($stmt->execute()) {
    Response::success(null, 'Product deleted successfully');
} else {
    Response::error('Failed to delete product', null, 500);
}
?>
