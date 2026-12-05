"""FastAPI app: the JSON API under /api."""

from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from . import services
from .config import EVENT_DATE, STATUSES, TRACKS
from .db import init_db
from .schemas import Registration, RegistrationRequest, Session, SessionInput


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_db()
    yield


app = FastAPI(title="Watch & Build Party HCMC", lifespan=lifespan)


@app.exception_handler(RequestValidationError)
async def _validation(_req: Request, exc: RequestValidationError):
    fields: dict[str, str] = {}
    for err in exc.errors():
        loc = [str(p) for p in err["loc"] if p != "body"]
        key = loc[-1] if loc else "form"
        msg = str(err.get("msg", "Không hợp lệ")).removeprefix("Value error, ")
        fields.setdefault(key, msg)
    return JSONResponse(status_code=422, content={"detail": "Thông tin chưa hợp lệ", "errors": fields})


@app.exception_handler(services.NotFound)
async def _not_found(_req: Request, exc: services.NotFound):
    return JSONResponse(status_code=404, content={"detail": str(exc)})


@app.exception_handler(services.Conflict)
async def _conflict(_req: Request, exc: services.Conflict):
    return JSONResponse(status_code=409, content={"detail": str(exc)})


@app.get("/api/meta")
def meta():
    return {"event_date": EVENT_DATE, "tracks": list(TRACKS), "statuses": list(STATUSES)}


@app.get("/api/sessions", response_model=list[Session])
def list_sessions(q: str = "", track: str = ""):
    return services.list_sessions(q=q, track=track)


@app.get("/api/sessions/{session_id}", response_model=Session)
def get_session(session_id: int):
    return services.get_session(session_id)


@app.post("/api/registrations", response_model=Registration, status_code=201)
def register(body: RegistrationRequest):
    return services.register(body)


@app.get("/api/registrations/{code}", response_model=Registration)
def get_registration(code: str):
    return services.get_registration(code)


@app.get("/api/admin/sessions", response_model=list[Session])
def admin_sessions():
    return services.list_sessions()


@app.post("/api/admin/sessions", response_model=Session, status_code=201)
def admin_create_session(body: SessionInput):
    return services.create_session(body)


@app.put("/api/admin/sessions/{session_id}", response_model=Session)
def admin_update_session(session_id: int, body: SessionInput):
    return services.update_session(session_id, body)


@app.get("/api/admin/registrations", response_model=list[Registration])
def admin_registrations():
    return services.list_registrations()
