-- lune run tests/playtest        (build the place first)
-- lune run tests/playtest 3d     the same, after a pretend import of model/CookieGiant.glb
-- Opens the built place and runs the real scripts with a pretend player. It checks logic and wiring,
-- NOT physics, looks, feel or sound: those still need a proper playtest in Studio.
local fs = require("@lune/fs")
local luau = require("@lune/luau")
local process = require("@lune/process")
local roblox = require("@lune/roblox")
local realTask = require("@lune/task")

local SPEED = 10 -- run faster than real life
local game = roblox.deserializePlace(fs.readFile("build/OneMillionCookies.rbxlx"))
local workspace = game:GetService("Workspace")
local failures = 0

local PARTS, GROW = nil, 3
if process.args[1] == "3d" then
	local env = setmetatable({ Vector3 = roblox.Vector3, Enum = roblox.Enum }, { __index = getfenv and getfenv() or _G })
	PARTS = luau.load(luau.compile(fs.readFile("src/server/GiantParts.luau")), { environment = env })()
	-- the way Studio's importer nests and renames things: shrunk, moved and facing backwards
	local model = roblox.Instance.new("Model"); model.Name = "CookieGiant"; model.Parent = workspace
	local at = roblox.CFrame.new(400, 50, 300) * roblox.CFrame.Angles(0, math.pi, 0)
	for name, info in PARTS do
		local node = roblox.Instance.new("Model"); node.Name = name .. "_Node"; node.Parent = model
		local mesh = roblox.Instance.new("MeshPart"); mesh.Name = name
		mesh.Size = roblox.Vector3.new(info.Height * 0.13 * 1.5, info.Height * 0.13, info.Height * 0.13)
		mesh.CFrame = at * roblox.CFrame.new(info.Center * 0.13)
		roblox.Instance.new("SurfaceAppearance").Parent = mesh
		mesh.Parent = node
	end
end

local function guard(f, ...)
	local ok, err = pcall(f, ...)
	if not ok then
		failures += 1
		print("SCRIPT ERROR:", err)
	end
end

local task = {
	wait = function(t) return realTask.wait((t or 0) / SPEED) end,
	delay = function(t, f, ...) return realTask.delay(t / SPEED, guard, f, ...) end,
	spawn = function(f, ...) return realTask.spawn(guard, f, ...) end,
}
local zero = os.clock()
local fakeOs = setmetatable({ clock = function() return (os.clock() - zero) * SPEED + 100 end }, { __index = os })

-- signals ------------------------------------------------------------
local signals = {}
local function signal(instance, name)
	for _, s in signals do
		if s.instance == instance and s.name == name then return s end
	end
	local s = { instance = instance, name = name, handlers = {} }
	function s:Connect(f)
		table.insert(self.handlers, f)
		return { Disconnect = function() local i = table.find(self.handlers, f); if i then table.remove(self.handlers, i) end end }
	end
	function s:Fire(...)
		for _, f in table.clone(self.handlers) do task.spawn(f, ...) end
	end
	table.insert(signals, s)
	return s
end
for class, names in {
	MarketplaceService = { "PromptGamePassPurchaseFinished" }, Players = { "PlayerAdded", "PlayerRemoving" }, Player = { "CharacterAdded" }, Humanoid = { "StateChanged" },
	RemoteEvent = { "OnServerEvent", "OnClientEvent" }, GuiButton = { "Activated" }, RunService = { "Heartbeat", "PreSimulation" },
} do
	for _, name in names do
		roblox.implementProperty(class, name, function(i) return signal(i, name) end, function() error("read only") end)
	end
end

