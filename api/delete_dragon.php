<?php
declare(strict_types=1);

require __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['success' => false, 'message' => 'Method not allowed.'], 405);
}

$id = filter_var($_POST['id'] ?? null, FILTER_VALIDATE_INT);
if ($id === false || $id <= 0) {
    $raw = file_get_contents('php://input');
    if ($raw) {
        $decoded = json_decode($raw, true);
        if (is_array($decoded) && isset($decoded['id'])) {
            $id = filter_var($decoded['id'], FILTER_VALIDATE_INT);
        }
    }
}

if ($id === false || $id <= 0) {
    json_response(['success' => false, 'message' => 'Invalid dragon ID.'], 400);
}

try {
    $stmt = $pdo->prepare('SELECT image_path FROM dragons WHERE id = ?');
    $stmt->execute([$id]);
    $dragon = $stmt->fetch();

    if (!$dragon) {
        json_response(['success' => false, 'message' => 'Dragon not found.'], 404);
    }

    $deleteStmt = $pdo->prepare('DELETE FROM dragons WHERE id = ?');
    $deleteStmt->execute([$id]);

    if (!empty($dragon['image_path'])) {
        $filePath = dirname(__DIR__) . DIRECTORY_SEPARATOR . str_replace('/', DIRECTORY_SEPARATOR, $dragon['image_path']);
        if (is_file($filePath)) {
            @unlink($filePath);
        }
    }

    json_response(['success' => true, 'message' => 'Dragon deleted successfully.']);
} catch (Throwable $e) {
    json_response(['success' => false, 'message' => 'Failed to delete dragon.'], 500);
}
