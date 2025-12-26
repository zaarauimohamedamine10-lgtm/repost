<?php
// Authentication Helper Class

class Auth {
    private $db;
    private $table = 'users';
    private $secret_key = 'your-secret-key-change-this'; // Change this in production!

    public function __construct($database) {
        $this->db = $database;
    }

    public function authenticate($email, $password) {
        $query = "SELECT id, name, email, role_id FROM " . $this->table . " WHERE email = :email AND password = :password";
        $stmt = $this->db->prepare($query);
        
        $hashed_password = password_hash($password, PASSWORD_BCRYPT);
        $stmt->bindParam(':email', $email);
        $stmt->bindParam(':password', $hashed_password);
        
        $stmt->execute();
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }

    public function generateToken($user_id) {
        $header = json_encode(['typ' => 'JWT', 'alg' => 'HS256']);
        $payload = json_encode([
            'user_id' => $user_id,
            'iat' => time(),
            'exp' => time() + (24 * 60 * 60) // 24 hour expiration
        ]);

        $header_encoded = base64_encode($header);
        $payload_encoded = base64_encode($payload);
        $signature = hash_hmac('sha256', $header_encoded . "." . $payload_encoded, $this->secret_key, true);
        $signature_encoded = base64_encode($signature);

        return $header_encoded . "." . $payload_encoded . "." . $signature_encoded;
    }

    public function verifyToken($token) {
        $parts = explode('.', $token);
        if (count($parts) != 3) return false;

        $signature = hash_hmac('sha256', $parts[0] . "." . $parts[1], $this->secret_key, true);
        $signature_encoded = base64_encode($signature);

        if ($signature_encoded !== $parts[2]) return false;

        $payload = json_decode(base64_decode($parts[1]), true);
        if ($payload['exp'] < time()) return false;

        return $payload;
    }

    public function getUserRole($user_id) {
        $query = "SELECT r.slug FROM " . $this->table . " u LEFT JOIN roles r ON u.role_id = r.id WHERE u.id = :user_id";
        $stmt = $this->db->prepare($query);
        $stmt->bindParam(':user_id', $user_id);
        $stmt->execute();
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }
}
?>
