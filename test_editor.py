from pathlib import Path
import tempfile
import sys
sys.path.insert(0, "custom_components/theme_manager")
from editor import edit

with tempfile.TemporaryDirectory() as folder:
    raw = Path("tests/example.yaml").read_bytes()
    target = Path(folder, "Example.yaml")
    target.write_bytes(raw)
    first = edit(folder, target.name)
    changes = {"global/mdc-radio-unchecked-color": "#123456",
               "dark/ha-card-background": "rgba(12, 23, 45, 0.4)",
               "light/background-image": 'url("test #1")'}
    edit(folder, target.name, first["revision"], changes)
    updated = edit(folder, target.name)
    assert updated["values"] == first["values"] | changes
    assert target.with_suffix(".yaml.bak").read_bytes() == raw
    assert target.read_bytes().count(b"#123456") == 2
    assert target.read_bytes().split(b"#card-mod-theme:")[1] == raw.split(b"#card-mod-theme:")[1]
    for name, revision, patch in [(target.name, first["revision"], changes),
                                  ("../Example.yaml", None, None),
                                  (target.name, updated["revision"], {"global/unknown":"x"})]:
        try:
            edit(folder, name, revision, patch)
        except ValueError:
            continue
        raise AssertionError(name)
    print("OK", len(updated["values"]))

from editor import edit_theme
with tempfile.TemporaryDirectory() as folder:
    nested = Path(folder, "nested")
    nested.mkdir()
    target = nested / "other.yaml"
    target.write_bytes(Path("tests/example.yaml").read_bytes())
    original = edit_theme(folder, None, "Example")
    result = edit_theme(folder, None, "Example", original["revision"],
                        {"dark/background-image": 'center / cover no-repeat fixed url("/local/a.jpg")'})
    assert result["values"]["light/background-image"] == original["values"]["light/background-image"]
    assert "/local/a.jpg" in result["values"]["dark/background-image"]
    Path(folder, "duplicate.yaml").write_bytes(target.read_bytes())
    for name in ["Example", "Missing"]:
        try:
            edit_theme(folder, "nested/other.yaml", name)
        except ValueError:
            continue
        raise AssertionError(name)
    print("OK discovery")
