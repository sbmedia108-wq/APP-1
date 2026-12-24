--!strict
-- Everything the player sees: counter, bag, shop, giant warnings, gates and sparkles.
local Players = game:GetService("Players")
local MarketplaceService = game:GetService("MarketplaceService")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local SocialService = game:GetService("SocialService")
local TweenService = game:GetService("TweenService")

local Config = require(ReplicatedStorage:WaitForChild("Shared"):WaitForChild("Config"))
local Rules = require(ReplicatedStorage.Shared:WaitForChild("Rules"))
local Audio = require(script:WaitForChild("Audio"))
local GiantShow = require(script:WaitForChild("GiantShow"))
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

---------------------------------------------------------------- left: counter, coins and main buttons
-- The top middle of the screen is kept empty on purpose: that's where the giant's face appears.
local BLUE = Color3.fromHex("2A9FE0")
local side = Ui.make("Frame", {
	Name = "Side",
	Position = UDim2.fromOffset(12, 8),
	Size = UDim2.fromOffset(250, 350),
	BackgroundTransparency = 1,
	Parent = gui,
})
scaled(side)
local counter = Ui.panel({ Name = "Counter", Size = UDim2.fromOffset(250, 88), Parent = side })
local counterText = Ui.text({
	Name = "Left",
	Position = UDim2.fromOffset(12, 6),
	Size = UDim2.new(1, -24, 0, 34),
	Text = "",
	Parent = counter,
})
local barBack = Ui.make("Frame", {
	Position = UDim2.fromOffset(14, 43),
	Size = UDim2.new(1, -28, 0, 13),
	BackgroundColor3 = Color3.fromHex("E9D3B0"),
	BorderSizePixel = 0,
	Parent = counter,
})
Ui.round(barBack, 7)
local barFill = Ui.make("Frame", {
	Size = UDim2.fromScale(0, 1),
	BackgroundColor3 = Ui.Pink,
	BorderSizePixel = 0,
	Parent = barBack,
})
Ui.round(barFill, 7)
local nextText = Ui.text({
	Name = "Next",
	Position = UDim2.fromOffset(12, 61),
	Size = UDim2.new(1, -24, 0, 20),
	TextColor3 = Ui.Purple,
	Text = "",
	Parent = counter,
})
local coinPill = Ui.panel({
	Position = UDim2.fromOffset(0, 98),
	Size = UDim2.fromOffset(190, 46),
	BackgroundColor3 = Ui.Gold,
	Parent = side,
})
local coinText = Ui.text({
	Name = "Coins",
	Position = UDim2.fromOffset(12, 7),
	Size = UDim2.new(1, -24, 1, -14),
	Text = "",
	Parent = coinPill,
})

---------------------------------------------------------------- right: extras, friends and music
local right = Ui.make("Frame", {
	Name = "Right",
	AnchorPoint = Vector2.new(1, 0.5),
	Position = UDim2.new(1, -12, 0.47, 0),
	Size = UDim2.fromOffset(160, 262),
	BackgroundTransparency = 1,
	Parent = gui,
})
scaled(right)
local partyPill = Ui.panel({ Name = "Party", Size = UDim2.fromOffset(160, 42), BackgroundColor3 = Color3.fromHex("FFE9A8"), Parent = right })
local partyFill = Ui.make("Frame", { Size = UDim2.fromScale(0, 1), BackgroundColor3 = Ui.Gold, BorderSizePixel = 0, Parent = partyPill })
Ui.round(partyFill, 20)
local partyText = Ui.text({ Name = "PartyText", Position = UDim2.fromOffset(10, 8), Size = UDim2.new(1, -20, 1, -16), ZIndex = 2, Text = "", Parent = partyPill })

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
	Position = UDim2.fromScale(0.5, 0.52),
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
-- only one window open at a time
local panels: { [string]: Frame } = { Shop = shop }
local function openPanel(name: string?)
	for key, panel in panels do
		panel.Visible = key == name
	end
end
local function togglePanel(name: string)
	Audio.play("click")
	openPanel(if panels[name].Visible then nil else name)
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
	openPanel(nil)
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
	Position = UDim2.fromOffset(0, 154),
	Size = UDim2.fromOffset(190, 54),
	BackgroundColor3 = Ui.Purple,
	Text = "Upgrades",
	Parent = side,
}, function()
	togglePanel("Shop")
