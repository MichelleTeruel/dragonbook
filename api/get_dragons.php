<?php
declare(strict_types=1);

require __DIR__ . '/db.php';

try {
    $stmt = $pdo->query(
        'SELECT id, name, image_path, level, mutation_count, legendary_color, legendary_eyes, created_at
         FROM dragons
         ORDER BY created_at DESC, id DESC'
    );
    $dragons = $stmt->fetchAll();

    foreach ($dragons as &$dragon) {
        $dragon['id'] = (int) $dragon['id'];
        $dragon['level'] = (int) $dragon['level'];
        $dragon['mutation_count'] = (int) $dragon['mutation_count'];
        $dragon['legendary_color'] = (int) $dragon['legendary_color'];
        $dragon['legendary_eyes'] = (int) $dragon['legendary_eyes'];
    }

    json_response(['success' => true, 'dragons' => $dragons]);
} catch (Throwable $e) {
    json_response(['success' => false, 'message' => 'Failed to fetch dragons.'], 500);
}
