--!strict
-- Every number you might want to tweak lives in this file.

local Config = {}

Config.TotalCrumbs = 1_000_000

-- Cleaned = how many crumbs must be sold before the area opens.
-- Value = how many crumbs each crumb on the floor is worth.
Config.Areas = {
	{ Name = "Picnic Blanket", Cleaned = 0, Value = 1 },
	{ Name = "Choc Chip Canyon", Cleaned = 500, Value = 2 },
	{ Name = "Sprinkle Beach", Cleaned = 12_000, Value = 4 },
	{ Name = "Jam Lagoon", Cleaned = 90_000, Value = 7 },
	{ Name = "Golden Cookie Vault", Cleaned = 330_000, Value = 12 },
}

-- Power multiplies crumb value. Reach is in studs.
Config.Tools = {
	{ Name = "Tiny Teaspoon", Cost = 0, Power = 1, Reach = 9, Color = "C8D3E0" },
	{ Name = "Soup Spoon", Cost = 30, Power = 2, Reach = 10.5, Color = "FFB02E" },
	{ Name = "Dustpan", Cost = 250, Power = 3, Reach = 12, Color = "FF5C8A" },
	{ Name = "Cookie Broom", Cost = 1_200, Power = 5, Reach = 13.5, Color = "8AD14B" },
	{ Name = "Crumb Rake", Cost = 6_000, Power = 8, Reach = 15, Color = "33C3FF" },
	{ Name = "Mini Vacuum", Cost = 22_000, Power = 12, Reach = 17, Color = "9B6BFF" },
	{ Name = "Turbo Vacuum", Cost = 65_000, Power = 18, Reach = 19.5, Color = "FF4D4D" },
	{ Name = "Crumbinator 3000", Cost = 160_000, Power = 26, Reach = 23, Color = "FFD93B" },
}

Config.Bags = {
	{ Name = "Pocket", Cost = 0, Capacity = 25 },
	{ Name = "Lunch Box", Cost = 25, Capacity = 75 },
	{ Name = "Backpack", Cost = 200, Capacity = 250 },
	{ Name = "Cookie Tin", Cost = 1_000, Capacity = 800 },
	{ Name = "Shopping Trolley", Cost = 5_000, Capacity = 2_500 },
	{ Name = "Wheelbarrow", Cost = 18_000, Capacity = 7_000 },
	{ Name = "Crumb Truck", Cost = 50_000, Capacity = 16_000 },
	{ Name = "Bottomless Bag", Cost = 120_000, Capacity = 40_000 },
}

-- Each rebirth adds this much to crumb power AND bag size (0.5 = +50%).
Config.RebirthBonus = 0.5

Config.Crumbs = {
	PerArea = 240,
	RespawnSeconds = 2,
	CollectInterval = 0.15,
}

Config.Giant = {
	FirstSleep = 75, -- a calm start for new servers
	SleepMin = 60,
	SleepMax = 100,
	WarningSeconds = 4,
	AwakeSeconds = 5,
	GraceSeconds = 0.8, -- time allowed to skid to a stop
	MoveLimit = 1.5, -- studs you can drift before he spots you
}

Config.AutosaveSeconds = 90

-- Map layout, shared by the map builder and the game.
-- Scale makes the whole kitchen bigger. Rebuild the map after changing it.
Config.Scale = 2
Config.AreaSize = 130 * Config.Scale
Config.AreaSpacing = 134 * Config.Scale

Config.WalkSpeed = 32
Config.JumpPower = 55
Config.Gravity = 160

Config.Obby = {
	Sections = {
		"Cookie Steps",
		"Wafer Walk",
		"Jelly Bounce",
		"Sliding Biscuits",
		"Rolling Pin Run",
		"Vanishing Marshmallows",
		"Chocolate Conveyors",
		"Crumbling Crackers",
		"Candy Cane Climb",
		"Giant's Breakfast",
	},
	StagesPerSection = 5,
	Stages = 50,
	CoinsPerStage = 10, -- times the stage number, once per rebirth
	FinishCoins = 2_500, -- every time you reach the top
	TrophyBonus = 0.25, -- first finish: +25% crumbs forever
	FallLimit = 22, -- studs below your checkpoint before you're popped back
	MinStageSeconds = 1,
}

return Config
