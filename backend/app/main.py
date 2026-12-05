"""FastAPI app: the ShareShot JSON API under /api. A vote is a 1-ShareCoin purchase of a photo."""

from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI, File, Form, Request, Response, UploadFile
from fastapi.exceptions import RequestValidationError
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles

from . import rules, services
from .auth import current_user, require_admin, require_user
from .config import CATEGORIES, ROOT_DIR, TOKEN_COOKIE
from .db import init_db
from .schemas import CheckoutRequest, Credentials, PhotoUpdate

COOKIE_AGE = 30 * 24 * 3600


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_db()
    yield


app = FastAPI(title="ShareShot", lifespan=lifespan)


@app.exception_handler(RequestValidationError)
async def _validation(_req: Request, exc: RequestValidationError):
    fields: dict[str, str] = {}
    for err in exc.errors():
        loc = [str(p) for p in err["loc"] if p != "body"]
        key = loc[-1] if loc else "form"
        msg = str(err.get("msg", "Not valid")).removeprefix("Value error, ")
        fields.setdefault(key, msg)
    return JSONResponse(status_code=422, content={"detail": "Some details are not valid", "errors": fields})


@app.exception_handler(services.Invalid)
async def _invalid(_req: Request, exc: services.Invalid):
    return JSONResponse(status_code=422, content={"detail": "Some details are not valid", "errors": exc.fields})


@app.exception_handler(services.BadLogin)
async def _bad_login(_req: Request, exc: services.BadLogin):
    return JSONResponse(status_code=401, content={"detail": str(exc)})


@app.exception_handler(services.Forbidden)
async def _forbidden(_req: Request, exc: services.Forbidden):
    return JSONResponse(status_code=403, content={"detail": str(exc)})


@app.exception_handler(services.NotFound)
async def _not_found(_req: Request, exc: services.NotFound):
    return JSONResponse(status_code=404, content={"detail": str(exc)})


@app.exception_handler(services.Conflict)
async def _conflict(_req: Request, exc: services.Conflict):
    return JSONResponse(status_code=409, content={"detail": str(exc)})


def _sign_in(response: Response, token: str) -> None:
    response.set_cookie(TOKEN_COOKIE, token, max_age=COOKIE_AGE, httponly=True, samesite="lax")


# ---------- meta and accounts ----------


@app.get("/api/meta")
def meta():
    return {
        "categories": [{"id": k, "label": v} for k, v in CATEGORIES.items()],
        "price": rules.PHOTO_PRICE,
        "start_balance": rules.START_BALANCE,
    }


@app.post("/api/auth/register", status_code=201)
def register(body: Credentials, response: Response):
    _sign_in(response, services.register(body.email, body.password))
    return {"ok": True}


@app.post("/api/auth/login")
def login(body: Credentials, response: Response):
    _sign_in(response, services.login(body.email, body.password))
    return {"ok": True}


@app.post("/api/auth/logout")
def logout(request: Request, response: Response):
    services.logout(request.cookies.get(TOKEN_COOKIE))
    response.delete_cookie(TOKEN_COOKIE)
    return {"ok": True}


@app.get("/api/auth/me")
def me(user: dict | None = Depends(current_user)):
    return services.me(user)


# ---------- store ----------


@app.get("/api/photos")
def list_photos(q: str = "", category: str = "", user: dict | None = Depends(current_user)):
    return services.list_photos(user, q=q, category=category)


@app.get("/api/leaderboard")
def leaderboard(user: dict | None = Depends(current_user)):
    return services.leaderboard(user)


@app.get("/api/photos/{photo_id}")
def get_photo(photo_id: int, user: dict | None = Depends(current_user)):
    return services.get_photo(user, photo_id)


@app.get("/api/photos/{photo_id}/image")
def photo_image(photo_id: int):
    return FileResponse(services.image_path(photo_id))


@app.get("/api/photos/{photo_id}/download")
def photo_download(photo_id: int, user: dict = Depends(require_user)):
    path = services.download_path(user, photo_id)
    return FileResponse(path, filename=f"shareshot-{photo_id}{path.suffix}")


@app.post("/api/checkout", status_code=201)
def checkout(body: CheckoutRequest, user: dict = Depends(require_user)):
    return services.checkout(user, body.photo_ids)


@app.get("/api/orders/{code}")
def get_order(code: str, user: dict = Depends(require_user)):
    return services.get_order(user, code)


@app.get("/api/me/purchases")
def my_purchases(user: dict = Depends(require_user)):
    return services.my_purchases(user)


@app.get("/api/me/photos")
def my_photos(user: dict = Depends(require_user)):
    return services.my_photos(user)


@app.post("/api/me/photos", status_code=201)
async def upload_photo(
    title: str = Form(""),
    category: str = Form(""),
    description: str = Form(""),
    file: UploadFile | None = File(None),
    user: dict = Depends(require_user),
):
    data = await file.read(rules.MAX_UPLOAD_BYTES + 1) if file else b""
    return services.create_photo(user, title, category, description, data)


# ---------- admin ----------


@app.get("/api/admin/photos")
def admin_photos(_admin: dict = Depends(require_admin)):
    return services.admin_photos()


@app.post("/api/admin/photos", status_code=201)
async def admin_create_photo(
    title: str = Form(""),
    category: str = Form(""),
    description: str = Form(""),
    file: UploadFile | None = File(None),
    admin: dict = Depends(require_admin),
):
    data = await file.read(rules.MAX_UPLOAD_BYTES + 1) if file else b""
    return services.admin_create_photo(admin, title, category, description, data)


@app.put("/api/admin/photos/{photo_id}")
def admin_update_photo(photo_id: int, body: PhotoUpdate, _admin: dict = Depends(require_admin)):
    return services.update_photo(photo_id, body.title, body.category, body.description, body.hidden)


@app.get("/api/admin/orders")
def admin_orders(_admin: dict = Depends(require_admin)):
    return services.admin_orders()


@app.get("/api/admin/users")
def admin_users(_admin: dict = Depends(require_admin)):
    return services.admin_users()


# ---------- built frontend (demo server only) ----------
# When frontend/dist exists (after `npm run build`), the API also serves the site, so one process is enough.
# In development Vite serves the frontend and this block does nothing.

DIST_DIR = ROOT_DIR / "frontend" / "dist"

if DIST_DIR.is_dir():
    app.mount("/assets", StaticFiles(directory=DIST_DIR / "assets"), name="assets")

    @app.get("/{path:path}", include_in_schema=False)
    def frontend(path: str):
        if path.startswith("api/"):
            return JSONResponse(status_code=404, content={"detail": "Not found."})
        file = (DIST_DIR / path).resolve()
        if path and file.is_file() and DIST_DIR.resolve() in file.parents:
            return FileResponse(file)
        return FileResponse(DIST_DIR / "index.html")
