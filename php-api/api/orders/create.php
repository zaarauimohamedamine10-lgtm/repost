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

if (!isset($data['user_id']) || !isset($data['items']) || !isset($data['shipping_address'])) {
    Response::error('Missing required fields: user_id, items, shipping_address', null, 400);
}

$database = new Database();
$db = $database->getConnection();

try {
    $db->beginTransaction();

    // Calculate total amount
    $total_amount = 0;
    foreach ($data['items'] as $item) {
        $product_query = "SELECT price FROM products WHERE id = :id";
        $product_stmt = $db->prepare($product_query);
        $product_stmt->bindParam(':id', $item['product_id'], PDO::PARAM_INT);
        $product_stmt->execute();
        $product = $product_stmt->fetch(PDO::FETCH_ASSOC);
        
        if (!$product) {
            throw new Exception("Product ID {$item['product_id']} not found");
        }
        
        $total_amount += $product['price'] * $item['quantity'];
    }

    // Insert order
    $order_query = "INSERT INTO orders (user_id, total_amount, shipping_address, status) 
                    VALUES (:user_id, :total_amount, :shipping_address, 'pending')";
    $order_stmt = $db->prepare($order_query);
    
    $user_id = intval($data['user_id']);
    $shipping_address = $data['shipping_address'];
    
    $order_stmt->bindParam(':user_id', $user_id, PDO::PARAM_INT);
    $order_stmt->bindParam(':total_amount', $total_amount);
    $order_stmt->bindParam(':shipping_address', $shipping_address);
    $order_stmt->execute();

    $order_id = $db->lastInsertId();

    // Insert order items
    foreach ($data['items'] as $item) {
        $product_query = "SELECT price FROM products WHERE id = :id";
        $product_stmt = $db->prepare($product_query);
        $product_stmt->bindParam(':id', $item['product_id'], PDO::PARAM_INT);
        $product_stmt->execute();
        $product = $product_stmt->fetch(PDO::FETCH_ASSOC);

        $item_query = "INSERT INTO order_items (order_id, product_id, quantity, price) 
                       VALUES (:order_id, :product_id, :quantity, :price)";
        $item_stmt = $db->prepare($item_query);
        
        $order_id_int = intval($order_id);
        $product_id = intval($item['product_id']);
        $quantity = intval($item['quantity']);
        $price = floatval($product['price']);

        $item_stmt->bindParam(':order_id', $order_id_int, PDO::PARAM_INT);
        $item_stmt->bindParam(':product_id', $product_id, PDO::PARAM_INT);
        $item_stmt->bindParam(':quantity', $quantity, PDO::PARAM_INT);
        $item_stmt->bindParam(':price', $price);
        $item_stmt->execute();
    }

    $db->commit();

    Response::success(['id' => intval($order_id), 'total_amount' => floatval($total_amount)], 'Order created successfully', 201);
} catch (Exception $e) {
    $db->rollBack();
    Response::error('Failed to create order: ' . $e->getMessage(), null, 500);
}
?>
