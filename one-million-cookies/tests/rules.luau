-- lune run tests/rules
local Config = require("../src/shared/Config")
local Rules = require("../src/shared/Rules")

local p = Rules.newProfile()
assert(Rules.collect(p, 2) == 0, "locked area gives nothing")
for _ = 1, 40 do Rules.collect(p, 1) end
assert(p.Bag == 25, "bag stops at capacity")
assert(not Rules.buy(p, "Tool"), "cannot buy when broke")
assert(not Rules.buy(p, "Nope") and not Rules.buy(p, nil), "junk input refused")
assert(Rules.sell(p) == 25 and p.Coins == 25 and p.Remaining == 999_975 and p.Bag == 0)
assert(Rules.buy(p, "Bag") and p.Coins == 0 and p.BagLevel == 2)
p.Bag = 10
assert(Rules.loseBag(p) == 10 and p.Remaining == 999_975, "lost crumbs do not count")
assert(not Rules.rebirth(p), "no early rebirth")
p.Remaining = 3; p.Bag = 50; Rules.sell(p)
assert(p.Remaining == 0, "counter stops at zero")
assert(Rules.rebirth(p) and p.Rebirths == 1 and p.Remaining == 1_000_000 and p.Coins == 0 and p.Tool == 1)
assert(Rules.capacity(p) == 37)
local junk = Rules.fromSave({ Coins = -5, Tool = 99, Remaining = 0 / 0, Rebirths = "x" })
assert(junk.Coins == 0 and junk.Tool == #Config.Tools and junk.Remaining == 1_000_000 and junk.Rebirths == 0)
assert(Rules.fromSave(nil).Tool == 1)
local o = Rules.newProfile()
assert(Rules.reachStage(o, 2) == 0 and o.ObbyStage == 0, "cannot skip checkpoints")
assert(Rules.reachStage(o, 1) == 5 and Rules.reachStage(o, 1) == 0, "paid once")
o.ObbyTime = 300.5
for stage = 2, 100 do Rules.reachStage(o, stage) end
assert(o.ObbyWins == 1 and o.ObbyStage == 0 and Rules.multiplier(o) == 1.25, "trophy boost")
local coins = o.Coins
Rules.reachStage(o, 1)
assert(o.Coins == coins, "second climb does not pay stages again")
o.Remaining = 0; Rules.rebirth(o)
assert(o.ObbyWins == 1 and o.ObbyPaid == 0 and Rules.multiplier(o) == 1.75, "trophy survives rebirth")
assert(o.ObbyBest == 300 and o.ObbyTime == 0, "best time kept")
local v = Rules.newProfile()
v.Perks = { Magnet = true, BigBag = true, DoubleCoins = true }
assert(Rules.capacity(v) == 37 and math.abs(Rules.reach(v) - 12.6) < 1e-6)
v.Friends = 9; v.Party = true
assert(math.abs(Rules.together(v) - 2.6) < 1e-6, "friends capped at 3, party doubles")
v.Bag = 10
local sold, paid = Rules.sell(v)
assert(sold == 10 and paid == 20 and v.Remaining == 999_990 and v.Total == 10, "double coins never moves the counter faster")
v.Remaining = 0; Rules.rebirth(v)
assert(v.Perks.BigBag and v.Total == 10 and v.Rebirths == 1)
assert(Rules.toSave(v).Perks == nil, "passes are always checked with Roblox, never saved")
print("rules: all passed")

-- Rough pacing: a child who scoops about 60% as efficiently as a perfect run.
local function play(profile, label)
	local t, open = 0, 1
	local size, speed = Config.AreaSize - 20, Config.WalkSpeed
	local density = Config.Crumbs.PerArea / size ^ 2
	while profile.Remaining > 0 do
		local area = 1
		for i = 1, #Config.Areas do if Rules.isUnlocked(profile, i) then area = i end end
		if area > open then open = area; print(string.format("  %5.1f min  %s", t / 60, Config.Areas[area].Name)) end
		local rate = 2 * Config.Tools[profile.Tool].Reach * speed * density * 0.6
		-- picked-up crumbs come back after a moment, so the floor thins out a bit
		rate = rate / (1 + rate * Config.Crumbs.RespawnSeconds / Config.Crumbs.PerArea)
		while profile.Bag < Rules.capacity(profile) and profile.Bag < profile.Remaining do
			Rules.collect(profile, area); t += 1 / rate
		end
		t += 8 -- walk to the jar
		if t % 90 < 9 then t += 9 end -- giant wakes
		Rules.sell(profile)
		while true do
			local a, b = Config.Tools[profile.Tool + 1], Config.Bags[profile.BagLevel + 1]
			local kind = (a and (not b or a.Cost <= b.Cost)) and "Tool" or "Bag"
			local before = kind == "Tool" and a or b
			if not before or not Rules.buy(profile, kind) then break end
			print(string.format("  %5.1f min  buy %s", t / 60, before.Name))
		end
	end
	print(string.format("%s: %.0f minutes", label, t / 60))
end
local q = Rules.newProfile()
play(q, "First million"); Rules.rebirth(q)
play(q, "Second million")
