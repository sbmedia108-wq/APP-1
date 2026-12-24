--!strict
-- Everything the player sees: counter, bag, shop, giant warnings, gates and sparkles.
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local TweenService = game:GetService("TweenService")

local Config = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Config"))
local Rules = require(ReplicatedStorage.Shared:WaitForChild("Rules"))
local Audio = require(script:WaitForChild("Audio"))
local ObbyMotion = require(script:WaitForChild("ObbyMotion"))
local Ui = require(script:WaitForChild("Ui"))

local player = Players.LocalPlayer
local remotes = ReplicatedStorage:WaitForChild("Remotes")
local map: any = workspace:WaitForChild("Map")
local state: any = Rules.newProfile() -- plus InObby

local gui = Ui.make("ScreenGui", {
	Name = "CookieHud",
	ResetOnSpawn = false,
	ZIndexBehavior = Enum.ZIndexBehavior.Sibling,
	Parent = player:WaitForChild("PlayerGui"),
})

---------------------------------------------------------------- fit phones as well as monitors
local scales: { UIScale } = {}
local function scaled(object: Instance)
	table.insert(scales, Ui.make("UIScale", { Parent = object }))
end
local function resize()
	local size = gui.AbsoluteSize
	local scale = math.clamp(math.min(size.X / 1100, size.Y / 680), 0.5, 1.5)
	for _, item in scales do
		item.Scale = scale
	end
end

local function tween(object: Instance, seconds: number, goal: { [string]: any }, style: Enum.EasingStyle?)
	local animation = TweenService:Create(object, TweenInfo.new(seconds, style or Enum.EasingStyle.Quad), goal)
	animation:Play()
	return animation
end

---------------------------------------------------------------- top: the big counter
local counter = Ui.panel({
	Name = "Counter",
	AnchorPoint = Vector2.new(0.5, 0),
	Position = UDim2.new(0.5, 0, 0, 8),
	Size = UDim2.fromOffset(400, 118),
	Parent = gui,
})
scaled(counter)
local counterText = Ui.text({
	Name = "Left",
	Position = UDim2.fromOffset(16, 6),
	Size = UDim2.new(1, -32, 0, 46),
	Text = "1,000,000 crumbs left",
	Parent = counter,
})
local barBack = Ui.make("Frame", {
	Position = UDim2.fromOffset(20, 56),
	Size = UDim2.new(1, -40, 0, 20),
	BackgroundColor3 = Color3.fromHex("E9D3B0"),
	BorderSizePixel = 0,
	Parent = counter,
})
Ui.round(barBack, 10)
local barFill = Ui.make("Frame", {
	Size = UDim2.fromScale(0, 1),
	BackgroundColor3 = Ui.Pink,
	BorderSizePixel = 0,
	Parent = barBack,
})
Ui.round(barFill, 10)
local nextText = Ui.text({
	Name = "Next",
	Position = UDim2.fromOffset(16, 82),
	Size = UDim2.new(1, -32, 0, 26),
	TextColor3 = Ui.Purple,
	Text = "",
	Parent = counter,
})

---------------------------------------------------------------- left: coins and buttons
local side = Ui.make("Frame", {
	Name = "Side",
	AnchorPoint = Vector2.new(0, 0.5),
	Position = UDim2.new(0, 14, 0.42, 0),
	Size = UDim2.fromOffset(190, 270),
	BackgroundTransparency = 1,
	Parent = gui,
})
scaled(side)
local coinPill = Ui.panel({ Size = UDim2.fromOffset(190, 56), BackgroundColor3 = Ui.Gold, Parent = side })
local coinText = Ui.text({
	Name = "Coins",
	Position = UDim2.fromOffset(12, 9),
	Size = UDim2.new(1, -24, 1, -18),
	Text = "0 coins",
	Parent = coinPill,
})

