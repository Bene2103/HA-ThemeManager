"""Edit scalar values in standalone Home Assistant theme files."""
import hashlib
import json
import os
from pathlib import Path
import tempfile
import yaml


class ThemeError(ValueError):
    """Provide a stable translation key and optional display name to the UI."""

    def __init__(self, code, name=""):
        super().__init__(code, name)
        self.code = code
        self.name = name


def fields(raw):
    root = yaml.compose(raw, Loader=yaml.SafeLoader)
    if not isinstance(root, yaml.MappingNode) or len(root.value) != 1:
        raise ThemeError("single_theme")
    (name, body), = root.value
    values = {}
    spans = {}
    if any(isinstance(t, (yaml.tokens.AnchorToken, yaml.tokens.AliasToken, yaml.tokens.TagToken))
           for t in yaml.scan(raw)):
        raise ThemeError("unsupported_yaml")

    def collect(mapping, prefix):
        if not isinstance(mapping, yaml.MappingNode):
            raise ThemeError("invalid_structure")
        for key, node in mapping.value:
            if not isinstance(key, yaml.ScalarNode) or "/" in key.value:
                raise ThemeError("invalid_key")
            if prefix == "global" and key.value == "modes":
                if not isinstance(node, yaml.MappingNode):
                    raise ThemeError("invalid_modes")
                for mode, group in node.value:
                    if mode.value not in ("light", "dark"):
                        raise ThemeError("unknown_mode")
                    collect(group, mode.value)
            elif isinstance(node, yaml.ScalarNode) and node.start_mark.line == node.end_mark.line:
                field = prefix + "/" + key.value
                if field in values and values[field] != node.value:
                    raise ThemeError("conflict", field)
                values[field] = node.value
                spans.setdefault(field, []).append((node.start_mark.index, node.end_mark.index))

    collect(body, "global")
    return name.value, values, spans


def edit(directory, filename, revision=None, changes=None, expected=None):
    base = Path(directory).resolve()
    path = (base / filename).resolve()
    if not path.is_relative_to(base) or path.suffix != ".yaml":
        raise ThemeError("invalid_path")
    data = path.read_bytes()
    raw = data.decode("utf-8")
    name, values, spans = fields(raw)
    if expected and expected != name:
        raise ThemeError("wrong_theme")
    if changes:
        if revision != hashlib.sha256(data).hexdigest():
            raise ThemeError("stale")
        replacements = []
        for field, value in changes.items():
            if field not in spans or not value.strip() or len(value) > 8192:
                raise ThemeError("invalid_field")
            for start, end in spans[field]:
                replacements.append((start, end, json.dumps(value, ensure_ascii=False)))
        for start, end, value in sorted(replacements, reverse=True):
            raw = raw[:start] + value + raw[end:]
        if fields(raw)[:2] != (name, values | changes):
            raise ThemeError("validation")
        with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as tmp:
            tmp.write(raw.encode("utf-8"))
        try:
            if path.read_bytes() != data:
                raise ThemeError("stale")
            backup = path.with_suffix(".yaml.bak")
            with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as bak:
                bak.write(data)
            os.replace(bak.name, backup)
            os.replace(tmp.name, path)
        finally:
            Path(tmp.name).unlink(missing_ok=True)
        data = raw.encode("utf-8")
        values.update(changes)
    return dict(name=name, values=values, revision=hashlib.sha256(data).hexdigest())


def edit_theme(directory, filename, theme, revision=None, changes=None):
    if not theme:
        if filename:
            return edit(directory, filename, revision, changes)
        raise ThemeError("no_theme")
    base = Path(directory).resolve()
    matches = []
    for path in base.rglob("*.yaml"):
        if not path.resolve().is_relative_to(base) or path.is_symlink():
            continue
        try:
            root = yaml.compose(path.read_bytes(), Loader=yaml.SafeLoader)
        except (yaml.YAMLError, UnicodeError):
            continue
        if isinstance(root, yaml.MappingNode) and any(k.value == theme for k, _ in root.value):
            matches.append(path.relative_to(base))
    if len(matches) != 1:
        raise ThemeError("duplicate_theme" if matches else "missing_theme", theme)
    return edit(directory, matches[0], revision, changes, expected=theme)
