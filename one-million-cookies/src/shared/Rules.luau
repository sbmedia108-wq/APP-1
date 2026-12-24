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
	ObbyStage: number, -- last checkpoint reached this climb
	ObbyPaid: number, -- highest checkpoint paid out since the last rebirth
	ObbyWins: number,
	ObbyTime: number, -- seconds spent on the current climb
	ObbyBest: number, -- fastest full climb, 0 if none
	Total: number, -- crumbs cleared, ever
	-- not saved: worked out fresh each visit
	Perks: { [string]: boolean },
	Friends: number,
	Party: boolean,
}

local Rules = {}

function Rules.newProfile(): Profile
	return { Remaining = Config.TotalCrumbs, Coins = 0, Bag = 0, Tool = 1, BagLevel = 1, Rebirths = 0,
		ObbyStage = 0, ObbyPaid = 0, ObbyWins = 0, ObbyTime = 0, ObbyBest = 0, Total = 0,
		Perks = {}, Friends = 0, Party = false }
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
		ObbyStage = whole(raw.ObbyStage, 0, Config.Obby.Stages - 1, 0),
		ObbyPaid = whole(raw.ObbyPaid, 0, Config.Obby.Stages, 0),
		ObbyWins = whole(raw.ObbyWins, 0, 1e6, 0),
		ObbyTime = whole(raw.ObbyTime, 0, 1e8, 0),
		ObbyBest = whole(raw.ObbyBest, 0, 1e8, 0),
		Total = whole(raw.Total, 0, 1e15, 0),
		Perks = {},
		Friends = 0,
		Party = false,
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
		ObbyStage = profile.ObbyStage,
		ObbyPaid = profile.ObbyPaid,
		ObbyWins = profile.ObbyWins,
		ObbyTime = math.floor(profile.ObbyTime),
		ObbyBest = profile.ObbyBest,
		Total = profile.Total,
	}
end

function Rules.multiplier(profile: Profile): number
	return 1 + profile.Rebirths * Config.RebirthBonus + (if profile.ObbyWins > 0 then Config.Obby.TrophyBonus else 0)
end

function Rules.capacity(profile: Profile): number
	return math.floor(Config.Bags[profile.BagLevel].Capacity * Rules.multiplier(profile) * (if profile.Perks.BigBag then 1.5 else 1))
end

function Rules.reach(profile: Profile): number
	return Config.Tools[profile.Tool].Reach * (if profile.Perks.Magnet then 1.4 else 1)
end

-- Extra from friends and parties. Free for everyone.
function Rules.together(profile: Profile): number
	return (1 + math.min(profile.Friends, Config.FriendMax) * Config.FriendBonus) * (if profile.Party then 2 else 1)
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
	local worth = math.floor(Config.Areas[area].Value * Config.Tools[profile.Tool].Power
		* Rules.multiplier(profile) * Rules.together(profile))
	local gained = math.min(worth, Rules.capacity(profile) - profile.Bag)
	if gained <= 0 then
		return 0
	end
	profile.Bag += gained
	return gained
end

-- Selling is what makes the big counter drop, so lost crumbs never count.
-- Returns crumbs sold and coins earned.
function Rules.sell(profile: Profile): (number, number)
	local sold = profile.Bag
	profile.Bag = 0
	local coins = sold * (if profile.Perks.DoubleCoins then 2 else 1)
	profile.Coins += coins
	profile.Total += sold
	profile.Remaining = math.max(0, profile.Remaining - sold)
	return sold, coins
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
	profile.Rebirths += 1
	local fresh = Rules.newProfile() :: any
	for _, key in { "Remaining", "Coins", "Bag", "Tool", "BagLevel", "ObbyPaid" } do
		(profile :: any)[key] = fresh[key]
	end
	return true
end

-- Checkpoints only count in order. Returns coins earned, and whether that was the very top.
function Rules.reachStage(profile: Profile, stage: number): (number, boolean)
	if stage ~= profile.ObbyStage + 1 or stage > Config.Obby.Stages then
		return 0, false
	end
	local coins = 0
	if stage > profile.ObbyPaid then
		coins = math.floor(stage * Config.Obby.CoinsPerStage * Rules.multiplier(profile))
		profile.ObbyPaid = stage
	end
	profile.ObbyStage = stage
	local finished = stage == Config.Obby.Stages
	if finished then
		coins += math.floor(Config.Obby.FinishCoins * Rules.multiplier(profile))
		profile.ObbyWins += 1
		local seconds = math.max(1, math.floor(profile.ObbyTime))
		profile.ObbyBest = if profile.ObbyBest == 0 then seconds else math.min(profile.ObbyBest, seconds)
		profile.ObbyTime = 0
		profile.ObbyStage = 0
	end
	profile.Coins += coins
	return coins, finished
end

return Rules
