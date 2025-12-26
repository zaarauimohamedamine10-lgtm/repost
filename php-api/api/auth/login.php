<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

include_once '../../config/database.php';
include_once '../../config/cors.php';
include_once '../../config/auth.php';

Response::setCorsHeaders();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::error('Method not allowed', null, 405);
}

$data = json_decode(file_get_contents("php://input"), true);

if (!isset($data['email']) || !isset($data['password'])) {
    Response::error('Missing required fields: email, password', null, 400);
}

$database = new Database();
$db = $database->getConnection();

$query = "SELECT u.id, u.name, u.email, u.password, r.slug as role FROM users u 
          LEFT JOIN roles r ON u.role_id = r.id 
          WHERE u.email = :email";
$stmt = $db->prepare($query);
$stmt->bindParam(':email', $data['email']);
$stmt->execute();

$user = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$user || !password_verify($data['password'], $user['password'])) {
    Response::error('Invalid email or password', null, 401);
}

$auth = new Auth($db);
$token = $auth->generateToken($user['id']);

Response::success([
    'user' => [
        'id' => intval($user['id']),
        'name' => $user['name'],
        'email' => $user['email'],
        'role' => $user['role']
    ],
    'token' => $token
], 'Login successful');
?>
