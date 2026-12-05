"""Start the API. Used by npm run dev and by the e2e test.

SS_RESET_DB=1 resets the database to the sample data before starting (e2e only).
SS_HOST sets the address to listen on (127.0.0.1 by default; 0.0.0.0 on the demo server).
"""

import os
import sys

import uvicorn


def main() -> None:
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    reload = "--reload" in sys.argv
    if os.environ.get("SS_RESET_DB") == "1":
        from backend.app.db import dispose_engine, reset_db

        reset_db()
        dispose_engine()
    uvicorn.run(
        "backend.app.main:app",
        host=os.environ.get("SS_HOST", "127.0.0.1"),
        port=port,
        reload=reload,
        reload_dirs=["backend"] if reload else None,
        log_level="warning",
    )


if __name__ == "__main__":
    main()
