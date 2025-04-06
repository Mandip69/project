// /middlewares/authMiddleware.js

module.exports = (req, res, next) => {
    if (!req.session.isLoggedIn) {
        return res.redirect('/login'); // Redirect to login if not logged in
    }
    next(); // Allow access if logged in
};

