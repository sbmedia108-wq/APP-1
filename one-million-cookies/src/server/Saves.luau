--!strict
-- Loads and saves progress.
-- * If a load fails we never save over it, so a Roblox outage can't wipe a child's game.
-- * Each save is locked to one server at a time, so two servers can't overwrite each other.
local DataStoreService = game:GetService("DataStoreService")
local HttpService = game:GetService("HttpService")
local RunService = game:GetService("RunService")
local Rules = require(game:GetService("ReplicatedStorage").Shared.Rules)

local Saves = {}

local SERVER = HttpService:GenerateGUID(false)
local LOCK_SECONDS = 240 -- a crashed server's lock runs out after this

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

local function lockedElsewhere(raw: any): boolean
	local lock = type(raw) == "table" and raw.Lock
	return type(lock) == "table" and lock.Server ~= SERVER and os.time() - lock.Time < LOCK_SECONDS
end

-- Second result is false when progress could not be loaded.
function Saves.load(player: Player): (Rules.Profile, boolean)
	if not store then
		return Rules.newProfile(), false
	end
	for attempt = 1, 8 do
		local busy = false
		local ok, raw = try(function()
			return store:UpdateAsync("p_" .. player.UserId, function(old)
				busy = lockedElsewhere(old)
				if busy then
					return nil -- leave it alone
				end
				local data = if type(old) == "table" then old else Rules.toSave(Rules.newProfile()) :: any
				data.Lock = { Server = SERVER, Time = os.time() }
				return data
			end)
		end)
		if not ok then
			warn("[Cookies] Could not load progress: " .. tostring(raw))
			return Rules.newProfile(), false
		end
		if not busy then
			canSave[player] = true
			return Rules.fromSave(raw), true
		end
		if not player.Parent then
			break
		end
		task.wait(4) -- the last server is still saving
	end
	return Rules.newProfile(), false
end

function Saves.save(player: Player, profile: Rules.Profile, leaving: boolean?)
	if not canSave[player] then
		return
	end
	local data: any = Rules.toSave(profile)
	if not leaving then
		data.Lock = { Server = SERVER, Time = os.time() }
	end
	local ok, err = try(function()
		return store:UpdateAsync("p_" .. player.UserId, function(old)
			if lockedElsewhere(old) then
				return nil -- another server has this player now
			end
			return data
		end)
	end)
	if not ok then
		warn("[Cookies] Could not save progress: " .. tostring(err))
	end
end

-- False for practice goes, which must not reach the leaderboards.
function Saves.isReal(player: Player): boolean
	return canSave[player] == true
end

function Saves.forget(player: Player)
	canSave[player] = nil
end

return Saves
