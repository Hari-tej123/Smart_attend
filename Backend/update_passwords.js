// Converts plain-text passwords in web_registered to bcrypt hashes.
//
//   node update_passwords.js           preview only, changes nothing
//   node update_passwords.js --apply   convert the passwords
//
// Back up the database before using --apply. All updates are saved together:
// if anything fails, none of them are kept.
const mysql = require("mysql2/promise");
const bcrypt = require("bcrypt");
const config = require("./config");

const SALT_ROUNDS = 10;
const HASH_LENGTH = 60;
const BCRYPT_HASH = /^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/;
const LOOKS_LIKE_HASH = /^\$2[aby]?\$/;

async function checkTable(db) {
    const [[column]] = await db.query(
        `SELECT c.CHARACTER_MAXIMUM_LENGTH AS maxLength, t.ENGINE AS engine
         FROM information_schema.COLUMNS c
         JOIN information_schema.TABLES t
           ON t.TABLE_SCHEMA = c.TABLE_SCHEMA AND t.TABLE_NAME = c.TABLE_NAME
         WHERE c.TABLE_SCHEMA = DATABASE()
           AND c.TABLE_NAME = 'web_registered'
           AND c.COLUMN_NAME = 'password'`
    );

    if (!column) {
        throw new Error("Column web_registered.password was not found.");
    }
    if (!(Number(column.maxLength) >= HASH_LENGTH)) {
        throw new Error(
            `The password column holds ${column.maxLength} characters, but a bcrypt hash needs ${HASH_LENGTH}. ` +
            "After a backup, run: ALTER TABLE web_registered MODIFY password VARCHAR(255);"
        );
    }
    if (column.engine !== "InnoDB") {
        throw new Error(`web_registered uses ${column.engine}, which cannot undo a failed update. InnoDB is required.`);
    }
}

function sortUsers(users) {
    const groups = { plain: [], hashed: [], empty: [], damaged: [] };
    for (const user of users) {
        if (!user.password) groups.empty.push(user);
        else if (BCRYPT_HASH.test(user.password)) groups.hashed.push(user);
        else if (LOOKS_LIKE_HASH.test(user.password)) groups.damaged.push(user);
        else groups.plain.push(user);
    }
    return groups;
}

async function convert(db, users) {
    // Hash first, so the transaction stays short.
    const updates = [];
    for (const user of users) {
        updates.push({ ...user, hash: await bcrypt.hash(user.password, SALT_ROUNDS) });
    }

    await db.beginTransaction();
    try {
        for (const { username, password, hash } of updates) {
            // Matching the old password avoids overwriting one that has just changed.
            const [result] = await db.query(
                `UPDATE web_registered SET password = ?
                 WHERE username = ? AND CAST(password AS BINARY) = CAST(? AS BINARY)`,
                [hash, username, password]
            );
            if (result.affectedRows !== 1) {
                throw new Error(`Username ${username} changed while the script was running.`);
            }

            const [[saved]] = await db.query(
                "SELECT password FROM web_registered WHERE username = ?",
                [username]
            );
            if (!saved || saved.password !== hash) {
                throw new Error(`The hash for username ${username} was not saved correctly.`);
            }
        }
    } catch (err) {
        await db.rollback();
        throw new Error(`${err.message} No passwords were changed.`);
    }
    await db.commit();
}

async function main() {
    const args = process.argv.slice(2);
    if (args.some(arg => arg !== "--apply")) {
        throw new Error("Unknown option. Use --apply to convert, or no option to preview.");
    }
    const apply = args.includes("--apply");

    const db = await mysql.createConnection({ ...config.db });
    try {
        await checkTable(db);

        const [users] = await db.query("SELECT username, password FROM web_registered");
        const { plain, hashed, empty, damaged } = sortUsers(users);
        const names = list => list.map(user => user.username).join(", ");

        console.log(`Already hashed: ${hashed.length}`);
        console.log(`Plain text: ${plain.length}`);
        if (empty.length) {
            console.warn(`Skipped, no password: ${names(empty)}`);
        }
        if (damaged.length) {
            console.warn(`Skipped, incomplete hash (these users need a new password): ${names(damaged)}`);
            process.exitCode = 1;
        }

        if (!apply) {
            console.log("Preview only. Nothing was changed. Back up the database, then add --apply to convert.");
        } else if (plain.length === 0) {
            console.log("Nothing to convert.");
        } else {
            await convert(db, plain);
            console.log(`Converted ${plain.length} passwords.`);
        }
    } finally {
        await db.end().catch(() => db.destroy());
    }
}

main().catch(err => {
    console.error("Failed:", err.message);
    process.exitCode = 1;
});
