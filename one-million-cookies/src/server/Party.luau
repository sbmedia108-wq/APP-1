--!strict
-- The party jar: everyone's sales fill it together. When it's full, the whole server scoops double.
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Config = require(ReplicatedStorage.Shared.Config)

local Party = {}

local settings = Config.Party
local filled = 0 -- measured in full bags, so beginners help as much as experts
local endsAt = 0
local fillPart: BasePart
local floorY, fullHeight = 0, 0

local function show(playerCount: number)
	local goal = Party.goal(playerCount)
	local share = if Party.isOn() then 1 else math.clamp(filled / goal, 0, 1)
	local height = math.max(0.4, fullHeight * share)
	fillPart.Size = Vector3.new(height, fillPart.Size.Y, fillPart.Size.Z)
	local at = fillPart.CFrame
	fillPart.CFrame = at - at.Position + Vector3.new(at.Position.X, floorY + height / 2, at.Position.Z)
	workspace:SetAttribute("PartyShare", share)
	workspace:SetAttribute("PartyOn", Party.isOn())
end

function Party.goal(playerCount: number): number
	return settings.BagsAlone + settings.BagsPerExtraPlayer * math.max(0, playerCount - 1)
end

function Party.isOn(): boolean
	return os.clock() < endsAt
end

function Party.start(folder: any)
	fillPart = folder.Fill
	fullHeight = fillPart.Size.X
	floorY = fillPart.CFrame.Position.Y - fullHeight / 2
	show(1)
end

-- Returns true if this sale started a party.
function Party.add(bags: number, playerCount: number): boolean
	if Party.isOn() then
		return false
	end
	filled += bags
	local started = filled >= Party.goal(playerCount) - 1e-6
	if started then
		filled = 0
		endsAt = os.clock() + settings.Seconds
	end
	show(playerCount)
	return started
end

function Party.finish(playerCount: number)
	show(playerCount)
end

return Party