end)

-- windows that share one look: a title, a close button, and whatever goes inside
local function window(name: string, title: string, size: Vector2, color: Color3): Frame
	local panel = Ui.panel({
		Name = name,
		AnchorPoint = Vector2.new(0.5, 0.5),
		Position = UDim2.fromScale(0.5, 0.52),
		Size = UDim2.fromOffset(size.X, size.Y),
		Visible = false,
		ZIndex = 5,
		Parent = gui,
	}, color)
	scaled(panel)
	Ui.text({
		Position = UDim2.fromOffset(20, 14),
		Size = UDim2.new(1, -110, 0, 44),
		Text = title,
		TextColor3 = color,
		TextXAlignment = Enum.TextXAlignment.Left,
		Parent = panel,
	})
	Ui.button({
		Name = "Close",
		AnchorPoint = Vector2.new(1, 0),
		Position = UDim2.new(1, -14, 0, 12),
		Size = UDim2.fromOffset(54, 50),
		BackgroundColor3 = Ui.Red,
		Text = "X",
		Parent = panel,
	}, function()
		Audio.play("click")
		openPanel(nil)
	end)
	panels[name] = panel
	return panel
end

---------------------------------------------------------------- travel
local travel = window("TravelPanel", "Where to?", Vector2.new(440, 480), BLUE)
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
		openPanel(nil)
		remotes.Travel:FireServer(target)
	end)
end
place("Obby", "Giant Obby: " .. Config.Obby.Stages .. " stages", 1, Ui.Pink, "Obby")
local areaButtons: { TextButton } = {}
for area, info in Config.Areas do
	areaButtons[area] = place("Area" .. area, info.Name, area + 1, Ui.Green, area)
end
local travelButton = Ui.button({
	Name = "OpenTravel",
	Position = UDim2.fromOffset(0, 218),
	Size = UDim2.fromOffset(190, 54),
	BackgroundColor3 = BLUE,
	Text = "Travel",
	Parent = side,
}, function()
	if state.InObby then
		Audio.play("click")
		remotes.Travel:FireServer("Table")
	else
		togglePanel("TravelPanel")
	end
end)

