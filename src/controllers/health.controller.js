/**
 * GET /health
 * Returns the current health status of the API and its dependencies.
 */
const getHealth = (req, res) => {
  res.status(200).json({
    success: true,
    database: 'not_connected_yet',
    status: 'ready',
  });
};

module.exports = { getHealth };