-- engine methods Lune doesn't have -----------------------------------
local player, character, humanoid
local played, toasts = {}, {}
local function method(class, name, f) roblox.implementMethod(class, name, f) end
method("Instance", "WaitForChild", function(self, name, timeout)
	local till = os.clock() + (timeout or 5) / SPEED
	while true do
		local child = self:FindFirstChild(name)
		if child then return child end
		if os.clock() > till then
			if not timeout then error("WaitForChild never found " .. name) end
			return nil
		end
		realTask.wait()
	end
end)
method("Instance", "GetPropertyChangedSignal", function(self, name) return signal(self, "prop:" .. name) end)
method("Instance", "GetAttributeChangedSignal", function(self, name) return signal(self, "attr:" .. name) end)
method("Players", "GetPlayers", function(self) return self:GetChildren() end)
method("RunService", "IsStudio", function() return true end)
method("DataModel", "BindToClose", function() end)
method("PVInstance", "PivotTo", function(self, cf)
	local root = self:FindFirstChild("HumanoidRootPart")
	root.CFrame, root.Position = cf, cf.Position
end)
method("TweenService", "Create", function(_, object, _, goal)
	return { Play = function() for k, v in goal do object[k] = v end end }
end)
method("Workspace", "GetServerTimeNow", function() return fakeOs.clock() end)
method("Humanoid", "ChangeState", function() end)
method("Workspace", "Raycast", function(_, from, way, params) -- straight down onto flat-topped parts only
	local best, bestY
	for _, p in params.FilterDescendantsInstances[1]:GetChildren() do
		if p.CanCollide and (p.CFrame.Position - from).Magnitude < 40 then
			local spot, size = p.CFrame:PointToObjectSpace(from), p.Size
			local upright = math.abs(p.CFrame.RightVector.Y) > 0.9 -- cylinders stand on end
			local over = upright and math.abs(spot.Y) < size.Y / 2 and math.abs(spot.Z) < size.Z / 2
				or not upright and math.abs(spot.X) < size.X / 2 and math.abs(spot.Z) < size.Z / 2
			local top = p.CFrame.Position.Y + (upright and size.X or size.Y) / 2
			if over and top <= from.Y and top >= from.Y + way.Y and (not bestY or top > bestY) then best, bestY = p, top end
		end
	end
	return best and { Instance = best } or nil
end)
method("Sound", "Play", function(self) played[self.Name] = (played[self.Name] or 0) + 1 end)
method("Sound", "Stop", function() end)
local saved = {}
method("DataStoreService", "GetDataStore", function()
	return {
		GetAsync = function(_, key) return saved[key] end,
		UpdateAsync = function(_, key, f)
			local new = f(saved[key])
			if new ~= nil then saved[key] = new end
			return new
		end,
	}
end)
local tops = {}
method("DataStoreService", "GetOrderedDataStore", function(_, name)
	tops[name] = tops[name] or {}
	return {
		SetAsync = function(_, key, value) tops[name][key] = value end,
		GetSortedAsync = function(_, ascending)
			local page = {}
			for key, value in tops[name] do table.insert(page, { key = key, value = value }) end
			table.sort(page, function(a, b) if ascending then return a.value < b.value end return a.value > b.value end)
			return { GetCurrentPage = function() return page end }
		end,
	}
end)
method("HttpService", "GenerateGUID", function() return "this-server" end)
method("Players", "GetNameFromUserIdAsync", function(_, id) return id == 1 and "Robot" or "Biscuit" .. id end)
method("Player", "IsFriendsWith", function() return true end)
method("MarketplaceService", "UserOwnsGamePassAsync", function() return false end)
method("ParticleEmitter", "Emit", function() end)
method("RemoteEvent", "FireAllClients", function(self, ...) signal(self, "OnClientEvent"):Fire(...) end)
method("RemoteEvent", "FireClient", function(self, who, ...)
	assert(who == player, "sent to the wrong player")
	if self.Name == "Toast" then table.insert(toasts, (...)) end
	local args = table.pack(...)
	if type(args[1]) == "table" then args[1] = table.clone(args[1]) end -- remotes send copies
	signal(self, "OnClientEvent"):Fire(table.unpack(args, 1, args.n))
end)
method("RemoteEvent", "FireServer", function(self, ...) signal(self, "OnServerEvent"):Fire(player, ...) end)