---------------------------------------------------------------- bottom: the bag
local bagPanel = Ui.panel({
	Name = "Bag",
	AnchorPoint = Vector2.new(0.5, 1),
	Position = UDim2.new(0.5, 0, 1, -14),
	Size = UDim2.fromOffset(340, 54),
	BackgroundColor3 = Color3.fromHex("E9D3B0"),
	Parent = gui,
})
scaled(bagPanel)
local bagFill = Ui.make("Frame", {
	Size = UDim2.fromScale(0, 1),
	BackgroundColor3 = Ui.Green,
	BorderSizePixel = 0,
	Parent = bagPanel,
})
Ui.round(bagFill, 20)
local bagText = Ui.text({
	Name = "BagText",
	Position = UDim2.fromOffset(12, 10),
	Size = UDim2.new(1, -24, 1, -20),
	ZIndex = 2,
	Text = "",
	Parent = bagPanel,
})

---------------------------------------------------------------- shop
local shop = Ui.panel({
	Name = "Shop",
	AnchorPoint = Vector2.new(0.5, 0.5),
	Position = UDim2.fromScale(0.5, 0.55),
	Size = UDim2.fromOffset(600, 370),
	Visible = false,
	ZIndex = 5,
	Parent = gui,
}, Ui.Purple)
scaled(shop)
Ui.text({
	Position = UDim2.fromOffset(20, 14),
	Size = UDim2.new(1, -110, 0, 46),
	Text = "Upgrades",
	TextColor3 = Ui.Purple,
	TextXAlignment = Enum.TextXAlignment.Left,
	Parent = shop,
})
local travelPanel: any = nil
local function showShop(open: boolean)
	if travelPanel then
		travelPanel.Visible = false
	end
	shop.Visible = open
end
Ui.button({
	Name = "Close",
	AnchorPoint = Vector2.new(1, 0),
	Position = UDim2.new(1, -14, 0, 12),
	Size = UDim2.fromOffset(54, 50),
	BackgroundColor3 = Ui.Red,
	Text = "X",
	Parent = shop,
}, function()
	Audio.play("click")
	showShop(false)
end)

local function card(kind: string, title: string, x: number, color: Color3)
	local frame = Ui.panel({
		Name = kind,
		Position = UDim2.fromOffset(x, 76),
		Size = UDim2.fromOffset(270, 276),
		BackgroundColor3 = Ui.White,
		Parent = shop,
	}, color)
	local function line(y: number, height: number, tint: Color3): TextLabel
		return Ui.text({
			Position = UDim2.fromOffset(14, y),
			Size = UDim2.new(1, -28, 0, height),
			TextColor3 = tint,
			Text = "",
			Parent = frame,
		})
	end
	local heading = line(10, 26, color)
	heading.Text = title
	local now = line(40, 24, Ui.Grey)
	local name = line(76, 40, Ui.Brown)
	local stats = line(120, 54, Ui.Brown)
	local buy = Ui.button({
		Name = "Buy",
		AnchorPoint = Vector2.new(0.5, 1),
		Position = UDim2.new(0.5, 0, 1, -14),
		Size = UDim2.fromOffset(236, 70),
		BackgroundColor3 = Ui.Green,
		Text = "",
		Parent = frame,
	}, function()
		remotes.Buy:FireServer(kind)
	end)
	return function(current: string, nextName: string?, info: string, cost: number)
		now.Text = "You have: " .. current
		stats.Text = info
		if nextName then
			name.Text = nextName
			buy.Text = Ui.short(cost) .. " coins"
			buy.BackgroundColor3 = if state.Coins >= cost then Ui.Green else Ui.Grey
		else
			name.Text = "Best one!"
			buy.Text = "MAX"
			buy.BackgroundColor3 = Ui.Gold
		end
	end
end
local setTool = card("Tool", "SCOOPER", 20, Ui.Pink)
local setBag = card("Bag", "BAG", 310, Color3.fromHex("2A9FE0"))

local shopButton = Ui.button({
	Name = "OpenShop",
	Position = UDim2.fromOffset(0, 70),
	Size = UDim2.fromOffset(190, 66),
	BackgroundColor3 = Ui.Purple,
	Text = "Upgrades",
	Parent = side,
}, function()
	Audio.play("click")
	showShop(not shop.Visible)
end)

