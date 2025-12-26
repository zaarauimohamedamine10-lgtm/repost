<?php
class Response {
    public static function setCorsHeaders() {
        $allowed_origins = [
            'https://v0-ecommerceplatformspecifications-three.vercel.app',
            'https://backen.page.gd'
        ];
        
        $origin = $_SERVER['HTTP_ORIGIN'] ?? '';
        
        if (in_array($origin, $allowed_origins)) {
            header("Access-Control-Allow-Origin: $origin");
        }
        
        header("Content-Type: application/json; charset=UTF-8");
        header("Access-Control-Allow-Methods: GET, POST, PUT, PATCH, DELETE, OPTIONS");
        header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
        header("Access-Control-Allow-Credentials: true");
    }

    public static function json($success, $data = null, $message = null, $errors = null, $status_code = 200) {
        http_response_code($status_code);
        echo json_encode([
            "success" => $success,
            "data" => $data,
            "message" => $message,
            "error" => $message, // Added "error" field for consistency with frontend expectations
            "errors" => $errors
        ]);
        exit();
    }

    public static function error($message, $errors = null, $status_code = 400) {
        self::json(false, null, $message, $errors, $status_code);
    }

    public static function success($data, $message = null, $status_code = 200) {
        self::json(true, $data, $message, null, $status_code);
    }
}
?>
