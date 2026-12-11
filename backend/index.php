<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");

echo json_encode([
    "status" => true,
    "service" => "Alumni Management System API",
    "message" => "Backend is running"
]);
?>
