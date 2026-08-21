const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

const LIST_SELECT = {
  id: true,
  game: true,
  player: true,
  score: true,
  date: true
};

router.get('/', async (req, res) => {
  try {
    const requestedPage = Number.parseInt(req.query.page, 10);
    const requestedLimit = Number.parseInt(req.query.limit, 10);
    const page = Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
    const limit = Number.isInteger(requestedLimit) && requestedLimit > 0
      ? Math.min(requestedLimit, 100)
      : 20;
    const skip = (page - 1) * limit;

    const [scores, total] = await Promise.all([
      prisma.score.findMany({
        skip,
        take: limit,
        select: LIST_SELECT,
        orderBy: { date: 'desc' }
      }),
      prisma.score.count()
    ]);

    const totalPages = Math.ceil(total / limit);

    res.json({
      data: scores,
      meta: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1
      }
    });
  } catch (error) {
    console.error('Error fetching scores:', error);
    res.status(500).json({ error: 'Failed to fetch scores' });
  }
});

module.exports = router;
