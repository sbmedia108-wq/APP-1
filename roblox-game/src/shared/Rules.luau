-- Pure game maths, shared by server and client. No Roblox services in here.
local Rules = {}

function Rules.newProfile()
	return { Coins = 0, Speed = 0, Bag = 0, Rebirths = 0, Found = {} }
end

function Rules.upgradeCost(config, name, level)
	local upgrade = config.Upgrades[name]
	if level >= upgrade.Max then
		return nil
	end
	return math.floor(upgrade.BaseCost * upgrade.Growth ^ level)
end

function Rules.rebirthCost(config, rebirths)
	return math.floor(config.RebirthBaseCost * config.RebirthGrowth ^ rebirths)
end

function Rules.walkSpeed(config, profile)
	return config.BaseWalkSpeed + profile.Speed * 1.5
end

function Rules.bagSize(profile)
	return 1 + profile.Bag
end

function Rules.payout(config, profile, rawValue, friends)
	local friendBonus = math.min(friends * config.FriendBonus, config.MaxFriendBonus)
	-- Small epsilon stops 10 * 1.1 style float dust from losing a coin.
	return math.floor(rawValue * (1 + profile.Rebirths * 0.5) * (1 + friendBonus) + 1e-6)
end

function Rules.buyUpgrade(config, profile, name)
	if type(name) ~= "string" or not config.Upgrades[name] then
		return false
	end
	local cost = Rules.upgradeCost(config, name, profile[name])
	if not cost or profile.Coins < cost then
		return false
	end
	profile.Coins -= cost
	profile[name] += 1
	return true
end

function Rules.rebirth(config, profile)
	if profile.Coins < Rules.rebirthCost(config, profile.Rebirths) then
		return false
	end
	profile.Coins, profile.Speed, profile.Bag = 0, 0, 0
	profile.Rebirths += 1
	return true
end

return Rules
