const isAuthenticated = (req, res, next) => {
    if (req.session && req.session.userId) {
        return next();
    }

    // Check if the request is for an API endpoint
    if (req.path.startsWith('/api')) {
        return res.status(401).json({ 
            success: false, 
            message: 'Please log in to access this resource' 
        });
    }

    // For page requests, redirect to login page
    res.redirect('/');
};

module.exports = {
    isAuthenticated
};