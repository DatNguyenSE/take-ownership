"""FastAPI app: JSON API under /api and the seed photos under /images."""

from contextlib import asynccontextmanager

from fastapi import FastAPI, Query, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

from . import services
from .config import CATEGORIES_WITH_BATTERY, IMAGES_DIR, ORDER_STATUSES, seed_data
from .db import init_db
from .rules import FREE_SHIPPING_FROM, SHIPPING_FEE
from .schemas import (
    Order,
    OrderRequest,
    Product,
    ProductInput,
    Quote,
    QuoteRequest,
    StatusUpdate,
)


@asynccontextmanager
async def lifespan(_app: FastAPI):
    init_db()
    yield


app = FastAPI(title="Take Ownership", lifespan=lifespan)
app.mount("/images", StaticFiles(directory=IMAGES_DIR), name="images")


# ---------- errors ----------

@app.exception_handler(RequestValidationError)
async def _validation(_req: Request, exc: RequestValidationError):
    fields: dict[str, str] = {}
    for err in exc.errors():
        loc = [str(p) for p in err["loc"] if p not in ("body", "customer")]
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


# ---------- store ----------

@app.get("/api/meta")
def meta():
    data = seed_data()
    return {
        "categories": data["categories"],
        "grades": data["grades"],
        "statuses": list(ORDER_STATUSES),
        "categories_with_battery": sorted(CATEGORIES_WITH_BATTERY),
        "free_shipping_from": FREE_SHIPPING_FROM,
        "shipping_fee": SHIPPING_FEE,
    }


@app.get("/api/products", response_model=list[Product])
def products(
    q: str = "",
    category: str = "",
    grade: str = "",
    sort: str = Query("", pattern="^(|price_asc|price_desc|battery_asc|battery_desc)$"),
):
    return services.list_products(q=q, category=category, grade=grade, sort=sort)


@app.get("/api/products/{product_id}", response_model=Product)
def product(product_id: str):
    return services.get_product(product_id)


@app.post("/api/quote", response_model=Quote)
def quote(body: QuoteRequest):
    return services.quote(body.items)


@app.post("/api/orders", response_model=Order, status_code=201)
def place_order(body: OrderRequest):
    return services.place_order(body.customer, body.items)


@app.get("/api/orders/lookup", response_model=list[Order])
def lookup(phone: str = Query(min_length=1)):
    return services.list_orders(phone=phone.replace(" ", ""))


@app.get("/api/orders/{code}", response_model=Order)
def order(code: str):
    return services.get_order(code)


# ---------- admin ----------

@app.get("/api/admin/products", response_model=list[Product])
def admin_products():
    return services.list_products()


@app.post("/api/admin/products", response_model=Product, status_code=201)
def admin_create(body: ProductInput):
    return services.create_product(body)


@app.put("/api/admin/products/{product_id}", response_model=Product)
def admin_update(product_id: str, body: ProductInput):
    return services.update_product(product_id, body)


@app.delete("/api/admin/products/{product_id}", status_code=204)
def admin_delete(product_id: str):
    services.delete_product(product_id)


@app.get("/api/admin/images")
def admin_images():
    return services.list_images()


@app.get("/api/admin/orders", response_model=list[Order])
def admin_orders():
    return services.list_orders()


@app.patch("/api/admin/orders/{code}", response_model=Order)
def admin_order_status(code: str, body: StatusUpdate):
    return services.set_order_status(code, body.status)


@app.get("/api/admin/overview")
def admin_overview():
    return services.overview()
