--!strict
-- Runs the obby's moving parts on each player's own device, so jumps feel instant with no lag.
-- Everyone sees the same positions because they all follow the server's clock.
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")

local Audio = require("./Audio")
local remotes = ReplicatedStorage:WaitForChild("Remotes")

local ObbyMotion = {}

type Mover = { part: any, home: CFrame, motion: string, distance: number, period: number, phase: number }

local movers: { Mover } = {}
local hazards: { any } = {}
local crumbling: { [any]: boolean } = {}
local lastBounce, lastOops = 0, 0

local rayParams = RaycastParams.new()

local function setSolid(part: any, solid: boolean, transparency: number)
	part.CanCollide = solid
	part.Transparency = transparency
end

-- Moves everything to where it should be; returns how far each sliding part just moved.
local function animate(now: number): { [any]: CFrame }
	local shifts = {}
	for _, mover in movers do
		local turn = (now / mover.period + mover.phase) % 1
		if mover.motion == "Slide" then
			local before = mover.part.CFrame
			local after = mover.home * CFrame.new(math.sin(turn * math.pi * 2) * mover.distance, 0, 0)
			mover.part.CFrame = after
			shifts[mover.part] = after * before:Inverse()
		elseif mover.motion ~= "Blink" and mover.motion ~= "Spin" then
			local wave = math.sin(turn * math.pi * 2) * mover.distance
			local before = mover.part.CFrame
			local after = mover.home
			if mover.motion == "Lift" then
				after = mover.home + Vector3.new(0, wave, 0)
			elseif mover.motion == "Swing" then
				after = mover.home * CFrame.Angles(0, math.rad(wave), 0)
			elseif mover.motion == "Turn" then
				after = mover.home * CFrame.Angles(turn * math.pi * 2, 0, 0) -- plates stand on end, so they turn about X
			end
			mover.part.CFrame = after
			shifts[mover.part] = after * before:Inverse()
		elseif mover.motion == "Spin" then
			mover.part.CFrame = mover.home * CFrame.Angles(0, turn * math.pi * 2, 0)
		elseif turn < 0.5 then
			setSolid(mover.part, true, 0)
		elseif turn < 0.68 then
			setSolid(mover.part, true, 0.5) -- about to vanish
		else
			setSolid(mover.part, false, 0.92)
		end
	end
	return shifts
end

local function crumble(part: any, seconds: number)
	if crumbling[part] then
		return
	end
	crumbling[part] = true
	part.Transparency = 0.35
	task.delay(seconds, function()
		setSolid(part, false, 1)
		task.wait(2.5)
		setSolid(part, true, 0)
		crumbling[part] = nil
	end)
end

local function touchesHazard(position: Vector3): boolean
	for _, part in hazards do
		if (part.CFrame.Position - position).Magnitude < 20 then
			for _, height in { -2.4, 0, 1.6 } do -- feet, tummy, head
				local spot = part.CFrame:PointToObjectSpace(position + Vector3.new(0, height, 0))
				local half = part.Size / 2
				if math.abs(spot.X) < half.X + 0.6 and math.abs(spot.Y) < half.Y + 0.4 and math.abs(spot.Z) < half.Z + 0.6 then
					return true
				end
			end
		end
	end
	return false
end

local function react(root: any, humanoid: any, shifts: { [any]: CFrame })
	local below = workspace:Raycast(root.Position, Vector3.new(0, -4.6, 0), rayParams)
	local floor: any = below and below.Instance
	if floor then
		if shifts[floor] then
			root.CFrame = shifts[floor] * root.CFrame -- ride along with the biscuit
		end
		local bounce = floor:GetAttribute("Bounce")
		if bounce and os.clock() - lastBounce > 0.3 and root.AssemblyLinearVelocity.Y < 5 then
			lastBounce = os.clock()
			local speed = root.AssemblyLinearVelocity
			humanoid:ChangeState(Enum.HumanoidStateType.Freefall)
			root.AssemblyLinearVelocity = Vector3.new(speed.X, bounce, speed.Z)
			Audio.play("bounce", 0.95 + math.random() * 0.1)
		end
		local seconds = floor:GetAttribute("Crumble")
		if seconds then
			crumble(floor, seconds)
		end
	end
	if os.clock() - lastOops > 0.8 and touchesHazard(root.Position) then
		lastOops = os.clock()
		Audio.play("oops")
		remotes.ObbyOops:FireServer()
	end
end

function ObbyMotion.start(folder: any, getCharacter: () -> (any, any), isClimbing: () -> boolean)
	local course = folder:WaitForChild("Course")
	rayParams.FilterType = Enum.RaycastFilterType.Include
	rayParams.FilterDescendantsInstances = { course }
	for _, part in course:GetChildren() do
		local motion = part:GetAttribute("Motion")
		if motion then
			table.insert(movers, {
				part = part,
				home = part.CFrame,
				motion = motion,
				distance = part:GetAttribute("Distance") or 0,
				period = part:GetAttribute("Period"),
				phase = part:GetAttribute("Phase") or 0,
			})
		end
		if part:GetAttribute("Hazard") then
			table.insert(hazards, part)
		end
		local push = part:GetAttribute("Push")
		if push then
			part.AssemblyLinearVelocity = part.CFrame.LookVector * push -- Roblox treats this as a conveyor belt
		end
	end
	RunService.PreSimulation:Connect(function()
		if not isClimbing() then
			return
		end
		local shifts = animate(workspace:GetServerTimeNow())
		local root, humanoid = getCharacter()
		if root and humanoid then
			react(root, humanoid, shifts)
		end
	end)
end

return ObbyMotion
