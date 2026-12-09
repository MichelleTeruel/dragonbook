# Dragon Book

A simple local web application for managing a personal dragon collection. It uses a single-page interface with PHP and MySQL for persistent storage.

## Technologies
- HTML, CSS, JavaScript (frontend)
- PHP (backend API)
- MySQL (database)
- Designed for local use with XAMPP

## Project Structure
```text
dragonbook/
├── api/
│   ├── db.php
│   ├── create_dragon.php
│   ├── get_dragons.php
│   ├── get_dragon.php
│   ├── update_dragon.php
│   └── delete_dragon.php
├── css/
│   └── style.css
├── js/
│   └── app.js
├── uploads/
│   └── .gitkeep
├── database.sql
├── index.html
└── README.md
```

## Setup (XAMPP)
1. **Place the project in XAMPP's web root**
   - Copy/move this project folder to: `C:\xampp\htdocs\dragonbook`
   - The application must be accessible at: `http://localhost/dragonbook/`
   - If your folder is currently named differently (for example `dragon_book`), rename it to `dragonbook`.

2. **Start XAMPP services**
   - Open the XAMPP Control Panel and start **Apache** and **MySQL**.

3. **Create the database and table**
   - Open phpMyAdmin: `http://localhost/phpmyadmin/`
   - Go to the **SQL** tab and run the contents of `database.sql` (included in this project), or use **Import** to import the file.
   - This creates:
     - Database: `dragon_book_db`
     - Table: `dragons`

4. **Verify database credentials (if needed)**
   - Default XAMPP settings are used in `api/db.php`:
     - Host: `localhost`
     - Database: `dragon_book_db`
     - User: `root`
     - Password: *(empty)*
   - If your MySQL credentials differ, update them in `api/db.php`.

5. **Open the app**
   - Visit: `http://localhost/dragonbook/`
   - The collection starts empty. Use **Add Dragon** to register dragons.

## Features
- **Collection view**: Displays registered dragons as cards with name, image, level, mutation count, and legendary attributes.
- **Search and filters**: Search by name and filter by legendary color, legendary eyes, and mutation count.
- **Dragon details**: Click a card to view full details in a modal.
- **CRUD functionality**:
  - Create: Register a new dragon
  - Read: View collection and individual dragon details
  - Update: Edit existing dragon information
  - Delete: Remove a dragon from the collection
- **Image uploads**: Optional dragon images are saved in the local `uploads/` folder, and their paths are stored in MySQL.
- **Empty state**: Shows a message when no dragons are registered.

## Notes
- Uploaded images are stored in the `uploads/` directory. Ensure the folder is writable by the web server (this is typically fine in a local XAMPP setup on Windows).
- The project uses prepared statements for database queries.
- No sample/dummy dragon data is included.
