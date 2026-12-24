-- All the numbers worth tweaking live here.
local Config = {}

Config.HallLength = 300
Config.HallWidth = 80
Config.ZoneLength = 60

-- Giant timings, in seconds.
Config.SleepMin = 6
Config.SleepMax = 14
Config.StirTime = 2
Config.AwakeTime = 3.5
Config.FreezeGrace = 0.4 -- time to stop after his eyes open
Config.FreezeDistance = 1.5 -- studs you may slide before being caught

Config.BaseWalkSpeed = 16
Config.TreasureRespawn = 12
Config.FriendBonus = 0.1 -- extra coins per friend in the server
Config.MaxFriendBonus = 0.5

-- Zone 1 is by the door, zone 5 is at the giant's feet.
Config.Zones = {
	{ Name = "Crumb Corner", Color = Color3.fromRGB(126, 200, 120) },
	{ Name = "Sock Swamp", Color = Color3.fromRGB(96, 180, 220) },
	{ Name = "Toy Tumble", Color = Color3.fromRGB(250, 170, 80) },
	{ Name = "Shiny Stash", Color = Color3.fromRGB(180, 120, 230) },
	{ Name = "Giant's Toes", Color = Color3.fromRGB(240, 90, 100) },
}

Config.Treasures = {
	{ Id = "crumb", Name = "Cookie Crumb", Zone = 1, Value = 5, Color = Color3.fromRGB(190, 130, 70) },
	{ Id = "button", Name = "Lost Button", Zone = 1, Value = 7, Color = Color3.fromRGB(80, 140, 240) },
	{ Id = "pea", Name = "Giant Pea", Zone = 1, Value = 9, Color = Color3.fromRGB(90, 210, 80) },
	{ Id = "sock", Name = "Stinky Sock", Zone = 2, Value = 20, Color = Color3.fromRGB(170, 190, 90) },
	{ Id = "soap", Name = "Unused Soap", Zone = 2, Value = 25, Color = Color3.fromRGB(255, 170, 210) },
	{ Id = "spoon", Name = "Soup Spoon", Zone = 2, Value = 30, Color = Color3.fromRGB(200, 205, 215) },
	{ Id = "duck", Name = "Mega Duck", Zone = 3, Value = 70, Color = Color3.fromRGB(255, 220, 50) },
	{ Id = "yoyo", Name = "Wobbly Yo-Yo", Zone = 3, Value = 85, Color = Color3.fromRGB(240, 70, 70) },
	{ Id = "robot", Name = "Grumpy Robot", Zone = 3, Value = 100, Color = Color3.fromRGB(110, 220, 220) },
	{ Id = "ring", Name = "Royal Ring", Zone = 4, Value = 240, Color = Color3.fromRGB(255, 190, 40) },
	{ Id = "gem", Name = "Giggle Gem", Zone = 4, Value = 290, Color = Color3.fromRGB(190, 80, 255) },
	{ Id = "crown", Name = "Tiny Crown", Zone = 4, Value = 340, Color = Color3.fromRGB(255, 215, 80) },
	{ Id = "tooth", Name = "Golden Tooth", Zone = 5, Value = 800, Color = Color3.fromRGB(255, 225, 120) },
	{ Id = "dream", Name = "Bottled Dream", Zone = 5, Value = 1000, Color = Color3.fromRGB(120, 200, 255) },
	{ Id = "toenail", Name = "Legendary Toenail", Zone = 5, Value = 1500, Color = Color3.fromRGB(255, 120, 200) },
}

Config.Upgrades = {
	Speed = { Label = "Sneakers", BaseCost = 40, Growth = 1.8, Max = 10 },
	Bag = { Label = "Bigger Bag", BaseCost = 100, Growth = 2.6, Max = 6 },
}
Config.UpgradeOrder = { "Speed", "Bag" }

Config.RebirthBaseCost = 10000
Config.RebirthGrowth = 2.5

return Config