-- running scripts ----------------------------------------------------
local function runner()
	local cache = {}
	local load
	local function environment(source)
		-- the screen size is read-only in Roblox, so set it when the gui is made
		local instances = { new = function(class)
			local i = roblox.Instance.new(class)
			if class == "ScreenGui" then i.AbsoluteSize = roblox.Vector2.new(1280, 720) end
			return i
		end }
		return {
			game = game, workspace = workspace, script = source, task = task, os = fakeOs,
			Random = { new = function()
				return { NextNumber = function(_, a, b) return a + math.random() * (b - a) end }
			end },
			TweenInfo = { new = function(...) return { ... } end },
			warn = function(...) print("warn:", ...) end,
			typeof = typeof,
			require = function(target)
				if type(target) == "string" then target = source.Parent:FindFirstChild(string.sub(target, 3)) end
				if cache[target.Name] == nil then cache[target.Name] = load(target) end
				return cache[target.Name]
			end,
			Instance = instances, Vector3 = roblox.Vector3, Vector2 = roblox.Vector2, CFrame = roblox.CFrame,
			Color3 = roblox.Color3, RaycastParams = { new = function() return {} end }, Enum = roblox.Enum, UDim = roblox.UDim, UDim2 = roblox.UDim2,
			ColorSequence = roblox.ColorSequence, NumberRange = roblox.NumberRange, NumberSequence = roblox.NumberSequence,
		}
	end
	function load(source)
		return luau.load(source.Source, { debugName = source.Name, environment = environment(source) })()
	end
	return load
end

local Players = game:GetService("Players")
player = roblox.Instance.new("Player")
player.Name = "Robot"
player.UserId = 1
local playerGui = roblox.Instance.new("Folder"); playerGui.Name = "PlayerGui"; playerGui.Parent = player
if not workspace:FindFirstChild("Terrain") then
	local terrain = roblox.Instance.new("Terrain"); terrain.Name = "Terrain"; terrain.Parent = workspace
end
character = roblox.Instance.new("Model")
for _, name in { "HumanoidRootPart", "RightHand", "Head" } do
	local p = roblox.Instance.new("Part"); p.Name = name; p.Parent = character
end
humanoid = roblox.Instance.new("Humanoid"); humanoid.Health = 100; humanoid.Parent = character
character.Parent = workspace
player.Character = character
local root = character:FindFirstChild("HumanoidRootPart")
local function goTo(x, z) character:PivotTo(roblox.CFrame.new(x * 2, 3, z * 2)) end -- normal-size places on the double-size map
-- Lune does not link Position to CFrame the way Roblox does
for _, p in workspace:GetDescendants() do if p:IsA("BasePart") and p.Name ~= "Terrain" then p.Position = p.CFrame.Position end end
root.AssemblyLinearVelocity = roblox.Vector3.zero
character:PivotTo(roblox.CFrame.new(900, 40, 900)) -- dropped in thin air, like Studio's "Play Here"
player.Parent = Players
Players.LocalPlayer = player

local serverLoad, clientLoad = runner(), runner()
task.spawn(serverLoad, game:GetService("ServerScriptService"):FindFirstChild("Game"))
realTask.wait(0.1)
-- attribute signals need a nudge here, as Lune has no attribute events
task.spawn(function()
	local last
	while true do
		local mood = workspace:GetAttribute("GiantMood")
		if mood ~= last then last = mood; signal(workspace, "attr:GiantMood"):Fire() end
		signal(workspace, "attr:PartyShare"):Fire()
		realTask.wait()
	end
end)
task.spawn(clientLoad, game:GetService("StarterPlayer"):FindFirstChild("StarterPlayerScripts"):FindFirstChild("Client"))
realTask.wait(0.3)

