const express = require('express');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { db, TRYON_DIR } = require('../db');

const router = express.Router();

function requireAuth(req, res, next) {
    if (!req.session || !req.session.user) {
        return res.status(401).json({ success: false, error: 'Please log in to use this feature.' });
    }
    next();
}

const DATA_URL_RE = /^data:image\/(png|jpe?g|webp);base64,([A-Za-z0-9+/=\s]+)$/;

router.post('/', requireAuth, (req, res) => {
    const productId = Number.parseInt(req.body.productId, 10);
    const userImage = String(req.body.userImage || '').slice(0, 500);
    const resultImage = String(req.body.resultImage || '');

    const match = resultImage.match(DATA_URL_RE);
    if (!match) {
        return res.status(400).json({ success: false, error: 'Invalid try-on image data.' });
    }

    const mime = match[1].toLowerCase();
    const ext = mime === 'jpeg' || mime === 'jpg' ? 'jpg' : mime;
    const buffer = Buffer.from(match[2], 'base64');

    if (buffer.length === 0 || buffer.length > 8 * 1024 * 1024) {
        return res.status(400).json({ success: false, error: 'Image is empty or larger than 8MB.' });
    }

    const product = Number.isInteger(productId)
        ? db.prepare('SELECT id FROM products WHERE id = ?').get(productId)
        : null;

    const filename = `tryon-${req.session.user.id}-${Date.now()}-${crypto.randomBytes(4).toString('hex')}.${ext}`;
    const filePath = path.join(TRYON_DIR, filename);

    try {
        fs.writeFileSync(filePath, buffer);

        const result = db
            .prepare('INSERT INTO tryon_sessions (user_id, product_id, user_image, result_image) VALUES (?, ?, ?, ?)')
            .run(req.session.user.id, product ? product.id : null, userImage, filename);

        res.status(201).json({
            success: true,
            id: Number(result.lastInsertRowid),
            imageUrl: `/uploads/${filename}`
        });
    } catch (error) {
        console.error('Save try-on error:', error);
        res.status(500).json({ success: false, error: 'Could not save your try-on session.' });
    }
});

router.get('/history', requireAuth, (req, res) => {
    const sessions = db
        .prepare(`
            SELECT
                t.id,
                t.product_id AS productId,
                t.result_image AS imageFile,
                t.created_at AS createdAt,
                p.name AS productName,
                p.category AS productCategory,
                p.thumb_url AS productThumb
            FROM tryon_sessions t
            LEFT JOIN products p ON p.id = t.product_id
            WHERE t.user_id = ?
            ORDER BY t.id DESC
        `)
        .all(req.session.user.id);

    const history = sessions.map((session) => ({
        id: session.id,
        productId: session.productId,
        productName: session.productName || 'Removed product',
        productCategory: session.productCategory || 'Apparel',
        productThumb: session.productThumb || '/images/garments/shirt.svg',
        imageUrl: `/uploads/${session.imageFile}`,
        createdAt: session.createdAt
    }));

    res.json({ success: true, history });
});

router.delete('/history/:id', requireAuth, (req, res) => {
    const id = Number.parseInt(req.params.id, 10);
    if (!Number.isInteger(id)) {
        return res.status(400).json({ success: false, error: 'Invalid session id.' });
    }

    const session = db
        .prepare('SELECT * FROM tryon_sessions WHERE id = ? AND user_id = ?')
        .get(id, req.session.user.id);

    if (!session) {
        return res.status(404).json({ success: false, error: 'Try-on session not found.' });
    }

    try {
        const filePath = path.join(TRYON_DIR, path.basename(session.result_image));
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }
        db.prepare('DELETE FROM tryon_sessions WHERE id = ?').run(id);
        res.json({ success: true });
    } catch (error) {
        console.error('Delete try-on error:', error);
        res.status(500).json({ success: false, error: 'Could not delete this session.' });
    }
});

module.exports = router;
