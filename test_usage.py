import asyncio
import sys
from types import SimpleNamespace as NS
from unittest.mock import AsyncMock, patch

sys.path.insert(0, "custom_components/theme_manager")
from usage import check_and_delete, image_usage


class Missing(Exception):
    pass


class Storage:
    async def async_load(self, force):
        raise Missing


async def run():
    image = "1234abcd"
    url = f"/api/image/serve/{image}/original"
    store = NS(data={})
    modules = {
        "frontend.storage": NS(async_user_store=AsyncMock(return_value=store)),
        "lovelace.const": NS(LOVELACE_DATA="lovelace", ConfigNotFound=Missing),
        "lovelace.dashboard": NS(LovelaceStorage=Storage),
        "person": NS(const=NS(DATA_PERSON="person")),
    }
    loader = AsyncMock(return_value={"views":[{"background":{"image":url}}]})
    dashboards = {None: Storage(), "kitchen":NS(async_load=loader)}
    delete = AsyncMock()
    people = []
    hass = NS(config=NS(recovery_mode=False),
              auth=NS(async_get_users=AsyncMock(return_value=[NS(id="user",name="Max")])),
              states=NS(async_all=lambda domain: []),
              data={"lovelace":NS(dashboards=dashboards),
                    "person":NS(storage_collection=NS(async_items=lambda: people),
                                yaml_collection=NS(async_items=lambda: [])),
                    "image_upload":NS(async_delete_item=delete)})
    with patch.dict(sys.modules, {"homeassistant.components."+k:v for k,v in modules.items()}):
        assert await check_and_delete(hass,image) == [{"kind":"dashboard","name":"kitchen"}]
        loader.reset_mock()
        store.data["avatar"] = "second123"
        assert await image_usage(hass,[image,"second123","third"]) == {
            image:[{"kind":"dashboard","name":"kitchen"}],"second123":[{"kind":"userProfile","name":"Max"}],"third":[]}
        loader.assert_awaited_once()
        loader.return_value = {}
        store.data["avatar"] = "media-source://image_upload/"+image
        assert await check_and_delete(hass,image) == [{"kind":"userProfile","name":"Max"}]
        store.data.clear()
        people.append({"picture":url.replace("original","256x256")})
        assert await check_and_delete(hass,image) == [{"kind":"personProfile","name":None}]
        people.clear()
        loader.side_effect = Missing
        try:
            await check_and_delete(hass,image)
        except Missing:
            pass
        else:
            raise AssertionError("Unreadable YAML dashboard")
        delete.assert_not_awaited()
        loader.side_effect = None
        assert await check_and_delete(hass,image) == []
        delete.assert_awaited_once_with(image)
    print("OK usage checks")


asyncio.run(run())