-- the playtest -------------------------------------------------------
local function playtest()
local function check(name, ok)
	if not ok then failures += 1 end
	print((ok and "pass  " or "FAIL  ") .. name)
end
local hud = playerGui:FindFirstChild("CookieHud")
check("screen appears", hud ~= nil)
local function shown(panel, name) return hud:FindFirstChild(panel, true):FindFirstChild(name, true).Text end
local function said(text) for _, t in toasts do if string.find(t, text, 1, true) then return true end end return false end
local function wait(seconds) task.wait(seconds) end
local function sweep(seconds, z)
	local finish = fakeOs.clock() + seconds
	local angle, wander = math.random() * 6, 0.5 + math.random() -- a new route each time, like a real child
	while fakeOs.clock() < finish do
		angle += 0.35
		goTo(math.sin(angle) * 32, z + math.cos(angle * wander) * 50)
		wait(0.15)
	end
end
local mood = function() return workspace:GetAttribute("GiantMood") end
local crumbs = workspace:FindFirstChild("Crumbs")
wait(1); check("dropped off the map lands you on the table", (root.Position - roblox.Vector3.new(0, 4.7, 96)).Magnitude < 2)
root.CFrame = roblox.CFrame.new(400, -100, 0); root.Position = root.CFrame.Position; wait(0.5)
check("falling off brings you back", (root.Position - roblox.Vector3.new(0, 4.7, 96)).Magnitude < 2)
check("crumbs are scattered", crumbs and #crumbs:GetChildren() == 1200)
check("spoon is in hand", character:FindFirstChild("CrumbTool") ~= nil)
local gate2 = workspace.Map.Gates.Gate2
check("gate starts shut", gate2.CanCollide and string.find(gate2.Lock.Label.Text, "500") ~= nil)

sweep(35, 0)
check("bag fills and says so", said("Bag full") and shown("Bag", "BagText") == "BAG FULL! Go to a jar!")
check("green trail points to a jar", workspace.Terrain:FindFirstChild("JarTrail").Enabled)
goTo(-46, 0); wait(1)
check("selling pays coins", said("+25 coins") and string.find(shown("Counter", "Left"), "999,975") ~= nil)

goTo(46, 0); wait(1)
check("purple pad opens shop", hud.Shop.Visible)
signal(hud.Shop.Bag.Buy, "Activated"):Fire(); wait(1)
check("buy button buys Lunch Box", said("Lunch Box") and shown("Bag", "BagText"):find("75") ~= nil)
signal(hud.Shop.Tool.Buy, "Activated"):Fire(); wait(1)
check("too poor is refused", said("Not enough coins"))
goTo(0, 48); wait(1)
check("walking off closes shop", not hud.Shop.Visible)

goTo(0, -134); wait(1)
check("sneaking past a gate sends you home", math.abs(root.Position.Z - 96) < 1)

-- save the real screen layout so it can be drawn and looked at
local serde = require("@lune/serde")
local function snapshot(name)
	local function dump(o)
		local out = { class = o.ClassName, name = o.Name, kids = {} }
		for _, k in o:GetChildren() do table.insert(out.kids, dump(k)) end
		local function rgb(c) return { c.R * 255 // 1, c.G * 255 // 1, c.B * 255 // 1 } end
		if o:IsA("GuiObject") then
			local a, b = o.Position, o.Size
			out.pos, out.size = { a.X.Scale, a.X.Offset, a.Y.Scale, a.Y.Offset }, { b.X.Scale, b.X.Offset, b.Y.Scale, b.Y.Offset }
			local ok, anchor = pcall(function() return o.AnchorPoint end)
			out.anchor = ok and { anchor.X, anchor.Y } or { 0, 0 }
			local ok2, visible = pcall(function() return o.Visible end); out.visible = not ok2 or visible
			local ok3, t = pcall(function() return o.BackgroundTransparency end); out.t = ok3 and t or 0
			local ok4, z = pcall(function() return o.ZIndex end); out.z = ok4 and z or 1
			local ok5, c = pcall(function() return o.BackgroundColor3 end); if ok5 then out.bg = rgb(c) end
			if o:IsA("TextLabel") or o:IsA("TextButton") then
				out.text, out.fg = o.Text, rgb(o.TextColor3)
				local ok6, x = pcall(function() return o.TextXAlignment.Name end); out.align = ok6 and x or "Center"
			end
		elseif o:IsA("UICorner") then out.r = o.CornerRadius.Offset
		elseif o:IsA("UIStroke") then out.w, out.c = o.Thickness, rgb(o.Color) end
		return out
	end
	if not fs.isDir("build/screens") then fs.writeDir("build/screens") end
	fs.writeFile("build/screens/" .. name .. ".json", serde.encode("json", dump(hud)))
end
hud.Warning.Visible = false
snapshot("play")
check("music box is playing", (played.Note or 0) > 10)
check("top middle of the screen is empty", hud.Side.Position.X.Offset == 12 and hud.Warning.Position.Y.Scale > 0.8)

-- extras shop
goTo(46, 44); wait(1)
check("gold pad opens extras", hud.Extras.Visible)
snapshot("extras")
signal(hud.Extras.BigBag.Buy, "Activated"):Fire(); wait(1)
check("bigger bag works", shown("Bag", "BagText"):find("112") ~= nil and hud.Extras.BigBag.Buy.Text == "Yours!")
signal(hud.Extras.VIP.Buy, "Activated"):Fire(); wait(1)
check("VIP gets a crown", character:FindFirstChild("Crown") ~= nil)
goTo(0, 48); wait(1)
signal(hud.Right.OpenTop, "Activated"):Fire(); wait(0.3); snapshot("top"); signal(hud.Right.OpenTop, "Activated"):Fire()

-- obby
local step = task.spawn(function() while true do signal(game:GetService("RunService"), "PreSimulation"):Fire(); realTask.wait() end end)
local obby = workspace:FindFirstChild("Obby")
local function pad(n) return obby:FindFirstChild("Checkpoints"):FindFirstChild(tostring(n)).CFrame end
local function hop(cf) character:PivotTo(cf) end
local up = roblox.CFrame.new(0, 4, 0)
goTo(-46, 44); wait(1)
check("obby pad takes you to the start", (root.Position - pad(0).Position).Magnitude < 6 and shown("Counter", "Left") == "Stage 0 / 100")
hop(pad(5) * up); wait(1)
check("skipping ahead is refused", shown("Counter", "Left") == "Stage 0 / 100" and (root.Position - pad(0).Position).Magnitude < 6)
hop(pad(1) * up); wait(1.3)
check("checkpoint counts and pays", shown("Counter", "Left") == "Stage 1 / 100" and shown("Side", "Coins") == "5 coins")
hop(pad(1) * roblox.CFrame.new(20, -30, 0)); wait(0.6)
check("falling returns you to your checkpoint", (root.Position - pad(1).Position).Magnitude < 6)
local function frame() signal(game:GetService("RunService"), "PreSimulation"):Fire() end
local function first(name) return obby:FindFirstChild("Course"):FindFirstChild(name) end
root.AssemblyLinearVelocity = roblox.Vector3.zero
hop(roblox.CFrame.new(first("Jelly").CFrame.Position + roblox.Vector3.new(0, 4.5, 0)))
frame()
check("jelly bounces you", root.AssemblyLinearVelocity.Y == 95)
hop(pad(1) * up); wait(1)
local biscuit = first("Biscuit")
local before, most = biscuit.CFrame.Position, 0
for _ = 1, 8 do wait(0.4); most = math.max(most, (biscuit.CFrame.Position - before).Magnitude) end
check("biscuits slide", most > 4)
hop(roblox.CFrame.new(first("HotChilli").CFrame.Position + roblox.Vector3.new(0, 1, 0)))
local ouch = played.oops or 0
frame(); local hits = (played.oops or 0) - ouch; wait(0.6)
check("hot chilli sends you back", hits == 1 and (root.Position - pad(1).Position).Magnitude < 6)
wait(1)
local clean = true
for n = 2, 99 do
	hop(pad(n) * up); wait(1.25)
	if shown("Counter", "Left") ~= "Stage " .. n .. " / 100" then clean = false; print("stuck at", n, shown("Counter", "Left")) break end
end
check("all checkpoints count in order", clean)
check("giant ignores climbers", not said("ACHOO") and not said("He saw you"))
hop(pad(100) * up); wait(1)
check("the top gives the golden cookie", said("REACHED THE TOP") and said("GOLDEN COOKIE"))
wait(7)
check("then you go back to the table", (root.Position - roblox.Vector3.new(0, 4.7, 96)).Magnitude < 2 and shown("Counter", "Left"):find("999,975") ~= nil)
check("trophy makes the bag bigger", shown("Bag", "BagText"):find("140") ~= nil)
while mood() ~= "Asleep" do wait(0.2) end
signal(hud.TravelPanel.Area3, "Activated"):Fire(); wait(1.2)
check("travel to a locked area is refused", said("still locked") and math.abs(root.Position.Z - 96) < 2)

-- giant
if PARTS then
	local giant, wrong, count = workspace.Map.Giant, 0, 0
	for name, info in PARTS do
		count += 1
		local home = roblox.Vector3.new(0, 0, -1472) + info.Center * GROW
		local ok = false
		for _, part in giant:GetChildren() do
			local at = part.CFrame.Position
			local still = ({ Arm = true, Hand = true, Cuff = true, Nail = true })[name]
			if name:find(part.Name, 1, true) == 1 and math.abs(at.X - home.X) < 0.5 and math.abs(at.Z - home.Z) < 0.5
				and (not still or math.abs(at.Y - home.Y) < 0.5) and math.abs(part.Size.Y - info.Height * GROW) < 0.5
				and part.CFrame.LookVector.Z < -0.99 and #part:GetChildren() == 0 and part.Anchored and not part.CanCollide then
				ok = true
			end
		end
		if not ok then wrong += 1; print("       misplaced:", name) end
	end
	check("3D giant is lined up, " .. count .. " pieces", wrong == 0 and #giant:GetChildren() == count)
	check("the import is tidied away", workspace:FindFirstChild("CookieGiant") == nil)
end
sweep(3, 0)
while mood() ~= "Stirring" do wait(0.2) end
local blinks, wasShut = 0, true
task.spawn(function()
	while true do -- often enough to see every blink, which lasts 0.13 seconds
		signal(game:GetService("RunService"), "Heartbeat"):Fire(0.05); realTask.wait(0.005)
		local shut = workspace.Map.Giant.Lid.Transparency == 0
		if mood() == "Awake" and shut and not wasShut then blinks += 1 end
		wasShut = shut
	end
end)
local head = workspace.Map.Giant.Head
local low = head.CFrame.Position.Y
wait(0.3); check("warning shows", hud.Warning.Visible)
snapshot("waking")
sweep(1, 0); goTo(20, 25)
while mood() ~= "Awake" do wait(0.05) end
wait(2); check("giant rises into view", head.CFrame.Position.Y > low + 200)
check("his eyes open", workspace.Map.Giant.EyeWhite.Transparency == 0 and workspace.Map.Giant.Pupil.Transparency == 0)
if PARTS then check("3D iris shows", workspace.Map.Giant.Iris.Transparency == 0) end
while mood() == "Awake" do wait(0.2) end
wait(0.5); check("he blinks", blinks >= 1 and blinks <= 4)
check("his eyes shut again", workspace.Map.Giant.Lid.Transparency == 0 and workspace.Map.Giant.Pupil.Transparency == 1)
check("standing still is safe", not said("ACHOO") and not said("He saw you"))
sweep(6, 0)
while mood() ~= "Awake" do sweep(0.5, 0) end
sweep(4, 0); wait(1)
check("moving loses the crumbs", said("ACHOO") or said("He saw you"))
while mood() == "Awake" do wait(0.2) end

-- jump ahead: use the real scripts, just start with a richer save
signal(Players, "PlayerRemoving"):Fire(player); wait(1)
check("progress is saved on leaving", saved.p_1 and saved.p_1.BagLevel == 2 and saved.p_1.Remaining == 999_975)
check("leaving unlocks the save", saved.p_1.Lock == nil)
check("score reaches the leaderboard", tops.CookiesTop_Total_v1["1"] == 25 and tops.CookiesTop_Obby_v1["1"] > 10)
saved.p_1.Lock = { Server = "old-server", Time = os.time() }
player:FindFirstChild("leaderstats"):Destroy()
signal(Players, "PlayerAdded"):Fire(player); wait(2)
check("a save open elsewhere is not touched", saved.p_1.Lock.Server == "old-server" and player:FindFirstChild("leaderstats") == nil)
saved.p_1.Lock = nil; wait(5)
check("then loads once it's free", saved.p_1.Lock.Server == "this-server")
signal(Players, "PlayerRemoving"):Fire(player); wait(1)
saved.p_1 = { Remaining = 10, Coins = 500, Tool = 8, BagLevel = 8, Rebirths = 0 } -- no trophy in this save
player:FindFirstChild("leaderstats"):Destroy()
goTo(0, 48)
signal(Players, "PlayerAdded"):Fire(player); wait(1)
check("progress is loaded on return", shown("Side", "Coins") == "500 coins")
check("gates open when earned", not workspace.Map.Gates.Gate5.CanCollide)
while mood() ~= "Asleep" do wait(0.2) end
signal(hud.TravelPanel.Area5, "Activated"):Fire(); wait(1)
check("travel to an open area works", math.abs(root.Position.Z + 968) < 4)
sweep(6, -536); goTo(-46, -536); wait(1)
check("clearing the million offers rebirth", hud.Side.Rebirth.Visible and said("CLEARED A MILLION"))
signal(hud.Side.Rebirth, "Activated"):Fire(); wait(1)
check("rebirth resets and boosts", saved.p_1.Rebirths == 1 and shown("Bag", "BagText"):find("37") ~= nil)
check("rebirth sends you home and shuts gates", math.abs(root.Position.Z - 96) < 1 and gate2.CanCollide)
-- party: come back as a stronger player and sell full bags
signal(Players, "PlayerRemoving"):Fire(player); wait(1)
saved.p_1 = { Remaining = 900000, Coins = 0, Tool = 8, BagLevel = 4, Rebirths = 0 }
player:FindFirstChild("leaderstats"):Destroy()
signal(Players, "PlayerAdded"):Fire(player); wait(1)
for _ = 1, 14 do
	if said("COOKIE PARTY") then break end
	while mood() ~= "Asleep" do wait(0.2) end
	sweep(4, 0); goTo(-46, 0); wait(0.5)
end
check("party jar fills and starts a party", said("COOKIE PARTY") and shown("Right", "PartyText") == "2x PARTY!")
wait(46); check("party ends", shown("Right", "PartyText"):find("Party jar") ~= nil)
local heard = {}
for name in played do table.insert(heard, name) end
table.sort(heard)
print("sounds triggered: " .. table.concat(heard, ", "))
end
realTask.delay(100, function() print("TIMED OUT"); process.exit(1) end)
guard(playtest)
print(failures == 0 and "PLAYTEST PASSED" or failures .. " PROBLEMS")
process.exit(failures == 0 and 0 or 1)
