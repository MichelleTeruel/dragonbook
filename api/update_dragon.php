<?php
declare(strict_types=1);

require __DIR__ . '/db.php';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    json_response(['success' => false, 'message' => 'Method not allowed.'], 405);
}

$id = filter_var($_POST['id'] ?? null, FILTER_VALIDATE_INT);
$name = trim((string) ($_POST['name'] ?? ''));
$level = filter_var($_POST['level'] ?? null, FILTER_VALIDATE_INT);
$mutationCount = filter_var($_POST['mutation_count'] ?? null, FILTER_VALIDATE_INT);
$legendaryColor = isset($_POST['legendary_color']) && $_POST['legendary_color'] !== '0' ? 1 : 0;
$legendaryEyes = isset($_POST['legendary_eyes']) && $_POST['legendary_eyes'] !== '0' ? 1 : 0;

if ($id === false || $id <= 0) {
    json_response(['success' => false, 'message' => 'Invalid dragon ID.'], 400);
}
if ($name === '') {
    json_response(['success' => false, 'message' => 'Dragon name is required.'], 400);
}
if (mb_strlen($name) > 100) {
    json_response(['success' => false, 'message' => 'Dragon name must be 100 characters or fewer.'], 400);
}
if ($level === false || $level < 1 || $level > 40) {
    json_response(['success' => false, 'message' => 'Level must be a number between 1 and 40.'], 400);
}
if ($mutationCount === false || $mutationCount < 0 || $mutationCount > 5) {
    json_response(['success' => false, 'message' => 'Mutation count must be between 0 and 5.'], 400);
}

try {
    $stmt = $pdo->prepare('SELECT image_path FROM dragons WHERE id = ?');
    $stmt->execute([$id]);
    $existing = $stmt->fetch();
    if (!$existing) {
        json_response(['success' => false, 'message' => 'Dragon not found.'], 404);
    }

    $imagePath = $existing['image_path'];
    $newImagePath = null;

    if (isset($_FILES['image']) && is_array($_FILES['image']) && $_FILES['image']['error'] !== UPLOAD_ERR_NO_FILE) {
        $file = $_FILES['image'];
        if ($file['error'] !== UPLOAD_ERR_OK) {
            json_response(['success' => false, 'message' => 'Image upload failed.'], 400);
        }

        $allowedExtensions = ['jpg', 'jpeg', 'png', 'gif', 'webp'];
        $originalName = (string) $file['name'];
        $extension = strtolower(pathinfo($originalName, PATHINFO_EXTENSION));
        if (!in_array($extension, $allowedExtensions, true)) {
            json_response(['success' => false, 'message' => 'Invalid image type. Allowed: JPG, PNG, GIF, WEBP.'], 400);
        }

        $finfo = finfo_open(FILEINFO_MIME_TYPE);
        $mimeType = $finfo ? finfo_file($finfo, $file['tmp_name']) : '';
        if ($finfo) {
            finfo_close($finfo);
        }
        $allowedMimes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
        if (!in_array($mimeType, $allowedMimes, true)) {
            json_response(['success' => false, 'message' => 'Uploaded file is not a valid image.'], 400);
        }

        $uploadsDir = dirname(__DIR__) . DIRECTORY_SEPARATOR . 'uploads';
        if (!is_dir($uploadsDir)) {
            mkdir($uploadsDir, 0777, true);
        }

        $filename = 'dragon_' . bin2hex(random_bytes(8)) . '.' . $extension;
        $destination = $uploadsDir . DIRECTORY_SEPARATOR . $filename;

        if (!move_uploaded_file($file['tmp_name'], $destination)) {
            json_response(['success' => false, 'message' => 'Failed to save uploaded image.'], 500);
        }

        $newImagePath = 'uploads/' . $filename;
        $imagePath = $newImagePath;
    }

    $updateStmt = $pdo->prepare(
        'UPDATE dragons
         SET name = ?, image_path = ?, level = ?, mutation_count = ?, legendary_color = ?, legendary_eyes = ?
         WHERE id = ?'
    );
    $updateStmt->execute([$name, $imagePath, $level, $mutationCount, $legendaryColor, $legendaryEyes, $id]);

    // Remove old image file if it was replaced.
    if ($newImagePath && !empty($existing['image_path'])) {
        $oldFile = dirname(__DIR__) . DIRECTORY_SEPARATOR . str_replace('/', DIRECTORY_SEPARATOR, $existing['image_path']);
        if (is_file($oldFile)) {
            @unlink($oldFile);
        }
    }

    json_response(['success' => true, 'message' => 'Dragon updated successfully.']);
} catch (Throwable $e) {
    if (!empty($newImagePath)) {
        $fileOnDisk = dirname(__DIR__) . DIRECTORY_SEPARATOR . str_replace('/', DIRECTORY_SEPARATOR, $newImagePath);
        if (is_file($fileOnDisk)) {
            @unlink($fileOnDisk);
        }
    }
    json_response(['success' => false, 'message' => 'Failed to update dragon.'], 500);
}
