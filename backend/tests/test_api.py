from backend.tests.conftest import attendee


def test_sample_sessions_in_time_order(client):
    sessions = client.get("/api/sessions").json()
    assert len(sessions) == 6
    assert [s["start_time"] for s in sessions] == sorted(s["start_time"] for s in sessions)
    workshop = sessions[-1]
    assert workshop["room"] == "Phòng B"
    assert workshop["seats_left"] == 3


def test_search_ignores_case_and_filter_by_track(client):
    titles = [s["title"] for s in client.get("/api/sessions", params={"q": "BUILD"}).json()]
    assert titles == ["Công bố đề Build Time", "Build Time: 90 phút với Kiro"]
    keynotes = client.get("/api/sessions", params={"track": "Keynote"}).json()
    assert {s["track"] for s in keynotes} == {"Keynote"} and len(keynotes) == 2


def test_register_gives_code_and_takes_a_seat(client):
    res = client.post("/api/registrations", json=attendee())
    assert res.status_code == 201
    body = res.json()
    assert body["code"] == "WB-000001"
    assert body["status"] == "Registered"
    assert client.get("/api/sessions/6").json()["seats_left"] == 2
    assert client.get("/api/admin/registrations").json()[0]["code"] == "WB-000001"


def test_empty_fields_save_nothing(client):
    res = client.post("/api/registrations", json={"session_id": 6, "name": " ", "phone": "", "email": ""})
    assert res.status_code == 422
    assert set(res.json()["errors"]) == {"name", "phone", "email"}
    assert client.get("/api/admin/registrations").json() == []


def test_full_session_rejects_registration(client):
    for phone in ("0900000001", "0900000002", "0900000003"):
        assert client.post("/api/registrations", json=attendee(phone)).status_code == 201
    res = client.post("/api/registrations", json=attendee("0900000004"))
    assert res.status_code == 409
    assert "hết chỗ" in res.json()["detail"]
    assert client.get("/api/sessions/6").json()["seats_left"] == 0


def test_same_phone_twice_for_same_session_is_rejected(client):
    assert client.post("/api/registrations", json=attendee()).status_code == 201
    res = client.post("/api/registrations", json=attendee())
    assert res.status_code == 409
    assert client.post("/api/registrations", json=attendee(session_id=3)).status_code == 201


def test_capacity_edit_cannot_go_below_seats_taken(client):
    client.post("/api/registrations", json=attendee("0900000001"))
    client.post("/api/registrations", json=attendee("0900000002"))
    session = client.get("/api/sessions/6").json()
    edit = {k: session[k] for k in ("title", "track", "start_time", "end_time", "room", "host", "description")}
    assert client.put("/api/admin/sessions/6", json={**edit, "capacity": 1}).status_code == 409
    res = client.put("/api/admin/sessions/6", json={**edit, "capacity": 5})
    assert res.status_code == 200
    assert res.json()["seats_left"] == 3


def test_admin_adds_a_session(client):
    new = {
        "title": "Chia sẻ sau Build Time",
        "track": "Networking",
        "start_time": "15:00",
        "end_time": "15:30",
        "room": "Phòng B",
        "host": "Ban tổ chức",
        "capacity": 20,
        "description": "",
    }
    assert client.post("/api/admin/sessions", json=new).status_code == 201
    assert len(client.get("/api/sessions").json()) == 7
