import bcrypt from 'bcryptjs';
import {
    createAccount,
    getAccountByEmail,
    getAllAccounts
} from '../models/accounts.js';
import { getVolunteerProjectsByAccountId } from '../models/projects.js';

const buildLogin = (req, res) => {
    res.render('login', {
        title: 'Log In',
        email: '',
        error: null
    });
};

const login = async (req, res, next) => {
    const email = (req.body.email || '').trim().toLowerCase();
    const password = req.body.password || '';

    try {
        const account = await getAccountByEmail(email);
        const validPassword = account
            ? await bcrypt.compare(password, account.account_password)
            : false;

        if (!validPassword) {
            return res.status(401).render('login', {
                title: 'Log In',
                email,
                error: 'Email or password is incorrect.'
            });
        }

        req.session.regenerate((error) => {
            if (error) return next(error);

            req.session.account = {
                account_id: account.account_id,
                account_firstname: account.account_firstname,
                account_lastname: account.account_lastname,
                account_email: account.account_email,
                account_type: account.account_type
            };
            req.flash('You are now logged in.');
            res.redirect('/dashboard');
        });
    } catch (error) {
        next(error);
    }
};

const buildRegistration = (req, res) => {
    res.render('register', {
        title: 'Create Account',
        account: {},
        error: null
    });
};

const register = async (req, res, next) => {
    const account = {
        account_firstname: (req.body.firstname || '').trim(),
        account_lastname: (req.body.lastname || '').trim(),
        account_email: (req.body.email || '').trim().toLowerCase()
    };
    const password = req.body.password || '';

    if (
        account.account_firstname.length < 1 ||
        account.account_firstname.length > 50 ||
        account.account_lastname.length < 1 ||
        account.account_lastname.length > 50 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(account.account_email) ||
        account.account_email.length > 255 ||
        password.length < 8 ||
        Buffer.byteLength(password, 'utf8') > 72
    ) {
        return res.status(400).render('register', {
            title: 'Create Account',
            account,
            error: 'Enter valid names and email, and a password between 8 and 72 characters.'
        });
    }

    try {
        if (await getAccountByEmail(account.account_email)) {
            return res.status(409).render('register', {
                title: 'Create Account',
                account,
                error: 'An account with that email already exists.'
            });
        }

        account.account_password = await bcrypt.hash(password, 12);
        await createAccount(account);
        req.flash('Your account was created. You can now log in.');
        res.redirect('/login');
    } catch (error) {
        if (error.code === '23505') {
            return res.status(409).render('register', {
                title: 'Create Account',
                account,
                error: 'An account with that email already exists.'
            });
        }
        next(error);
    }
};

const logout = (req, res, next) => {
    req.session.destroy((error) => {
        if (error) return next(error);
        res.clearCookie('connect.sid');
        res.redirect('/');
    });
};

const buildDashboard = async (req, res, next) => {
    try {
        const volunteerProjects = await getVolunteerProjectsByAccountId(
            req.session.account.account_id
        );
        res.render('dashboard', {
            title: 'Dashboard',
            account: req.session.account,
            volunteerProjects
        });
    } catch (error) {
        next(error);
    }
};

const buildUsers = async (req, res, next) => {
    try {
        const users = await getAllAccounts();
        res.render('users', { title: 'Registered Users', users });
    } catch (error) {
        next(error);
    }
};

export {
    buildLogin,
    login,
    buildRegistration,
    register,
    logout,
    buildDashboard,
    buildUsers
};
