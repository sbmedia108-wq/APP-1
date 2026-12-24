-- Loads and saves players. If a load fails we never save, so progress can't be wiped.
local DataStoreService = game:GetService("DataStoreService")
local Rules = require(game:GetService("ReplicatedStorage"):WaitForChild("Shared"):WaitForChild("Rules"))

local Profiles = {}
local active = {}
local canSave = {}

local opened, store = pcall(function()
	return DataStoreService:GetDataStore("GiantProfilesV1")
end)
if not opened then
	warn("Saving is off until the game is published with API access enabled.")
end

function Profiles.load(player)
	local profile = Rules.newProfile()
	if opened then
		for attempt = 1, 3 do
			local ok, saved = pcall(store.GetAsync, store, "p_" .. player.UserId)
			if ok then
				for key, value in saved or {} do
					if profile[key] ~= nil then
						profile[key] = value
					end
				end
				canSave[player] = true
				break
			end
			if attempt < 3 then
				task.wait(attempt)
			end
		end
	end
	if player.Parent then
		active[player] = profile
		return profile
	end
	canSave[player] = nil
	return nil
end

function Profiles.get(player)
	return active[player]
end

function Profiles.save(player)
	local profile = active[player]
	if not profile or not canSave[player] then
		return
	end
	local ok, message = pcall(store.SetAsync, store, "p_" .. player.UserId, profile)
	if not ok then
		warn("Could not save " .. player.UserId .. ": " .. tostring(message))
	end
end

function Profiles.release(player)
	Profiles.save(player)
	active[player] = nil
	canSave[player] = nil
end

return Profiles
