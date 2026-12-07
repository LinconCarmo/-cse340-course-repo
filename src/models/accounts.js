import db from './db.js';

const getAccountByEmail = async (email) => {
    const query = `
        SELECT account_id, account_firstname, account_lastname,
               account_email, account_password, account_type
        FROM public.account
        WHERE account_email = $1;
    `;

    const result = await db.query(query, [email]);
    return result.rows[0];
};

const createAccount = async (account) => {
    const query = `
        INSERT INTO public.account
            (account_firstname, account_lastname, account_email,
             account_password, account_type)
        VALUES ($1, $2, $3, $4, 'Client')
        RETURNING account_id, account_firstname, account_lastname,
                  account_email, account_type;
    `;

    const result = await db.query(query, [
        account.account_firstname,
        account.account_lastname,
        account.account_email,
        account.account_password
    ]);

    return result.rows[0];
};

const getAllAccounts = async () => {
    const query = `
        SELECT account_id, account_firstname, account_lastname,
               account_email, account_type
        FROM public.account
        ORDER BY account_lastname, account_firstname;
    `;

    const result = await db.query(query);
    return result.rows;
};

export { getAccountByEmail, createAccount, getAllAccounts };
