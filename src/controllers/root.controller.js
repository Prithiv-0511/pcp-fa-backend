/**
 * GET /
 * Returns a simple ready message for the API root.
 */
const getRoot = (req, res) => {
  res.status(200).json({
    success: true,
    message: 'PCP FA Backend Ready',
  });
};

module.exports = { getRoot };
