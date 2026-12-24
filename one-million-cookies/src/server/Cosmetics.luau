--!strict
-- What VIPs wear: a gold crown, a sparkle trail and a name tag. Looks only, no extra power.
local Cosmetics = {}

local GOLD = Color3.fromHex("FFC928")

function Cosmetics.vip(character: Model)
	local head = character:FindFirstChild("Head") :: BasePart?
	local root = character:FindFirstChild("HumanoidRootPart") :: BasePart?
	if not head or not root or character:FindFirstChild("Crown") then
		return
	end
	local crown = Instance.new("Model")
	crown.Name = "Crown"
	local function piece(size: Vector3, offset: CFrame, color: Color3, shape: Enum.PartType)
		local part = Instance.new("Part")
		part.Shape = shape
		part.Size = size
		part.Color = color
		part.Material = Enum.Material.Foil
		part.CanCollide = false
		part.CanTouch = false
		part.CanQuery = false
		part.Massless = true
		part.CFrame = head.CFrame * offset
		local weld = Instance.new("WeldConstraint")
		weld.Part0 = head
		weld.Part1 = part
		weld.Parent = part
		part.Parent = crown
	end
	piece(Vector3.new(0.5, 1.5, 1.5), CFrame.new(0, 0.95, 0) * CFrame.Angles(0, 0, math.pi / 2), GOLD, Enum.PartType.Cylinder)
	for i = 1, 5 do
		local a = i / 5 * math.pi * 2
		piece(Vector3.new(0.3, 0.6, 0.3), CFrame.new(math.cos(a) * 0.6, 1.4, math.sin(a) * 0.6), GOLD, Enum.PartType.Block)
		piece(Vector3.new(0.32, 0.32, 0.32), CFrame.new(math.cos(a) * 0.6, 1.8, math.sin(a) * 0.6), Color3.fromHex("FF4F9A"), Enum.PartType.Ball)
	end
	crown.Parent = character

	local top = Instance.new("Attachment")
	top.Position = Vector3.new(0, 1, 0)
	top.Parent = root
	local bottom = Instance.new("Attachment")
	bottom.Position = Vector3.new(0, -2, 0)
	bottom.Parent = root
	local trail = Instance.new("Trail")
	trail.Attachment0 = top
	trail.Attachment1 = bottom
	trail.Lifetime = 0.6
	trail.LightEmission = 0.7
	trail.Color = ColorSequence.new(GOLD, Color3.fromHex("FF4F9A"))
	trail.Transparency = NumberSequence.new(0.3, 1)
	trail.Parent = root

	local tag = Instance.new("BillboardGui")
	tag.Name = "VipTag"
	tag.Size = UDim2.fromScale(4, 1.2)
	tag.StudsOffsetWorldSpace = Vector3.new(0, 4.4, 0)
	tag.MaxDistance = 90
	tag.Parent = head
	local text = Instance.new("TextLabel")
	text.Size = UDim2.fromScale(1, 1)
	text.BackgroundTransparency = 1
	text.Text = "VIP"
	text.TextScaled = true
	text.Font = Enum.Font.FredokaOne
	text.TextColor3 = GOLD
	text.Parent = tag
	local stroke = Instance.new("UIStroke")
	stroke.Thickness = 3
	stroke.Color = Color3.fromHex("5A2E12")
	stroke.Parent = text
end

return Cosmetics