---------------------------------------------------------------- travel
local travel = Ui.panel({
	Name = "TravelPanel",
	AnchorPoint = Vector2.new(0.5, 0.5),
	Position = UDim2.fromScale(0.5, 0.55),
	Size = UDim2.fromOffset(440, 480),
	Visible = false,
	ZIndex = 5,
	Parent = gui,
}, Color3.fromHex("2A9FE0"))
scaled(travel)
travelPanel = travel
Ui.text({
	Position = UDim2.fromOffset(20, 14),
	Size = UDim2.new(1, -110, 0, 44),
	Text = "Where to?",
	TextColor3 = Color3.fromHex("2A9FE0"),
	TextXAlignment = Enum.TextXAlignment.Left,
	Parent = travel,
})
Ui.button({
	Name = "Close",
	AnchorPoint = Vector2.new(1, 0),
	Position = UDim2.new(1, -14, 0, 12),
	Size = UDim2.fromOffset(54, 50),
	BackgroundColor3 = Ui.Red,
	Text = "X",
	Parent = travel,
}, function()
	Audio.play("click")
	travel.Visible = false
end)
local function place(name: string, text: string, row: number, color: Color3, target: any): TextButton
	return Ui.button({
		Name = name,
		Position = UDim2.fromOffset(20, 74 + (row - 1) * 66),
		Size = UDim2.new(1, -40, 0, 56),
		BackgroundColor3 = color,
		Text = text,
		Parent = travel,
	}, function()
		Audio.play("click")
		travel.Visible = false
		remotes.Travel:FireServer(target)
	end)
end
place("Obby", "Giant Obby", 1, Ui.Pink, "Obby")
local areaButtons: { TextButton } = {}
for area, info in Config.Areas do
	areaButtons[area] = place("Area" .. area, info.Name, area + 1, Ui.Green, area)
end
local travelButton = Ui.button({
	Name = "OpenTravel",
	Position = UDim2.fromOffset(0, 146),
	Size = UDim2.fromOffset(190, 60),
	BackgroundColor3 = Color3.fromHex("2A9FE0"),
	Text = "Travel",
	Parent = side,
}, function()
	Audio.play("click")
	if state.InObby then
		remotes.Travel:FireServer("Table")
	else
		shop.Visible = false
		travel.Visible = not travel.Visible
	end
end)

if Audio.hasMusic() then
	local musicButton: TextButton
	musicButton = Ui.button({
		Name = "Music",
		Position = UDim2.fromOffset(0, 216),
		Size = UDim2.fromOffset(190, 46),
		BackgroundColor3 = Ui.Pink,
		Text = "Music: on",
		Parent = side,
	}, function()
		Audio.play("click")
		local on = Audio.toggleMusic()
		musicButton.Text = if on then "Music: on" else "Music: off"
		musicButton.BackgroundColor3 = if on then Ui.Pink else Ui.Grey
	end)
end

---------------------------------------------------------------- rebirth
local rebirthButton = Ui.button({
	Name = "Rebirth",
	AnchorPoint = Vector2.new(0.5, 0),
	Position = UDim2.new(0.5, 0, 0.27, 0),
	Size = UDim2.fromOffset(400, 100),
	BackgroundColor3 = Ui.Pink,
	Text = "REBIRTH!",
	Visible = false,
	Parent = gui,
}, function()
	remotes.Rebirth:FireServer()
end)
scaled(rebirthButton)

---------------------------------------------------------------- giant warnings
local danger = Ui.make("Frame", {
	Name = "Danger",
	Size = UDim2.fromScale(1, 1),
	BackgroundColor3 = Ui.Red,
	BackgroundTransparency = 1,
	BorderSizePixel = 0,
	ZIndex = 0,
	Parent = gui,
})
local warning = Ui.panel({
	Name = "Warning",
	AnchorPoint = Vector2.new(0.5, 0),
	Position = UDim2.new(0.5, 0, 0.24, 0),
	Size = UDim2.fromOffset(620, 96),
	Visible = false,
	ZIndex = 8,
	Parent = gui,
}, Ui.White)
scaled(warning)
local warningText = Ui.text({
	Position = UDim2.fromOffset(20, 14),
	Size = UDim2.new(1, -40, 1, -28),
	TextColor3 = Ui.White,
	ZIndex = 9,
	Text = "",
	Parent = warning,
})

