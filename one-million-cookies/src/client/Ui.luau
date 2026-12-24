--!strict
-- Small helpers so every panel and button has the same chunky, rounded look.
local Ui = {}

Ui.Brown = Color3.fromHex("5A2E12")
Ui.Cream = Color3.fromHex("FFF6E0")
Ui.Pink = Color3.fromHex("FF4F9A")
Ui.Green = Color3.fromHex("35C25F")
Ui.Purple = Color3.fromHex("7A4BE0")
Ui.Gold = Color3.fromHex("FFC928")
Ui.Red = Color3.fromHex("E5283F")
Ui.Grey = Color3.fromHex("A79C94")
Ui.White = Color3.new(1, 1, 1)

function Ui.make(className: string, props: { [string]: any }): any
	local object = Instance.new(className) :: any
	for key, value in props do
		if key ~= "Parent" then
			object[key] = value
		end
	end
	object.Parent = props.Parent
	return object
end

function Ui.round(parent: Instance, radius: number, outline: Color3?)
	Ui.make("UICorner", { CornerRadius = UDim.new(0, radius), Parent = parent })
	if outline then
		Ui.make("UIStroke", {
			Color = outline,
			Thickness = 4,
			ApplyStrokeMode = Enum.ApplyStrokeMode.Border,
			Parent = parent,
		})
	end
end

function Ui.panel(props: { [string]: any }, outline: Color3?): Frame
	props.BackgroundColor3 = props.BackgroundColor3 or Ui.Cream
	props.BorderSizePixel = 0
	local frame = Ui.make("Frame", props)
	Ui.round(frame, 20, outline or Ui.Brown)
	return frame
end

function Ui.text(props: { [string]: any }): TextLabel
	props.BackgroundTransparency = 1
	props.Font = Enum.Font.FredokaOne
	props.TextScaled = true
	props.TextColor3 = props.TextColor3 or Ui.Brown
	return Ui.make("TextLabel", props)
end

function Ui.button(props: { [string]: any }, onPress: () -> ()): TextButton
	props.BorderSizePixel = 0
	props.Font = Enum.Font.FredokaOne
	props.TextScaled = true
	props.TextColor3 = Ui.White
	local button = Ui.make("TextButton", props)
	Ui.round(button, 18, Ui.Brown)
	Ui.make("UIPadding", {
		PaddingTop = UDim.new(0.14, 0),
		PaddingBottom = UDim.new(0.14, 0),
		PaddingLeft = UDim.new(0.06, 0),
		PaddingRight = UDim.new(0.06, 0),
		Parent = button,
	})
	button.Activated:Connect(onPress)
	return button
end

function Ui.commas(value: number): string
	local text = tostring(math.floor(value))
	local swaps
	repeat
		text, swaps = string.gsub(text, "^(%d+)(%d%d%d)", "%1,%2")
	until swaps == 0
	return text
end

-- 1234567 -> "1.2M", for places with little room
function Ui.short(value: number): string
	if value >= 1e9 then
		return string.format("%.1fB", value / 1e9)
	elseif value >= 1e6 then
		return string.format("%.1fM", value / 1e6)
	end
	return Ui.commas(value)
end

return Ui
