"""Festive lights: the page loads the script, the script is served, and its own tests pass."""
import os
import shutil
import subprocess
import sys

import pytest

ROOT = os.path.dirname(os.path.dirname(__file__))
sys.path.insert(0, ROOT)

from app import app  # noqa: E402


@pytest.fixture
def client(monkeypatch):
    monkeypatch.chdir(ROOT)
    return app.test_client()


def test_page_loads_festive_script(client):
    body = client.get("/").get_data(as_text=True)
    assert '<script src="/static/festive.js" defer></script>' in body


def test_festive_script_served(client):
    r = client.get("/static/festive.js")
    assert r.status_code == 200
    assert "javascript" in r.content_type
    assert "isFestive" in r.get_data(as_text=True)


@pytest.mark.skipif(shutil.which("node") is None, reason="node not installed")
@pytest.mark.parametrize("tz", ["UTC", "Europe/Bucharest", "America/Los_Angeles"])
def test_festive_js_tests(tz):
    r = subprocess.run(["node", "--test", os.path.join(ROOT, "tests", "festive.test.js")],
                       capture_output=True, text=True, env={**os.environ, "TZ": tz})
    assert r.returncode == 0, r.stdout + r.stderr
