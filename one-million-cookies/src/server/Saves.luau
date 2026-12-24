--!strict
-- Loads and saves progress. If a load fails we never save over it, so a Roblox outage can't wipe a child's game.
local DataStoreService = game:GetService("DataStoreService")
local RunService = game:GetService("RunService")
local Rules = require(game:GetService("ReplicatedStorage").Shared.Rules)

local Saves = {}

local store: any = nil
local opened, problem = pcall(function()
	store = DataStoreService:GetDataStore("OneMillionCookies_v1")
end)
if not opened then
	warn("[Cookies] Progress will not save here (publish the game to turn saving on): " .. tostring(problem))
end

local canSave: { [Player]: boolean } = {}

local function try(action: () -> any): (boolean, any)
	local ok, result = false, nil
	for attempt = 1, 3 do
		ok, result = pcall(action)
		if ok then
			return true, result
		end
		if RunService:IsStudio() then
			break -- unpublished places always fail, so don't make Studio wait
		end
		task.wait(attempt)
	end
	return ok, result
end

-- Second result is false when progress could not be loaded.
function Saves.load(player: Player): (Rules.Profile, boolean)
	if not store then
		return Rules.newProfile(), false
	end
	local ok, raw = try(function()
		return store:GetAsync("p_" .. player.UserId)
	end)
	if not ok then
		warn("[Cookies] Could not load progress: " .. tostring(raw))
		return Rules.newProfile(), false
	end
	canSave[player] = true
	return Rules.fromSave(raw), true
end

function Saves.save(player: Player, profile: Rules.Profile)
	if not canSave[player] then
		return
	end
	local data = Rules.toSave(profile)
	local ok, err = try(function()
		return store:UpdateAsync("p_" .. player.UserId, function()
			return data
		end)
	end)
	if not ok then
		warn("[Cookies] Could not save progress: " .. tostring(err))
	end
end

function Saves.forget(player: Player)
	canSave[player] = nil
end

return Saves
