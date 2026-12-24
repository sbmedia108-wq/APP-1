-- Run from roblox-game with: lune run tests/run
-- Checks the rules, compiles every script, and builds the real map against
-- Roblox's class database so a misspelt property fails here.
local fs = require("@lune/fs")
local luau = require("@lune/luau")
local roblox = require("@lune/roblox")

local Config, Rules, World
local env = setmetatable({
	Instance = roblox.Instance, Vector3 = roblox.Vector3, Vector2 = roblox.Vector2,
	CFrame = roblox.CFrame, Color3 = roblox.Color3, UDim2 = roblox.UDim2, UDim = roblox.UDim,
	Enum = roblox.Enum,
}, { __index = getfenv and getfenv() or _G })
local function load(path)
	return luau.load(luau.compile(fs.readFile(path)), { debugName = path, environment = env :: any })()
end
Config, Rules, World = load("src/shared/Config.luau"), load("src/shared/Rules.luau"), load("src/server/World.luau")

for _, dir in { "src/shared", "src/server", "src/client" } do
	for _, file in fs.readDir(dir) do
		luau.compile(fs.readFile(dir .. "/" .. file))
	end
end

-- Rules
local p = Rules.newProfile()
assert(not Rules.buyUpgrade(Config, p, "Speed"), "cannot buy when broke")
assert(not Rules.buyUpgrade(Config, p, "Coins"), "cannot buy a non-upgrade")
assert(not Rules.buyUpgrade(Config, p, {}), "bad input from a cheater is ignored")
p.Coins = 45
assert(Rules.buyUpgrade(Config, p, "Speed") and p.Coins == 5 and p.Speed == 1)
p.Speed = Config.Upgrades.Speed.Max
p.Coins = 1e9
assert(not Rules.buyUpgrade(Config, p, "Speed"), "max level stops")
assert(Rules.rebirth(Config, p) and p.Coins == 0 and p.Speed == 0 and p.Rebirths == 1)
assert(not Rules.rebirth(Config, p))
assert(Rules.payout(Config, p, 100, 0) == 150)
assert(Rules.payout(Config, Rules.newProfile(), 10, 1) == 11)
assert(Rules.payout(Config, Rules.newProfile(), 100, 30) == 150, "friend bonus is capped")

-- Map
local parent = roblox.Instance.new("Folder")
local world = World.build(Config, parent)
World.setEyes(world.Giant, true)
local rng = { NextNumber = function(_, a, b) return a + math.random() * (b - a) end }
local ids = {}
for _, info in Config.Treasures do
	assert(not ids[info.Id], "duplicate treasure id " .. info.Id)
	ids[info.Id] = true
	for _ = 1, 50 do
		local item = World.treasure(Config, world.Treasures, info, rng)
		local z = item.Position.Z
		assert(z > (info.Zone - 1) * Config.ZoneLength and z < info.Zone * Config.ZoneLength, "treasure in wrong zone")
		assert(math.abs(item.Position.X) < Config.HallWidth / 2)
	end
end
print("All checks passed")
