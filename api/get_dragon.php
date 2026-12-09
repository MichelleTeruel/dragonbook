<?php
declare(strict_types=1);

require __DIR__ . '/db.php';

$id = isset($_GET['id']) ? (int) $_GET['id'] : 0;
if ($id <= 0) {
    json_response(['success' => false, 'message' => 'Invalid dragon ID.'], 400);
}

try {
    $stmt = $pdo->prepare(
        'SELECT id, name, image_path, level, mutation_count, legendary_color, legendary_eyes, created_at
         FROM dragons WHERE id = ?'
    );
    $stmt->execute([$id]);
    $dragon = $stmt->fetch();

    if (!$dragon) {
        json_response(['success' => false, 'message' => 'Dragon not found.'], 404);
    }

    $dragon['id'] = (int) $dragon['id'];
    $dragon['level'] = (int) $dragon['level'];
    $dragon['mutation_count'] = (int) $dragon['mutation_count'];
    $dragon['legendary_color'] = (int) $dragon['legendary_color'];
    $dragon['legendary_eyes'] = (int) $dragon['legendary_eyes'];

    json_response(['success' => true, 'dragon' => $dragon]);
} catch (Throwable $e) {
    json_response(['success' => false, 'message' => 'Failed to fetch dragon details.'], 500);
}
