<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

include_once '../../config/database.php';
include_once '../../config/jwt.php';

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $database = new Database();
    $db = $database->getConnection();
    $jwt = new JWTHandler();
    $token = $jwt->getTokenFromHeader();
    
    $decoded = $jwt->validateToken($token);
    $data = json_decode(file_get_contents("php://input"));

    if (empty($data->product_id)) {
        http_response_code(400);
        echo json_encode(["success" => false, "message" => "Product ID is required"]);
        exit;
    }

    $user_id = $decoded ? $decoded->id : null;
    $session_id = $data->session_id ?? null;
    $quantity = $data->quantity ?? 1;
    $variant_id = $data->variant_id ?? null;

    // Check if item already exists in cart
    $check_query = "SELECT id, quantity FROM cart_items WHERE product_id = :product_id AND (user_id = :user_id OR session_id = :session_id)";
    $check_stmt = $db->prepare($check_query);
    $check_stmt->bindParam(":product_id", $data->product_id);
    $check_stmt->bindParam(":user_id", $user_id);
    $check_stmt->bindParam(":session_id", $session_id);
    $check_stmt->execute();

    if ($check_stmt->rowCount() > 0) {
        $row = $check_stmt->fetch(PDO::FETCH_ASSOC);
        $new_quantity = $row['quantity'] + $quantity;
        $query = "UPDATE cart_items SET quantity = :quantity WHERE id = :id";
        $stmt = $db->prepare($query);
        $stmt->bindParam(":quantity", $new_quantity);
        $stmt->bindParam(":id", $row['id']);
    } else {
        $query = "INSERT INTO cart_items (user_id, session_id, product_id, variant_id, quantity) VALUES (:user_id, :session_id, :product_id, :variant_id, :quantity)";
        $stmt = $db->prepare($query);
        $stmt->bindParam(":user_id", $user_id);
        $stmt->bindParam(":session_id", $session_id);
        $stmt->bindParam(":product_id", $data->product_id);
        $stmt->bindParam(":variant_id", $variant_id);
        $stmt->bindParam(":quantity", $quantity);
    }

    if ($stmt->execute()) {
        http_response_code(200);
        echo json_encode(["success" => true, "message" => "Item added to cart"]);
    } else {
        http_response_code(500);
        echo json_encode(["success" => false, "message" => "Failed to add to cart"]);
    }
}
?>
