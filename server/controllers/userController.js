const User = require('../models/User');

// GET /api/users - list all users for the Users page.
// Only the name and the join date are sent: no email or password (privacy).
exports.getUsers = async (req, res) => {
  try {
    const users = await User.find().select('name createdAt').sort({ name: 1 });
    res.json(users);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
