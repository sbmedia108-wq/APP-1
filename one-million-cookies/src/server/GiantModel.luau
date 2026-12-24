--!strict
-- Swaps the simple giant for the 3D one, if CookieGiant.glb has been imported into the place.
-- The importer may rename, nest, resize or turn the pieces, so each one is found by name and put exactly where it belongs.
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local ServerStorage = game:GetService("ServerStorage")
local PARTS: { [string]: any } = require("./GiantParts")

local GiantModel = {}

local EYE = Vector3.new(22, 146, 40) -- centre of his left and right eyeballs, as sculpted in model/giant.py
local HIDDEN = { EyeWhite = true, Iris = true, Pupil = true, Glint = true } -- he starts the game asleep

local function pieceName(part: Instance, top: Instance): string?
	local at: Instance? = part
	while at and at ~= top do
		local name = at.Name:gsub("_Node$", "")
		if PARTS[name] then
			return name
		end
		at = at.Parent
	end
	return nil
end

local function collect(model: Instance): { [string]: MeshPart }?
	local found: { [string]: MeshPart } = {}
	for _, item in model:GetDescendants() do
		if item:IsA("MeshPart") then
			local name = pieceName(item, model)
			if name then
				found[name] = item
			end
		end
	end
	for name in PARTS do
		if not found[name] then
			return nil -- not him, or an incomplete import: keep the simple giant
		end
	end
	return found
end

local function yaw(from: Vector3, to: Vector3): number
	return math.atan2(to.X - from.X, to.Z - from.Z)
end

-- Returns true if the 3D giant is now in the game.
function GiantModel.swap(giant: any): boolean
	for _, place in { workspace, ReplicatedStorage, ServerStorage } :: { Instance } do
		for _, model in place:GetChildren() do
			local pieces = if model:IsA("Model") then collect(model) else nil
			if pieces then
				local scale = giant.Head.Size.Y / 120
				local base = giant.Head.CFrame.Position - Vector3.new(0, 135 * scale, 0)
				-- turn him to face the table, whichever way round he was imported
				local turn = yaw(PARTS.Body.Center, PARTS.Hand.Center) - yaw(pieces.Body.CFrame.Position, pieces.Hand.CFrame.Position)
				giant:ClearAllChildren()
				local count = 0
				for name, part in pieces do
					local info = PARTS[name]
					local kind, side = name:match("^(%a+)(Left)$")
					if not kind then
						kind, side = name:match("^(%a+)(Right)$")
					end
					part.Name = kind or name
					part.Size *= info.Height * scale / part.Size.Y
					part.CFrame = CFrame.new(base + info.Center * scale) * CFrame.Angles(0, turn, 0) * (part.CFrame - part.CFrame.Position)
					part.Color = Color3.fromHex(info.Color)
					part.Material = info.Material
					part.Anchored = true
					part.CanCollide = false
					part.CanTouch = false
					part.CanQuery = false
					part.Transparency = if HIDDEN[part.Name] then 1 else 0
					if side then
						local eye = Vector3.new(if side == "Left" then -EYE.X else EYE.X, EYE.Y, EYE.Z)
						part:SetAttribute("EyeCenter", base + eye * scale)
					end
					for _, extra in part:GetChildren() do
						extra:Destroy() -- imported textures would hide his colours
					end
					part.Parent = giant
					count += 1
				end
				giant:SetAttribute("Pieces", count)
				model:Destroy()
				return true
			end
		end
	end
	giant:SetAttribute("Pieces", #giant:GetChildren())
	return false
end

return GiantModel