local sleepSign = Ui.make("BillboardGui", {
	Name = "SleepSign",
	Size = UDim2.fromScale(260, 120),
	StudsOffsetWorldSpace = Vector3.new(0, 350, 0),
	Adornee = map:WaitForChild("Giant"):WaitForChild("Head"),
	Parent = gui,
})
local sleepText = Ui.text({ Size = UDim2.fromScale(1, 1), TextColor3 = Ui.Purple, Text = "Zzz", Parent = sleepSign })
Ui.make("UIStroke", { Color = Ui.White, Thickness = 4, Parent = sleepText })

local lastMood = ""
local function onMood()
	local mood = workspace:GetAttribute("GiantMood") or "Asleep"
	if state.InObby then
		-- climbers are safe, so don't interrupt their jumps
		mood = "Asleep"
	end
	if mood == lastMood then
		return
	end
	if mood == "Stirring" then
		showShop(false)
		warning.BackgroundColor3 = Color3.fromHex("F08A00")
		warningText.Text = "The giant is waking up... get ready to stop!"
		warning.Visible = true
		sleepText.Text = "Hmm?"
		Audio.setTense(true)
		Audio.play("giant_stir")
	elseif mood == "Awake" then
		warning.BackgroundColor3 = Ui.Red
		warningText.Text = "FREEZE! Don't move!"
		warning.Visible = true
		tween(danger, 0.2, { BackgroundTransparency = 0.72 })
		sleepText.Text = "!"
		Audio.setTense(true)
		Audio.play("freeze")
	else
		sleepText.Text = "Zzz"
		Audio.setTense(false)
		tween(danger, 0.4, { BackgroundTransparency = 1 })
		if lastMood == "Awake" then
			warning.BackgroundColor3 = Ui.Green
			warningText.Text = "He's asleep again. GO GO GO!"
			task.delay(1.8, function()
				if workspace:GetAttribute("GiantMood") == "Asleep" then
					warning.Visible = false
				end
			end)
		else
			warning.Visible = false
		end
	end
	lastMood = mood
end

---------------------------------------------------------------- messages
local TOAST_COLORS: { [string]: Color3 } = {
	good = Ui.Green,
	bad = Ui.Red,
	coins = Color3.fromHex("C97A00"),
	big = Ui.Purple,
}
local toastList = Ui.make("Frame", {
	Name = "Toasts",
	AnchorPoint = Vector2.new(0.5, 1),
	Position = UDim2.new(0.5, 0, 1, -90),
	Size = UDim2.fromOffset(520, 180),
	BackgroundTransparency = 1,
	ZIndex = 7,
	Parent = gui,
})
scaled(toastList)
Ui.make("UIListLayout", {
	VerticalAlignment = Enum.VerticalAlignment.Bottom,
	HorizontalAlignment = Enum.HorizontalAlignment.Center,
	Padding = UDim.new(0, 10),
	SortOrder = Enum.SortOrder.LayoutOrder,
	Parent = toastList,
})
local toasts: { Frame } = {}
local toastCount = 0
local function showToast(text: string, kind: string, sound: string?)
	if sound then
		Audio.play(sound)
	end
	toastCount += 1
	if #toasts >= 3 then
		table.remove(toasts, 1):Destroy()
	end
	local frame = Ui.panel({
		Size = UDim2.fromOffset(500, 48),
		BackgroundColor3 = TOAST_COLORS[kind] or Ui.Purple,
		LayoutOrder = toastCount,
		Parent = toastList,
	}, Ui.White)
	Ui.text({
		Position = UDim2.fromOffset(14, 8),
		Size = UDim2.new(1, -28, 1, -16),
		TextColor3 = Ui.White,
		Text = text,
		Parent = frame,
	})
	table.insert(toasts, frame)
	task.delay(if kind == "big" then 5 else 2.6, function()
		local index = table.find(toasts, frame)
		if index then
			table.remove(toasts, index)
			frame:Destroy()
		end
	end)
end

