<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

include_once '../../config/database.php';

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $database = new Database();
    $db = $database->getConnection();

    $category = isset($_GET['category']) ? $_GET['category'] : null;
    $featured = isset($_GET['featured']) ? filter_var($_GET['featured'], FILTER_VALIDATE_BOOLEAN) : null;
    $limit = isset($_GET['limit']) ? intval($_GET['limit']) : 10;
    $page = isset($_GET['page']) ? intval($_GET['page']) : 1;
    $offset = ($page - 1) * $limit;

    $query = "SELECT p.*, c.name as category_name, 
                     (SELECT url FROM product_images WHERE product_id = p.id AND is_thumbnail = 1 LIMIT 1) as thumbnail_url
              FROM products p
              LEFT JOIN categories c ON p.category_id = c.id
              WHERE p.is_active = 1";

    if ($category) {
        $query .= " AND c.slug = :category";
    }

    if ($featured !== null) {
        $query .= " AND p.is_featured = :featured";
    }

    $query .= " ORDER BY p.created_at DESC LIMIT :limit OFFSET :offset";

    $stmt = $db->prepare($query);

    if ($category) {
        $stmt->bindParam(":category", $category);
    }

    if ($featured !== null) {
        $featured_val = $featured ? 1 : 0;
        $stmt->bindParam(":featured", $featured_val, PDO::PARAM_INT);
    }

    $stmt->bindParam(":limit", $limit, PDO::PARAM_INT);
    $stmt->bindParam(":offset", $offset, PDO::PARAM_INT);

    $stmt->execute();

    $products = [];
    while ($row = $stmt->fetch(PDO::FETCH_ASSOC)) {
        $products[] = array(
            "id" => $row['id'],
            "slug" => $row['slug'],
            "title" => $row['title'],
            "base_price" => floatval($row['base_price']),
            "category_name" => $row['category_name'],
            "image" => $row['thumbnail_url'],
            "is_featured" => boolval($row['is_featured']),
            "sku" => $row['sku']
        );
    }

    // Get total count for pagination
    $count_query = "SELECT COUNT(*) FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.is_active = 1";
    if ($category) $count_query .= " AND c.slug = :category";
    if ($featured !== null) $count_query .= " AND p.is_featured = :featured";
    
    $count_stmt = $db->prepare($count_query);
    if ($category) $count_stmt->bindParam(":category", $category);
    if ($featured !== null) $count_stmt->bindParam(":featured", $featured_val, PDO::PARAM_INT);
    $count_stmt->execute();
    $total_count = $count_stmt->fetchColumn();

    http_response_code(200);
    echo json_encode(array(
        "success" => true,
        "data" => $products,
        "total" => intval($total_count),
        "page" => $page,
        "last_page" => ceil($total_count / $limit)
    ));
}
?>
