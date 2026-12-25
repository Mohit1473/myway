"""Start the site: python -m server"""
import os

import uvicorn

if __name__ == "__main__":
    live = bool(os.environ.get("RENDER"))
    everywhere = "0.0.0.0"  # nosec B104
    # only this PC can open the site here, but Render has to reach it from outside
    uvicorn.run("server.main:app", host=everywhere if live else "127.0.0.1",
                port=int(os.environ.get("PORT", "8000")), access_log=not live)
