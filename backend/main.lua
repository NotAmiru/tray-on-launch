local logger     = require("logger")
local millennium = require("millennium")

local function on_load()
    logger:info("Tray on Launch loaded")
    millennium.ready() -- Millennium waits 10 s for this, then treats the plugin as crashed
end

local function on_unload() logger:info("Tray on Launch unloaded") end
local function on_frontend_loaded() end

return { on_load = on_load, on_unload = on_unload, on_frontend_loaded = on_frontend_loaded }
