local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local RunService = game:GetService("RunService")
local SocialService = game:GetService("SocialService")
local TweenService = game:GetService("TweenService")

local Shared = ReplicatedStorage:WaitForChild("Shared")
local Config = require(Shared:WaitForChild("Config"))
local Rules = require(Shared:WaitForChild("Rules"))
local StateEvent = ReplicatedStorage:WaitForChild("PlayerState")
local NoticeEvent = ReplicatedStorage:WaitForChild("Notice")
local ActionEvent = ReplicatedStorage:WaitForChild("Action")
local player = Players.LocalPlayer

local gui = Instance.new("ScreenGui")
gui.Name = "GiantHud"
gui.ResetOnSpawn = false
gui.Parent = player:WaitForChild("PlayerGui")

-- Left-hand panel, shrunk on phones so it stays clear of the thumbstick.
local panel = Instance.new("Frame")
panel.BackgroundTransparency = 1
panel.Position = UDim2.fromOffset(10, 60)
panel.Size = UDim2.fromOffset(170, 302)
panel.Parent = gui
local panelScale = Instance.new("UIScale")
panelScale.Parent = panel
local function fitPanel()
	panelScale.Scale = math.clamp(gui.AbsoluteSize.Y / 640, 0.55, 1)
end
gui:GetPropertyChangedSignal("AbsoluteSize"):Connect(fitPanel)
fitPanel()

local function style(object, color, maxText)
	object.BackgroundColor3 = color
	object.Font = Enum.Font.FredokaOne
	object.TextColor3 = Color3.new(1, 1, 1)
	object.TextScaled = true
	local corner = Instance.new("UICorner")
	corner.CornerRadius = UDim.new(0, 12)
	corner.Parent = object
	local limit = Instance.new("UITextSizeConstraint")
	limit.MaxTextSize = maxText
	limit.Parent = object
	local padding = Instance.new("UIPadding")
	padding.PaddingLeft = UDim.new(0, 8)
	padding.PaddingRight = UDim.new(0, 8)
	padding.Parent = object
	object.Parent = gui
	return object
end

local banner = style(Instance.new("TextLabel"), Color3.fromRGB(60, 120, 80), 30)
banner.AnchorPoint = Vector2.new(0.5, 0)
banner.Position = UDim2.new(0.5, 0, 0, 8)
banner.Size = UDim2.new(0.42, 0, 0, 44)

local info = style(Instance.new("TextLabel"), Color3.fromRGB(45, 40, 70), 20)
info.Parent = panel
info.Size = UDim2.fromOffset(170, 96)
info.TextXAlignment = Enum.TextXAlignment.Left

local notice = style(Instance.new("TextLabel"), Color3.fromRGB(45, 40, 70), 34)
notice.AnchorPoint = Vector2.new(0.5, 0.5)
notice.Position = UDim2.fromScale(0.5, 0.26)
notice.Size = UDim2.new(0.5, 0, 0, 54)
notice.Visible = false

local buttons = {}
local function button(name, row, color, onClick)
	local b = style(Instance.new("TextButton"), color, 18)
	b.Parent = panel
	b.Position = UDim2.fromOffset(0, 104 + (row - 1) * 50)
	b.Size = UDim2.fromOffset(170, 44)
	b.Activated:Connect(onClick)
	buttons[name] = b
end
for index, name in Config.UpgradeOrder do
	button(name, index, Color3.fromRGB(70, 130, 230), function()
		ActionEvent:FireServer("Buy", name)
	end)
