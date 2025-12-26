<?php
header("Content-Type: application/json; charset=UTF-8");

include_once '../config/database.php';
include_once '../config/cors.php';

Response::setCorsHeaders();

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    try {
        // Test database connection
        $database = new Database();
        $db = $database->getConnection();
        
        // Simple query to verify DB is working
        $query = "SELECT 1";
        $stmt = $db->prepare($query);
        $stmt->execute();
        
        Response::success([
            'status' => 'healthy',
            'timestamp' => date('Y-m-d H:i:s'),
            'database' => 'connected',
            'version' => '1.0.0'
        ], 'Backend is operational');
    } catch (Exception $e) {
        Response::error('Database connection failed: ' . $e->getMessage(), null, 503);
    }
} else {
    Response::error('Method not allowed', null, 405);
}
?>
