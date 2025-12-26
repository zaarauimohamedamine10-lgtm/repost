<?php
header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

include_once '../../config/database.php';
include_once '../../config/cors.php';
include_once '../../config/auth.php';

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    exit; // Handle preflight
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    Response::error('Method not allowed', null, 405);
}

$data = json_decode(file_get_contents("php://input"), true);

if (!isset($data['name']) || !isset($data['email']) || !isset($data['password'])) {
    Response::error('Missing required fields: name, email, password', null, 400);
}

if (!filter_var($data['email'], FILTER_VALIDATE_EMAIL)) {
    Response::error('Invalid email format', ['email' => ['Please enter a valid email address']], 400);
}

if (strlen($data['password']) < 8) {
    Response::error('Password too short', ['password' => ['Password must be at least 8 characters']], 400);
}

$database = new Database();
$db = $database->getConnection();

// Check if email already exists
$check_query = "SELECT id FROM users WHERE email = :email";
$check_stmt = $db->prepare($check_query);
$check_stmt->bindParam(':email', $data['email']);
$check_stmt->execute();

if ($check_stmt->rowCount() > 0) {
    Response::error('Email already registered', ['email' => ['Email is already in use']], 400);
}

// Insert new user with default 'customer' role
$insert_query = "INSERT INTO users (name, email, password, role_id) 
                 SELECT :name, :email, :password, id FROM roles WHERE slug = 'customer' LIMIT 1";
$insert_stmt = $db->prepare($insert_query);

$hashed_password = password_hash($data['password'], PASSWORD_BCRYPT);
$insert_stmt->bindParam(':name', $data['name']);
$insert_stmt->bindParam(':email', $data['email']);
$insert_stmt->bindParam(':password', $hashed_password);

if ($insert_stmt->execute()) {
    $user_id = $db->lastInsertId();
    $auth = new Auth($db);
    $token = $auth->generateToken($user_id);

    Response::success([
        'user' => [
            'id' => intval($user_id),
            'name' => $data['name'],
            'email' => $data['email'],
            'role' => 'customer'
        ],
        'token' => $token
    ], 'User registered successfully', 201);
} else {
    Response::error('Registration failed', null, 500);
}
?>
