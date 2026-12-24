--!strict
-- Builds the spoon, broom or vacuum in the player's hand. Bigger and brighter with every upgrade.
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local Config = require(ReplicatedStorage.Shared.Config)

local HeldTool = {}

function HeldTool.give(character: Model, level: number)
	local old = character:FindFirstChild("CrumbTool")
	if old then
		old:Destroy()
	end
	local hand = (character:FindFirstChild("RightHand") or character:FindFirstChild("Right Arm")) :: BasePart?
	if not hand then
		return
	end
	local info = Config.Tools[level]
	local model = Instance.new("Model")
	model.Name = "CrumbTool"

	local function piece(size: Vector3, offset: CFrame, color: Color3, shape: Enum.PartType)
		local part = Instance.new("Part")
		part.Shape = shape
		part.Size = size
		part.Color = color
		part.Material = Enum.Material.SmoothPlastic
		part.CanCollide = false
		part.CanTouch = false
		part.CanQuery = false
		part.Massless = true
		part.CFrame = hand.CFrame * offset
		local weld = Instance.new("WeldConstraint")
		weld.Part0 = hand
		weld.Part1 = part
		weld.Parent = part
		part.Parent = model
	end

	local color = Color3.fromHex(info.Color)
	local grow = 1 + level * 0.12
	piece(Vector3.new(0.35, 0.35, 4 * grow), CFrame.new(0, -0.2, -1.4 * grow), Color3.fromHex("FFFFFF"), Enum.PartType.Block)
	if level <= 2 then -- spoons
		piece(Vector3.new(1.3, 1.3, 1.3) * grow, CFrame.new(0, -0.2, -3.6 * grow), color, Enum.PartType.Ball)
	elseif level <= 5 then -- pan, broom, rake
		piece(Vector3.new(2.6 * grow, 0.6, 1.2), CFrame.new(0, -0.2, -3.5 * grow), color, Enum.PartType.Block)
	else -- vacuums
		piece(Vector3.new(1.6, 1.6, 1.6) * grow, CFrame.new(0, 0.3, 0.2), color, Enum.PartType.Ball)
		piece(Vector3.new(2.4 * grow, 1, 1.6), CFrame.new(0, -0.3, -3.6 * grow), color, Enum.PartType.Block)
	end
	model.Parent = character
end

return HeldTool
