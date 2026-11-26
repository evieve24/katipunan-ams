#!/usr/bin/env python3
"""Allow a one-time password reset for an account.

Use this on the server when a user has forgotten their password and cannot
sign in to approve the reset from User Administration. The permission is valid
for 24 hours and is cleared after the password is reset once.

Usage:
    python backend\\allow_reset.py admin
    python backend\\allow_reset.py gsostaff
"""

from __future__ import annotations

import sys

from db import connect
from utils import iso_now

__all__ = ["main"]


def main() -> int:
    username = (sys.argv[1] if len(sys.argv) > 1 else "admin").strip()
    if not username:
        print("Usage: python backend\\allow_reset.py <username>")
        return 1

    con = connect()
    try:
        row = con.execute(
            "SELECT id, username, role, active FROM users WHERE username = %s",
            (username,),
        ).fetchone()
        if not row:
            print(f"No account found for {username!r}.")
            return 1
        if not row["active"]:
            print(f"{username} is inactive. Enable the account first.")
            return 1
        con.execute(
            "UPDATE users SET password_reset_allowed = 1,"
            " password_reset_allowed_at = %s WHERE id = %s",
            (iso_now(), row["id"]),
        )
        con.commit()
        print(
            f"One-time password reset allowed for {username} "
            f"({row['role']})."
        )
        print(
            "Valid for 24 hours. Use Forgot password on the login screen, "
            "then reset once."
        )
        return 0
    finally:
        con.close()


if __name__ == "__main__":
    raise SystemExit(main())
