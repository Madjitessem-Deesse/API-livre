const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const app = express();
const port = 3000;

//  analyser les corps de requêtes JSON
app.use(express.json());


// Le fichier database.db sera créé s'il n'existe pas
const db = new sqlite3.Database('./database.db', (err) => {
    if (err) {
    
        console.error(err.message);
    }
    console.log('Connecté à la base de données.');
});

// Exécute des commandes de manière séquentielle pour garantir l'ordre
db.serialize(() => {
    db.run(`
        CREATE TABLE IF NOT EXISTS books (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            author TEXT NOT NULL
        )
    `, (err) => {
        if (err) {
            console.error(err.message);
        }
        console.log('Table des livres créée ou déjà existante.');
    });
});

// Récupère tous les livres
app.get('/books', (req, res) => {
    db.all('SELECT * FROM books', [], (err, rows) => {
        if (err) {
            res.status(500).json({ error: err.message });
            return;
        }
        
        res.json({
            message: 'succès',
            data: rows
        });
    });
});

app.post('/books', (req, res) => {
    // Extrait le titre et l'auteur du corps de la requête
    const { title, author } = req.body;

    if (!title || !author) {
        res.status(400).json({ error: 'Veuillez fournir le titre et l\'auteur.' });
        return;
    }

    const sql = 'INSERT INTO books (title, author) VALUES (?, ?)';
    db.run(sql, [title, author], function(err) {
        if (err) {
            
            res.status(500).json({ error: err.message });
            return;
        }
        // Renvoie le livre nouvellement créé avec son ID
        res.status(201).json({
            message: 'Livre ajouté avec succès',
            bookId: this.lastID, 
            book: { title, author }
        });
    });
});


app.listen(port, () => {
    console.log(`Serveur en cours d'exécution sur http://localhost:${port}`);
});

// Arrêt du serveur en cas de signal SIGINT 
process.on('SIGINT', () => {
    db.close((err) => {
        if (err) {
            console.error(err.message);
        }
        console.log('Connexion à la base de données fermée.');
        process.exit(0);
    });
});