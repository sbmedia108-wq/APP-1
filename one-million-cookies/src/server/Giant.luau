--!strict
-- The giant snores, stirs, then opens his eyes. Anyone who moves while he's looking drops their bag.
-- The current mood is shared with everyone through workspace attributes.
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Config = require(ReplicatedStorage.Shared.Config)

local Giant = {}

local settings = Config.Giant

local function setMood(mood: string)
	workspace:SetAttribute("GiantMood", mood)
end

local function openEyes(model: Instance, open: boolean)
	for _, part in model:GetChildren() do
		if part:IsA("BasePart") then
			if part.Name == "EyeWhite" or part.Name == "Iris" or part.Name == "Pupil" or part.Name == "Glint" then
				part.Transparency = if open then 0 else 1
			elseif part.Name == "Lid" or part.Name == "Lash" then
				part.Transparency = if open then 1 else 0
			end
		end
	end
end

-- getRoots: everyone who can be caught right now. onCaught: called at most once per player per wake-up.
function Giant.wakeOnce(model: Instance, getRoots: () -> { [Player]: BasePart }, onCaught: (Player) -> ())
	setMood("Stirring")
	task.wait(settings.WarningSeconds)
	setMood("Awake")
	openEyes(model, true)
	task.wait(settings.GraceSeconds)

	local start: { [Player]: { root: BasePart, position: Vector3 } } = {}
	for player, root in getRoots() do
		start[player] = { root = root, position = root.Position }
	end
	local finish = os.clock() + settings.AwakeSeconds
	while os.clock() < finish do
		local roots = getRoots()
		for player, from in start do
			local root = roots[player]
			if root ~= from.root then
				start[player] = nil -- left or respawned: no unfair catches
			else
				local moved = (root.Position - from.position) * Vector3.new(1, 0, 1)
				if moved.Magnitude > settings.MoveLimit then
					start[player] = nil
					onCaught(player)
				end
			end
		end
		task.wait(0.1)
	end
	openEyes(model, false)
	setMood("Asleep")
end

function Giant.start(model: Instance, getRoots: () -> { [Player]: BasePart }, onCaught: (Player) -> ())
	setMood("Asleep")
	task.spawn(function()
		local rng = Random.new()
		task.wait(settings.FirstSleep)
		while true do
			Giant.wakeOnce(model, getRoots, onCaught)
			task.wait(rng:NextNumber(settings.SleepMin, settings.SleepMax))
		end
	end)
end

return Giant
