--!strict
-- The game's rules as plain functions: no Roblox services, so they can be tested anywhere.

local Config = require("./Config")

export type Profile = {
	Remaining: number,
	Coins: number,
	Bag: number,
	Tool: number,
	BagLevel: number,
	Rebirths: number,
}

local Rules = {}

function Rules.newProfile(): Profile
	return { Remaining = Config.TotalCrumbs, Coins = 0, Bag = 0, Tool = 1, BagLevel = 1, Rebirths = 0 }
end

local function whole(value: any, low: number, high: number, default: number): number
	if type(value) ~= "number" or value ~= value then
		return default
	end
	return math.clamp(math.floor(value), low, high)
end

-- Turns whatever was in the save into a safe profile. The bag is not saved.
function Rules.fromSave(raw: any): Profile
	if type(raw) ~= "table" then
		return Rules.newProfile()
	end
	return {
		Remaining = whole(raw.Remaining, 0, Config.TotalCrumbs, Config.TotalCrumbs),
		Coins = whole(raw.Coins, 0, 1e15, 0),
		Bag = 0,
		Tool = whole(raw.Tool, 1, #Config.Tools, 1),
		BagLevel = whole(raw.BagLevel, 1, #Config.Bags, 1),
		Rebirths = whole(raw.Rebirths, 0, 1e6, 0),
	}
end

function Rules.toSave(profile: Profile)
	return {
		Version = 1,
		Remaining = profile.Remaining,
		Coins = profile.Coins,
		Tool = profile.Tool,
		BagLevel = profile.BagLevel,
		Rebirths = profile.Rebirths,
	}
end

function Rules.multiplier(profile: Profile): number
	return 1 + profile.Rebirths * Config.RebirthBonus
end

function Rules.capacity(profile: Profile): number
	return math.floor(Config.Bags[profile.BagLevel].Capacity * Rules.multiplier(profile))
end

function Rules.isUnlocked(profile: Profile, area: number): boolean
	local info = Config.Areas[area]
	return info ~= nil and Config.TotalCrumbs - profile.Remaining >= info.Cleaned
end

-- Returns how many crumbs went in the bag (0 if full or locked).
function Rules.collect(profile: Profile, area: number): number
	if not Rules.isUnlocked(profile, area) then
		return 0
	end
	local worth = math.floor(Config.Areas[area].Value * Config.Tools[profile.Tool].Power * Rules.multiplier(profile))
	local gained = math.min(worth, Rules.capacity(profile) - profile.Bag)
	if gained <= 0 then
		return 0
	end
	profile.Bag += gained
	return gained
end

-- Selling is what makes the big counter drop, so lost crumbs never count.
function Rules.sell(profile: Profile): number
	local sold = profile.Bag
	profile.Bag = 0
	profile.Coins += sold
	profile.Remaining = math.max(0, profile.Remaining - sold)
	return sold
end

function Rules.loseBag(profile: Profile): number
	local lost = profile.Bag
	profile.Bag = 0
	return lost
end

function Rules.buy(profile: Profile, kind: any): (boolean, string)
	local list, key
	if kind == "Tool" then
		list, key = Config.Tools :: { any }, "Tool"
	elseif kind == "Bag" then
		list, key = Config.Bags :: { any }, "BagLevel"
	else
		return false, "Unknown upgrade"
	end
	local levels = profile :: any
	local nextItem = list[levels[key] + 1]
	if not nextItem then
		return false, "You already have the best one!"
	end
	if profile.Coins < nextItem.Cost then
		return false, "Not enough coins yet!"
	end
	profile.Coins -= nextItem.Cost
	levels[key] += 1
	return true, nextItem.Name
end

function Rules.rebirth(profile: Profile): boolean
	if profile.Remaining > 0 then
		return false
	end
	local rebirths = profile.Rebirths + 1
	local fresh = Rules.newProfile()
	for key, value in pairs(fresh :: any) do
		(profile :: any)[key] = value
	end
	profile.Rebirths = rebirths
	return true
end

return Rules
