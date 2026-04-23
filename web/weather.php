<?php

$conn = mysqli_connect("localhost", "root", "", "weatherx_db");

if (!$conn) {
    die("Connection failed: " . mysqli_connect_error());
}

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

/**
 * WeatherX Backend Proxy
 * Author: Intelligence Core
 * This script acts as a secure intermediary for weather data acquisition.
 */

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: *');

// Intelligence mapping for expected parameters
$lat = isset($_GET['lat']) ? floatval($_GET['lat']) : 23.8103;
$lon = isset($_GET['lon']) ? floatval($_GET['lon']) : 90.4125;
$type = isset($_GET['type']) ? $_GET['type'] : 'weather'; // 'weather' or 'aqi'

if ($type === 'aqi') {
    $apiUrl = "https://air-quality-api.open-meteo.com/v1/air-quality?latitude=$lat&longitude=$lon&current=pm10,pm2_5,nitrogen_dioxide,european_aqi";
} else {
    $apiUrl = "https://api.open-meteo.com/v1/forecast?latitude=$lat&longitude=$lon&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,wind_direction_10m,surface_pressure,precipitation,visibility,cloud_cover&daily=weather_code,temperature_2m_max,temperature_2m_min,uv_index_max,sunrise,sunset,precipitation_sum&wind_speed_unit=kmh&forecast_days=7";
}


try {
    $response = file_get_contents($apiUrl);
    if ($response === false) {
        throw new Exception("Uplink timeout: Unable to reach meteorological satellites.");
    }
    echo $response;
} catch (Exception $e) {
    http_response_code(500);
    echo json_encode([
        'status' => 'error',
        'message' => $e->getMessage(),
        'timestamp' => date('Y-m-d H:i:s')
    ]);
}
?>