---------------------------------------------------------------- green trail to the nearest jar
local trailEnd = Ui.make("Attachment", { Name = "TrailEnd", Parent = workspace:WaitForChild("Terrain") })
local trail = Ui.make("Beam", {
	Name = "JarTrail",
	Attachment1 = trailEnd,
	Color = ColorSequence.new(Color3.fromHex("4BE37A")),
	Width0 = 1.5,
	Width1 = 5,
	FaceCamera = true,
	LightEmission = 0.6,
	Transparency = NumberSequence.new(0.2),
	Segments = 12,
	Enabled = false,
	Parent = workspace.Terrain,
})

local function rootPart(): BasePart?
	local character = player.Character
	return character and character:FindFirstChild("HumanoidRootPart") :: BasePart?
end

local function updateTrail()
	local root = rootPart()
	local full = not state.InObby and state.Bag > 0 and state.Bag >= Rules.capacity(state)
	if not root or not full then
		trail.Enabled = false
		return
	end
	local best, bestGap: any = nil, math.huge
	for _, jar in map.Jars:GetChildren() do
		local gap = (jar.Position - root.Position).Magnitude
		if gap < bestGap and Rules.isUnlocked(state, jar:GetAttribute("Area")) then
			best, bestGap = jar, gap
		end
	end
	local start = root:FindFirstChild("RootAttachment") or root:FindFirstChild("RootRigAttachment")
	if not start then
		start = root:FindFirstChild("TrailStart") or Ui.make("Attachment", { Name = "TrailStart", Parent = root })
	end
	if best then
		trailEnd.WorldPosition = best.Position + Vector3.new(0, 2, 0)
		trail.Attachment0 = start
		trail.Enabled = true
	end
end

