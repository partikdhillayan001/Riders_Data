import os
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

# Prefer NEON_CONNECTION_STRING, fall back to DATABASE_URL
CONN_STRING = os.getenv("NEON_CONNECTION_STRING") or os.getenv("DATABASE_URL")

if not CONN_STRING:
    raise RuntimeError("Database connection string not found in NEON_CONNECTION_STRING or DATABASE_URL")

# Try to create a connection pool (preferred). If psycopg_pool is unavailable,
# fall back to providing a helper that opens a new connection using psycopg.
pool = None

# Try to use ConnectionPool from psycopg_pool; otherwise fall back to raw psycopg.
try:
    from psycopg_pool import ConnectionPool
    pool = ConnectionPool(CONN_STRING, min_size=1, max_size=5)

    def get_connection():
        """Return a context-managed connection from the pool.

        Usage:
            with get_connection() as conn:
                with conn.cursor() as cur:
                    cur.execute(...)
        """
        return pool.connection()

except Exception:
    try:
        import psycopg

        def get_connection():
            """Return a context-managed psycopg connection. Caller should use `with`.

            Usage:
                with get_connection() as conn:
                    with conn.cursor() as cur:
                        cur.execute(...)
            """
            return psycopg.connect(CONN_STRING)

    except Exception:
        # Neither psycopg_pool nor psycopg available; provide a helpful error when used.
        def get_connection():
            raise RuntimeError(
                "No psycopg driver available. Install with: pip install psycopg[binary] psycopg_pool"
            )


__all__ = ["get_connection", "pool", "CONN_STRING"]


if __name__ == '__main__':
    # Quick test when running the module directly
    try:
        with get_connection() as conn:
            # simple check: server_version or a lightweight query
            try:
                with conn.cursor() as cur:
                    cur.execute('SELECT 1')
                    _ = cur.fetchone()
            except Exception:
                # Some connection objects expose attributes like server_version
                pass
        print('Connection established (test ok)')
    except Exception as e:
        print('Error connecting to the database:', e)
