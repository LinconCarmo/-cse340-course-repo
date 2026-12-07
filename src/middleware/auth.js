const requireLogin = (req, res, next) => {
    if (!req.session.account) {
        req.flash('Please log in to access that page.');
        return res.redirect('/login');
    }

    next();
};

const requireRole = (role) => (req, res, next) => {
    if (!req.session.account) {
        req.flash('Please log in to access that page.');
        return res.redirect('/login');
    }

    if (req.session.account.account_type !== role) {
        req.flash('You do not have permission to access that page.');
        return res.redirect('/dashboard');
    }

    next();
};

export { requireLogin, requireRole };
