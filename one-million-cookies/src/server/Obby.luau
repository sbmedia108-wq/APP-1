--!strict
-- Keeps track of who is climbing the obby and puts them back on their checkpoint when they fall.
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Config = require(ReplicatedStorage.Shared.Config)

local Obby = {}

local settings = Config.Obby
local pads: { [number]: BasePart } = {}

function Obby.start(folder: Instance)
	for _, pad in (folder :: any).Checkpoints:GetChildren() do
		pads[pad:GetAttribute("Stage")] = pad
	end
end

-- Standing on top of the checkpoint, facing the next jump (the course turns right every section).
function Obby.standingOn(stage: number): CFrame
	local turn = if stage > 0 and stage % settings.StagesPerSection == 0 then -math.pi / 2 else 0
	return pads[stage].CFrame * CFrame.new(0, 5, 0) * CFrame.Angles(0, turn, 0)
end

function Obby.hasFallen(position: Vector3, stage: number): boolean
	local gap = position - pads[stage].CFrame.Position
	return gap.Y < -settings.FallLimit or (gap * Vector3.new(1, 0, 1)).Magnitude > 200
end

function Obby.isOn(position: Vector3, stage: number): boolean
	local pad = pads[stage]
	if not pad then
		return false
	end
	local gap = pad.CFrame:PointToObjectSpace(position)
	local half = pad.Size.X / 2 + 1
	return math.abs(gap.X) < half and math.abs(gap.Z) < half and gap.Y > 0 and gap.Y < 8
end

return Obby
