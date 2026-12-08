const { createApp } = require('../apps/api/dist/bootstrap');

let cached;

module.exports = async (req, res) => {
  if (!cached) {
    const { server } = await createApp();
    cached = server;
  }
  return cached(req, res);
};
