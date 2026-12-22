import asyncio
import logging
from pathlib import Path
from homeassistant.components.http import StaticPathConfig
import voluptuous as vol
import yaml
from homeassistant.components import panel_custom, websocket_api
from homeassistant.helpers import config_validation as cv
from .editor import ThemeError, edit_theme
from .usage import check_and_delete, image_usage

DOMAIN = "theme_manager"
CONFIG_SCHEMA = vol.Schema({
    DOMAIN: vol.All(lambda value: {} if value is None else value, vol.Schema({vol.Optional("file"): cv.string}))
}, extra=vol.ALLOW_EXTRA)


async def async_setup(hass, config):
    filename = config[DOMAIN].get("file")
    module = "/theme-manager-assets/theme-manager.js"
    await hass.http.async_register_static_paths([
        StaticPathConfig(module, str(Path(__file__).with_name("theme-manager.js")), False)
    ])
    await panel_custom.async_register_panel(
        hass, frontend_url_path="theme-manager", webcomponent_name="theme-manager-panel",
        sidebar_title="Theme Manager", sidebar_icon="mdi:palette",
        module_url=f"{module}?v=090", require_admin=True,
    )
    lock = asyncio.Lock()

    @websocket_api.websocket_command({
        vol.Required("type"): "theme_manager/edit",
        vol.Optional("theme"): str,
        vol.Optional("revision"): str,
        vol.Optional("changes"): {str: str},
    })
    @websocket_api.async_response
    async def handle(hass, connection, msg):
        if not connection.user.is_admin:
            connection.send_error(msg["id"], "unauthorized", "Administrator access required.")
            return
        async with lock:
            changes = msg.get("changes")
            try:
                result = await hass.async_add_executor_job(
                    edit_theme, hass.config.path("themes"), filename, msg.get("theme"),
                    msg.get("revision"), changes
                )
            except ThemeError as exc:
                connection.send_error(msg["id"], exc.code, exc.name or exc.code)
                return
            except (ValueError, yaml.YAMLError):
                connection.send_error(msg["id"], "yaml_error", "Invalid theme YAML.")
                return
            except OSError:
                logging.getLogger(__name__).exception("Theme file access failed")
                connection.send_error(msg["id"], "file_error", "Cannot access theme file.")
                return
            if changes:
                try:
                    await hass.services.async_call("frontend", "reload_themes", {}, blocking=True)
                except Exception:
                    logging.getLogger(__name__).exception("Theme reload failed")
                    result["warning"] = "manualReload"
            connection.send_result(msg["id"], result)

    @websocket_api.websocket_command({
        vol.Required("type"): "theme_manager/delete_image",
        vol.Required("image_id"): vol.All(str, vol.Match(r"^[A-Za-z0-9_-]{1,128}\Z")),
    })
    @websocket_api.async_response
    async def delete_image(hass, connection, msg):
        if not connection.user.is_admin:
            connection.send_error(msg["id"], "unauthorized", "Administrator access required.")
            return
        async with lock:
            try:
                hits = await check_and_delete(hass, msg["image_id"])
            except Exception:
                logging.getLogger(__name__).exception("Image usage check or deletion failed")
                connection.send_error(msg["id"], "image_error",
                                      "Usage check or deletion failed.")
                return
            connection.send_result(msg["id"], {"used_by": hits})

    @websocket_api.websocket_command({vol.Required("type"): "theme_manager/image_usage"})
    @websocket_api.async_response
    async def usage(hass, connection, msg):
        if not connection.user.is_admin:
            connection.send_error(msg["id"], "unauthorized", "Administrator access required.")
            return
        try:
            result = await image_usage(hass)
        except Exception:
            logging.getLogger(__name__).exception("Image usage check failed")
            connection.send_error(msg["id"], "usage_error", "Unable to check image usage.")
            return
        connection.send_result(msg["id"], result)

    websocket_api.async_register_command(hass, usage)
    websocket_api.async_register_command(hass, delete_image)
    websocket_api.async_register_command(hass, handle)
    return True
