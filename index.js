const express = require('express');
const app = express();
const bodyParser = require('body-parser');
app.use(bodyParser.json());

const knex = require('knex')({
    client: 'mysql2',
    connection: {
        host: 'localhost',
        port: 3306,
        user: 'root',
        password: '',
        database: 'plant_db'
    }
});
// LISTE DES PLANTES AVEC JOINTURE
app.get('/plants', async (req, res) => {
    try {
        const plants = await knex('plants')
            .join('categories', 'plants.category_id', '=', 'categories.id')
            .select(
                'plants.*',
                'categories.label as category_label'
            );

        res.status(200).json(plants);
    } catch (error) {
        res.status(500).json(error);
    }
});
// DETAILS D'UNE PLANTE
app.get('/plants/:id', async (req, res) => {
    try {
        const plants = await knex('plants').where({ id: req.params.id }).select();
        if (plants.length === 0) {
            return res.status(404).json('student not found');
        }
        return res.status(200).json(plants[0]);
    } catch (error) {
        res.status(500).json(error);
    }
});
// AJOUT D'UNE PLANTE
app.post('/plants', async (req, res) => {
    try {
        const id = await knex('plants').returning('id').insert(req.body);
        const plants = await knex('plants').where({ id: id[0] }).select();
        res.status(201).json(plants[0]);
    } catch (error) {
        res.status(500).json(error);
    }
});
// LISTE DES CATEGORIES
app.get('/categories', async (req, res) => {
    try {
        const categories = await knex('categories').select();
        res.status(200).json(categories);
    } catch (error) {
        res.status(500).json(error);
    }
});
// SUPPRESSION D'UNE PLANTE
app.delete('/plants/:id', async (req, res) => {
    try {
        const nbrRecords = await knex('plants')
            .where({ id: req.params.id })
            .del();
        if (nbrRecords === 0) {
            return res.status(404).json();
        }
        res.status(204).json()
    } catch (error) {
        res.status(500).json(error);
    }
});
app.get('/categories/:id/plants', async (req, res) => {
    try {
        // VERIFICATION
        const category = await knex('categories')
            .where({ id: req.params.id })
            .first();

        if (!category) {
            return res.status(404).json('category not found');
        }

        // RECUPERATION
        const plants = await knex('plants')
            .where({ category_id: req.params.id })
            .select();

        return res.status(200).json({
            category,
            plants
        });

    } catch (error) {
        res.status(500).json(error);
    }
});

app.listen(3000, () => {
    console.log('SERVER is running on port 3000');
    knex.raw('SELECT 1;')
        .then(() => {
            console.log('Database connection succesful');
        })
        .catch((err) => {
            console.error('Database connection failed', err);
        })
});