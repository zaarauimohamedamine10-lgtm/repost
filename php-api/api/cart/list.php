<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

include_once '../../config/database.php';
include_once '../../config/jwt.php';

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $database = new Database();
    $db = $database->getConnection();
    $jwt = new JWTHandler();
    $token = $jwt->getTokenFromHeader();
    
    $decoded = $jwt->validateToken($token);
    $user_id = $decoded ? $decoded->id : null;
    $session_id = $_GET['session_id'] ?? null;

    $query = "SELECT c.*, p.title, p.base_price, p.slug, 
                     (SELECT url FROM product_images WHERE product_id = p.id AND is_thumbnail = 1 LIMIT 1) as image_url
              FROM cart_items c
              JOIN products p ON c.product_id = p.id
              WHERE (c.user_id = :user_id OR c.session_id = :session_id)
              ORDER BY c.created_at DESC";

    $stmt = $db->prepare($query);
    $stmt->bindParam(":user_id", $user_id);
    $stmt->bindParam(":session_id", $session_id);
    $stmt->execute();

    $items = [];
    $total = 0;

    while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
        $subtotal = $row['base_price'] * $row['quantity'];
        $total += $subtotal;
        $items[] = array(
            "id" => $row['id'],
            "product_id" => $row['product_id'],
            "title" => $row['title'],
            "price" => floatval($row['base_price']),
            "quantity" => intval($row['quantity']),
            "subtotal" => $subtotal,
            "image" => $row['image_url'],
            "slug" => $row['slug']
        );
    }

    http_response_code(200);
    echo json_encode([
        "success" => true,
        "data" => [
            "items" => $items,
            "total" => $total
        ]
    ]);
}
?>
