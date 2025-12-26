<?php
// Database Configuration and Connection Class

class Database {
    private $host;
    private $db_name;
    private $username;
    private $password;
    private $conn;

    public function __construct() {
        // Use environment variables with no fallback to localhost
        $this->host = getenv('DB_HOST') ?: 'sql311.infinityfree.com';
        $this->db_name = getenv('DB_NAME') ?: 'if0_37990837_ecommerce_platform';
        $this->username = getenv('DB_USER') ?: 'if0_37990837';
        $this->password = getenv('DB_PASS') ?: '';
    }

    public function getConnection() {
        $this->conn = null;

        try {
            $this->conn = new PDO(
                'mysql:host=' . $this->host . ';dbname=' . $this->db_name,
                $this->username,
                $this->password
            );
            $this->conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        } catch (PDOException $e) {
            echo json_encode(array(
                "success" => false,
                "message" => "Database connection failed: " . $e->getMessage()
            ));
            exit();
        }

        return $this->conn;
    }
}
?>