---------------------------------------------------------------- extras for Robux
local extras = window("Extras", "Extras", Vector2.new(620, 470), Color3.fromHex("D98E00"))
local passButtons: { [string]: TextButton } = {}
for i, pass in Config.Passes do
	local color = Color3.fromHex(pass.Color)
	local card = Ui.panel({
		Name = pass.Key,
		Position = UDim2.fromOffset(20 + (i - 1) % 2 * 295, 72 + (i - 1) // 2 * 176),
		Size = UDim2.fromOffset(285, 166),
		BackgroundColor3 = Ui.White,
		Parent = extras,
	}, color)
	Ui.text({ Position = UDim2.fromOffset(12, 8), Size = UDim2.new(1, -24, 0, 34), TextColor3 = color, Text = pass.Name, Parent = card })
	Ui.text({ Position = UDim2.fromOffset(14, 46), Size = UDim2.new(1, -28, 0, 44), Text = pass.About, Parent = card })
	passButtons[pass.Key] = Ui.button({
		Name = "Buy",
		AnchorPoint = Vector2.new(0.5, 1),
		Position = UDim2.new(0.5, 0, 1, -12),
		Size = UDim2.fromOffset(220, 52),
		BackgroundColor3 = Ui.Green,
		Text = pass.Price .. " Robux",
		Parent = card,
	}, function()
		Audio.play("click")
		if not state.Perks[pass.Key] then
			remotes.BuyPass:FireServer(pass.Key)
		end
	end)
	if pass.Id ~= 0 then -- show the real price from Roblox
		task.spawn(function()
			local ok, info = pcall(function()
				return MarketplaceService:GetProductInfo(pass.Id, Enum.InfoType.GamePass)
			end)
			if ok and info.PriceInRobux and not state.Perks[pass.Key] then
				passButtons[pass.Key].Text = info.PriceInRobux .. " Robux"
			end
		end)
	end
end
Ui.text({
	Position = UDim2.fromOffset(20, 428),
	Size = UDim2.new(1, -40, 0, 28),
	TextColor3 = Ui.Purple,
	Text = "Pay once, keep forever. You can finish the whole game without these!",
	Parent = extras,
})

---------------------------------------------------------------- top players
local top = window("TopPlayers", "Top players", Vector2.new(720, 470), Ui.Pink)
local columns: { [string]: { TextLabel } } = {}
for i, info in { { "Total", "Most crumbs", Ui.Pink }, { "Rebirths", "Rebirths", Ui.Purple }, { "Obby", "Fastest obby", BLUE } } :: { any } do
	local x = 20 + (i - 1) * 230
	Ui.text({ Position = UDim2.fromOffset(x, 70), Size = UDim2.fromOffset(220, 32), TextColor3 = info[3], Text = info[2], Parent = top })
	columns[info[1]] = {}
	for row = 1, 10 do
		columns[info[1]][row] = Ui.text({
			Position = UDim2.fromOffset(x, 106 + (row - 1) * 34),
			Size = UDim2.fromOffset(220, 26),
			TextXAlignment = Enum.TextXAlignment.Left,
			Text = if row == 1 then "Be the first!" else "",
			Parent = top,
		})
	end
end
local function onBoards(boards: any)
	for key, labels in columns do
		for i, label in labels do
			local row = boards[key] and boards[key][i]
			if row then
				local value = if key == "Obby" then string.format("%d:%02d", row.Value // 60, row.Value % 60) else Ui.short(row.Value)
				label.Text = i .. ". " .. row.Name .. "  " .. value
			else
				label.Text = if i == 1 then "Be the first!" else ""
			end
		end
	end
end

local function rightButton(name: string, text: string, row: number, color: Color3, onPress: () -> ()): TextButton
	return Ui.button({
		Name = name,
		Position = UDim2.fromOffset(0, row * 54),
		Size = UDim2.fromOffset(160, 46),
		BackgroundColor3 = color,
		Text = text,
		Parent = right,
	}, onPress)
end
rightButton("OpenExtras", "Extras", 1, Color3.fromHex("D98E00"), function()
	togglePanel("Extras")
end)
rightButton("OpenTop", "Top players", 2, Ui.Pink, function()
	togglePanel("TopPlayers")
end)
rightButton("Invite", "Invite friends", 3, Ui.Green, function()
	Audio.play("click")
	task.spawn(function()
		local ok, allowed = pcall(function()
			return SocialService:CanSendGameInviteAsync(player)
		end)
		if ok and allowed then
			pcall(function()
				SocialService:PromptGameInvite(player)
			end)
		end
	end)
end)
local musicButton: TextButton
musicButton = rightButton("Music", "Music: on", 4, BLUE, function()
	Audio.play("click")
	local on = Audio.toggleMusic()
	musicButton.Text = if on then "Music: on" else "Music: off"
	musicButton.BackgroundColor3 = if on then BLUE else Ui.Grey
end)

---------------------------------------------------------------- rebirth
local rebirthButton = Ui.button({
	Name = "Rebirth",
	Position = UDim2.fromOffset(0, 282),
	Size = UDim2.fromOffset(250, 66),
	BackgroundColor3 = Ui.Pink,
	Text = "REBIRTH!",
	Visible = false,
	Parent = side,
}, function()
	remotes.Rebirth:FireServer()
end)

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
	AnchorPoint = Vector2.new(0.5, 1),
	Position = UDim2.fromScale(0.5, 0.87),
	Size = UDim2.fromOffset(520, 70),
	Visible = false,
	ZIndex = 8,
	Parent = gui,
}, Ui.White)
scaled(warning)
local warningText = Ui.text({
	Position = UDim2.fromOffset(18, 11),
	Size = UDim2.new(1, -36, 1, -22),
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
		openPanel(nil)
		warning.BackgroundColor3 = Color3.fromHex("F08A00")
		warningText.Text = "He's waking up... get ready to stop!"
		warning.Visible = true
		sleepText.Text = "Hmm?"
		Audio.setTense(true)
		Audio.play("giant_stir")
	elseif mood == "Awake" then
		warning.BackgroundColor3 = Ui.Red
		warningText.Text = "FREEZE! Don't move!"
		warning.Visible = true
		tween(danger, 0.2, { BackgroundTransparency = 0.86 })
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
	Position = UDim2.fromScale(0.5, 0.74),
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
local function celebrate()
	local character = player.Character
	local root = character and character:FindFirstChild("HumanoidRootPart")
	if not root then
		return
	end
	local spot = Ui.make("Attachment", { Position = Vector3.new(0, 3, 0), Parent = root })
	for _, hex in { "FF4F9A", "FFD93B", "33C3FF", "7ED957" } do
		local confetti = Ui.make("ParticleEmitter", {
			Texture = "rbxasset://textures/particles/sparkles_main.dds",
			Color = ColorSequence.new(Color3.fromHex(hex)),
			Size = NumberSequence.new(0.9, 0.2),
			Lifetime = NumberRange.new(1, 2),
			Speed = NumberRange.new(14, 26),
			SpreadAngle = Vector2.new(70, 70),
			Acceleration = Vector3.new(0, -30, 0),
			Rotation = NumberRange.new(0, 360),
			LightEmission = 0.4,
			Enabled = false,
			Parent = spot,
		})
		confetti:Emit(22)
	end
	task.delay(2.5, function()
		spot:Destroy()
	end)
end

local function showToast(text: string, kind: string, sound: string?)
	if sound then
		Audio.play(sound)
	end
	toastCount += 1
	if #toasts >= 3 then
		table.remove(toasts, 1):Destroy()
	end
	local frame = Ui.panel({
		Size = UDim2.fromOffset(440, 44),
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
	if kind == "big" then
		celebrate()
	end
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
	counterText.Text = Ui.commas(state.Remaining) .. " left"
	barFill.Size = UDim2.fromScale(math.clamp(cleaned / Config.TotalCrumbs, 0, 1), 1)
	coinText.Text = Ui.short(state.Coins) .. " coins"

	nextText.Text = "Clear them all to rebirth!"
	for area, info in Config.Areas do
		if not Rules.isUnlocked(state, area) then
			nextText.Text = info.Name .. " in " .. Ui.commas(info.Cleaned - cleaned)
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
	for _, pass in Config.Passes do
		if state.Perks[pass.Key] then
			passButtons[pass.Key].Text = "Yours!"
			passButtons[pass.Key].BackgroundColor3 = Ui.Gold
		end
	end
	Audio.setParty(state.Party)
	onMood()
end

local function onParty()
	local share, on = workspace:GetAttribute("PartyShare") or 0, workspace:GetAttribute("PartyOn")
	partyFill.Size = UDim2.fromScale(share, 1)
	partyText.Text = if on then "2x PARTY!" else "Party jar " .. math.floor(share * 100) .. "%"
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
remotes.Boards.OnClientEvent:Connect(onBoards)
workspace:GetAttributeChangedSignal("PartyShare"):Connect(onParty)
workspace:GetAttributeChangedSignal("PartyOn"):Connect(onParty)
remotes.Collected.OnClientEvent:Connect(onCollected)
workspace:GetAttributeChangedSignal("GiantMood"):Connect(onMood)
gui:GetPropertyChangedSignal("AbsoluteSize"):Connect(resize)
resize()
refresh()
onMood()
onParty()
GiantShow.start(map.Giant)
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

-- Standing on the purple or gold pad opens that shop, stepping off closes it.
local function padUnder(position: Vector3): string?
	local function on(pad: BasePart): boolean
		return ((pad.Position - position) * Vector3.new(1, 0, 1)).Magnitude <= pad.Size.Z / 2
	end
	if on(map.RobuxPad) then
		return "Extras"
	end
	for _, pad in map.Shops:GetChildren() do
		if on(pad) then
			return "Shop"
		end
	end
	return nil
end
local lastPad: string? = nil
while true do
	task.wait(0.2)
	local root = rootPart()
	local pad = root and padUnder(root.Position)
	if pad ~= lastPad then
		lastPad = pad
		openPanel(pad)
	end
	updateTrail()
end