---------------------------------------------------------------- show the latest numbers
local function refresh()
	local cleaned = Config.TotalCrumbs - state.Remaining
	counterText.Text = Ui.commas(state.Remaining) .. " crumbs left"
	barFill.Size = UDim2.fromScale(math.clamp(cleaned / Config.TotalCrumbs, 0, 1), 1)
	coinText.Text = Ui.short(state.Coins) .. " coins"

	nextText.Text = "All areas open! Clear every crumb to rebirth!"
	for area, info in Config.Areas do
		if not Rules.isUnlocked(state, area) then
			nextText.Text = info.Name .. " opens in " .. Ui.commas(info.Cleaned - cleaned)
			break
		end
	end
	if state.Remaining == 0 then
		nextText.Text = "You did it!"
	end

	local capacity = Rules.capacity(state)
	bagText.Text = if state.Bag >= capacity
		then "BAG FULL! Go to a jar!"
		else "Bag: " .. Ui.commas(state.Bag) .. " / " .. Ui.commas(capacity)
	bagFill.Size = UDim2.fromScale(math.clamp(state.Bag / capacity, 0, 1), 1)
	bagFill.BackgroundColor3 = if state.Bag >= capacity then Ui.Gold else Ui.Green

	local boost = Rules.multiplier(state)
	local tool, nextTool = Config.Tools[state.Tool], Config.Tools[state.Tool + 1]
	setTool(
		tool.Name,
		nextTool and nextTool.Name,
		if nextTool
			then "Power " .. tool.Power .. " > " .. nextTool.Power .. ", and reaches further!"
			else "Power " .. tool.Power,
		nextTool and nextTool.Cost or 0
	)
	local bag, nextBag = Config.Bags[state.BagLevel], Config.Bags[state.BagLevel + 1]
	setBag(
		bag.Name,
		nextBag and nextBag.Name,
		"Holds "
			.. Ui.commas(capacity)
			.. (if nextBag then " > " .. Ui.commas(math.floor(nextBag.Capacity * boost)) else ""),
		nextBag and nextBag.Cost or 0
	)
	local canBuy = (nextTool and state.Coins >= nextTool.Cost) or (nextBag and state.Coins >= nextBag.Cost)
	shopButton.BackgroundColor3 = if canBuy then Ui.Green else Ui.Purple
	shopButton.Text = if canBuy then "Upgrade now!" else "Upgrades"

	rebirthButton.Visible = state.Remaining == 0
	rebirthButton.Text = "REBIRTH! Get x" .. (boost + Config.RebirthBonus) .. " crumbs"

	for _, gate in map.Gates:GetChildren() do
		local area = gate:GetAttribute("Area")
		local open = Rules.isUnlocked(state, area)
		gate.CanCollide = not open
		gate.Transparency = if open then 1 else 0.45
		gate.Lock.Enabled = not open
		gate.Lock.Label.Text = "LOCKED: clear " .. Ui.commas(Config.Areas[area].Cleaned - cleaned) .. " more crumbs"
	end
	updateTrail()

	for area, button in areaButtons do
		local open = Rules.isUnlocked(state, area)
		button.BackgroundColor3 = if open then Ui.Green else Ui.Grey
		button.Text = if open then Config.Areas[area].Name else "Locked: " .. Config.Areas[area].Name
	end
	travelButton.Text = if state.InObby then "Leave obby" else "Travel"
	bagPanel.Visible = not state.InObby
	if state.InObby then
		local obby = Config.Obby
		counterText.Text = "Stage " .. state.ObbyStage .. " / " .. obby.Stages
		barFill.Size = UDim2.fromScale(state.ObbyStage / obby.Stages, 1)
		nextText.Text = obby.Sections[state.ObbyStage // obby.StagesPerSection + 1]
		rebirthButton.Visible = false
	end
	onMood()
end

---------------------------------------------------------------- crumbs whizz into your bag
local streak, lastPing = 0, 0
local function onCollected(position: Vector3, gained: number)
	local root = rootPart()
	if not root then
		return
	end
	-- the pitch climbs while you keep scooping
	streak = if os.clock() - lastPing < 1 then math.min(streak + 1, 12) else 0
	lastPing = os.clock()
	Audio.play("scoop", 1 + streak * 0.05)

	local fly = Ui.make("Part", {
		Shape = Enum.PartType.Ball,
		Size = Vector3.new(1.6, 1.6, 1.6),
		Position = position,
		Color = Ui.Gold,
		Material = Enum.Material.Neon,
		Anchored = true,
		CanCollide = false,
		CanTouch = false,
		CanQuery = false,
		CastShadow = false,
		Parent = workspace,
	})
	local popup = Ui.make("BillboardGui", {
		Size = UDim2.fromScale(5, 2),
		StudsOffsetWorldSpace = Vector3.new(0, 3, 0),
		AlwaysOnTop = true,
		Parent = fly,
	})
	local label = Ui.text({
		Size = UDim2.fromScale(1, 1),
		TextColor3 = Ui.White,
		Text = "+" .. Ui.short(gained),
		Parent = popup,
	})
	Ui.make("UIStroke", { Color = Ui.Brown, Thickness = 3, Parent = label })
	tween(fly, 0.3, { Position = root.Position, Size = Vector3.new(0.3, 0.3, 0.3) })
	tween(popup, 0.45, { StudsOffsetWorldSpace = Vector3.new(0, 7, 0) })
	task.delay(0.5, function()
		fly:Destroy()
	end)
end

---------------------------------------------------------------- start
remotes.State.OnClientEvent:Connect(function(latest)
	state = latest
	refresh()
end)
remotes.Toast.OnClientEvent:Connect(showToast)
remotes.Collected.OnClientEvent:Connect(onCollected)
workspace:GetAttributeChangedSignal("GiantMood"):Connect(onMood)
gui:GetPropertyChangedSignal("AbsoluteSize"):Connect(resize)
resize()
refresh()
onMood()
Audio.startSnoring(map.Giant.Head)
ObbyMotion.start(workspace:WaitForChild("Obby"), function()
	local character = player.Character
	return rootPart(), character and character:FindFirstChildOfClass("Humanoid")
end, function()
	return state.InObby == true
end)
player.CharacterAdded:Connect(Audio.followCharacter)
if player.Character then
	task.spawn(Audio.followCharacter, player.Character)
end

-- Standing on a purple pad opens the shop, stepping off closes it.
local onPad = false
while true do
	task.wait(0.2)
	local root = rootPart()
	local near = false
	if root then
		for _, pad in map.Shops:GetChildren() do
			if ((pad.Position - root.Position) * Vector3.new(1, 0, 1)).Magnitude <= pad.Size.Z / 2 then
				near = true
				break
			end
		end
	end
	if near ~= onPad then
		onPad = near
		showShop(near)
	end
	updateTrail()
end