end
-- Rebirth resets coins and upgrades, so it asks for a second tap.
local confirmUntil = 0
local latest
local refresh
button("Rebirth", 3, Color3.fromRGB(200, 80, 200), function()
	if not latest or latest.Coins < Rules.rebirthCost(Config, latest.Rebirths) then
		return
	end
	if os.clock() < confirmUntil then
		confirmUntil = 0
		ActionEvent:FireServer("Rebirth")
	else
		confirmUntil = os.clock() + 4
		buttons.Rebirth.Text = "Resets coins + upgrades. Tap again!"
		task.delay(4.1, refresh)
	end
end)
button("Invite", 4, Color3.fromRGB(60, 180, 110), function()
	local ok, allowed = pcall(SocialService.CanSendGameInviteAsync, SocialService, player)
	if ok and allowed then
		pcall(SocialService.PromptGameInvite, SocialService, player)
	end
end)
buttons.Invite.Text = "Invite friends: +10% coins"

function refresh()
	local state = latest
	if not state then
		return
	end
	info.Text = string.format("Coins: %d\nBag: %d/%d (%d)\nFound: %d/%d\nFriends here: %d",
		state.Coins, state.Carrying, Rules.bagSize(state), state.CarryValue, state.Found, #Config.Treasures, state.Friends)
	for _, name in Config.UpgradeOrder do
		local cost = Rules.upgradeCost(Config, name, state[name])
		buttons[name].Text = Config.Upgrades[name].Label .. (if cost then ": " .. cost else ": MAX")
		buttons[name].BackgroundTransparency = if cost and state.Coins >= cost then 0 else 0.5
	end
	local cost = Rules.rebirthCost(Config, state.Rebirths)
	if os.clock() >= confirmUntil then
		buttons.Rebirth.Text = "Rebirth: " .. cost
	end
	buttons.Rebirth.BackgroundTransparency = if state.Coins >= cost then 0 else 0.5
end

StateEvent.OnClientEvent:Connect(function(state)
	latest = state
	refresh()
end)

local shakeUntil = 0
local noticeId = 0
local noticeColors = {
	good = Color3.fromRGB(60, 170, 100),
	coins = Color3.fromRGB(225, 160, 30),
	warn = Color3.fromRGB(220, 130, 40),
	bonk = Color3.fromRGB(220, 60, 70),
}
NoticeEvent.OnClientEvent:Connect(function(text, kind)
	noticeId += 1
	local id = noticeId
	notice.Text = text
	notice.BackgroundColor3 = noticeColors[kind]
	notice.Visible = true
	notice.Size = UDim2.new(0.4, 0, 0, 40)
	TweenService:Create(notice, TweenInfo.new(0.25, Enum.EasingStyle.Back), { Size = UDim2.new(0.5, 0, 0, 54) }):Play()
	if kind == "bonk" then
		shakeUntil = os.clock() + 0.5
	end
	task.delay(2, function()
		if noticeId == id then
			notice.Visible = false
		end
	end)
end)

local banners = {
	Sleeping = { "Zzz... SNEAK!", Color3.fromRGB(50, 140, 80) },
	Stirring = { "He's waking up... GET READY!", Color3.fromRGB(225, 150, 30) },
	Awake = { "FREEZE! DON'T MOVE!", Color3.fromRGB(215, 45, 55) },
}
local function showGiant()
	local entry = banners[ReplicatedStorage:GetAttribute("Giant") or "Sleeping"]
	banner.Text = entry[1]
	banner.BackgroundColor3 = entry[2]
end
ReplicatedStorage:GetAttributeChangedSignal("Giant"):Connect(showGiant)
showGiant()

-- Rumble while he stirs, bigger shake on a bonk.
RunService:BindToRenderStep("GiantShake", Enum.RenderPriority.Camera.Value + 1, function()
	local strength = 0
	if os.clock() < shakeUntil then
		strength = 0.7
	elseif ReplicatedStorage:GetAttribute("Giant") == "Stirring" then
		strength = 0.08
	end
	if strength > 0 then
		local camera = workspace.CurrentCamera
		camera.CFrame *= CFrame.new((math.random() - 0.5) * strength, (math.random() - 0.5) * strength, 0)
	end
end)

ActionEvent:FireServer("Ready")
