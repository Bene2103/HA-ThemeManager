"""Find image references in registered dashboards and profiles."""
import re
from collections.abc import Mapping
from urllib.parse import unquote


async def image_usage(hass, ids=None):
    if ids is None:
        ids = [image["id"] for image in hass.data["image_upload"].async_items()]
    hits = {key: [] for key in ids if key}
    if not hits:
        return hits
    pattern = re.compile("|".join(map(re.escape, sorted(hits, key=len, reverse=True))))

    def scan(value, label):
        if isinstance(value, str):
            for key in pattern.findall(unquote(value)):
                if label not in hits[key]:
                    hits[key].append(label)
        elif isinstance(value, Mapping):
            for name, child in value.items():
                scan(name, label)
                scan(child, label)
        elif isinstance(value, (list, tuple, set, frozenset)):
            for child in value:
                scan(child, label)

    # Load HA internals only here. Unsupported versions must fail closed.
    from homeassistant.components.frontend.storage import async_user_store
    from homeassistant.components.lovelace.const import LOVELACE_DATA, ConfigNotFound
    from homeassistant.components.lovelace.dashboard import LovelaceStorage
    from homeassistant.components.person import const as person_const

    if hass.config.recovery_mode:
        raise RuntimeError("Recovery mode")
    dashboards = hass.data[LOVELACE_DATA].dashboards

    for path, dashboard in list(dashboards.items()):
        try:
            config = await dashboard.async_load(True)
        except ConfigNotFound:
            # Empty storage dashboards are generated automatically.
            if isinstance(dashboard, LovelaceStorage):
                continue
            raise
        if not isinstance(config, Mapping):
            raise ValueError("Invalid dashboard")
        scan(config, {"kind": "dashboard", "name": path})

    for user in await hass.auth.async_get_users():
        store = await async_user_store(hass, user.id)
        scan(store.data, {"kind": "userProfile", "name": user.name})

    persons = hass.data[getattr(person_const, "DATA_PERSON", "person")]
    for collection in (persons.storage_collection, persons.yaml_collection):
        for person in collection.async_items():
            scan(person, {"kind": "personProfile", "name": person.get("name")})
    for state in hass.states.async_all("person"):
        scan(state.attributes, {"kind": "personProfile",
                                "name": state.attributes.get("friendly_name") or state.entity_id})
    return hits


async def check_and_delete(hass, image_id):
    hits = (await image_usage(hass, [image_id]))[image_id]
    if not hits:
        await hass.data["image_upload"].async_delete_item(image_id)
    return hits
