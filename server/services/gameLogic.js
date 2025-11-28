// server/services/gameLogic.js
const Fish = require('../models/Fish')

// 更新鱼的体力（每小时消耗1点）
async function updateFishEnergy() {
  try {
    const aliveFish = Fish.find({ isAlive: true })
    
    for (const fish of aliveFish) {
      // 每小时消耗1点体力
      Fish.consumeEnergy(fish, 1)
    }

    console.log(`更新了 ${aliveFish.length} 条鱼的体力`)
  } catch (error) {
    console.error('Update fish energy error:', error)
    throw error
  }
}

// 检查并升级鱼
async function checkAndUpgradeFish() {
  try {
    const aliveFish = Fish.find({ isAlive: true })
    let upgradedCount = 0

    for (const fish of aliveFish) {
      const oldLevel = fish.level
      if (Fish.checkCanUpgrade(fish)) {
        const updated = Fish.findById(fish.id)
        if (updated && updated.level > oldLevel) {
          upgradedCount++
          console.log(`鱼 ${fish.id} 升级到 Lv.${updated.level}`)
        }
      }
    }

    console.log(`共升级了 ${upgradedCount} 条鱼`)
  } catch (error) {
    console.error('Check and upgrade fish error:', error)
    throw error
  }
}

// 大鱼吃小鱼逻辑
async function performBigFishEatSmallFish() {
  try {
    const allFish = Fish.find({ isAlive: true })
      .sort((a, b) => {
        if (b.level !== a.level) return b.level - a.level
        return b.energy - a.energy
      })

    if (allFish.length < 2) {
      console.log('鱼的数量不足，无法执行大鱼吃小鱼')
      return
    }

    // 计算要吃掉的小鱼数量：每天随机吃掉总鱼数的5%-10%
    const eatRatio = 0.05 + Math.random() * 0.05
    const eatCount = Math.max(1, Math.floor(allFish.length * eatRatio))

    // 按等级分组
    const fishByLevel = {}
    allFish.forEach(fish => {
      if (!fishByLevel[fish.level]) {
        fishByLevel[fish.level] = []
      }
      fishByLevel[fish.level].push(fish)
    })

    const levels = Object.keys(fishByLevel).map(Number).sort((a, b) => b - a)
    let eatenCount = 0
    const eatenFish = []

    // 从高等级开始，每条大鱼可以吃低等级的小鱼
    for (let i = 0; i < levels.length - 1 && eatenCount < eatCount; i++) {
      const bigFishLevel = levels[i]
      const bigFishList = fishByLevel[bigFishLevel]

      // 找到比当前等级低的所有小鱼
      for (let j = i + 1; j < levels.length && eatenCount < eatCount; j++) {
        const smallFishLevel = levels[j]
        const smallFishList = fishByLevel[smallFishLevel]

        // 每条大鱼随机吃1-2条小鱼
        for (const bigFish of bigFishList) {
          if (eatenCount >= eatCount) break

          // 随机选择1-2条小鱼
          const eatNum = Math.min(1 + Math.floor(Math.random() * 2), smallFishList.length, eatCount - eatenCount)
          const shuffled = [...smallFishList].sort(() => Math.random() - 0.5)
          const toEat = shuffled.slice(0, eatNum)

          for (const smallFish of toEat) {
            if (!smallFish.isAlive) continue

            // 小鱼被吃掉
            Fish.update(smallFish.id, {
              isAlive: 0,
              energy: 0
            })

            // 大鱼获得经验（体力）
            const energyGain = Math.floor(smallFish.totalEnergy * 0.1) // 获得被吃小鱼10%的累计体力
            Fish.addEnergy(bigFish, energyGain)

            eatenFish.push({
              bigFish: bigFish.id,
              smallFish: smallFish.id,
              energyGain: energyGain
            })

            eatenCount++
            console.log(`大鱼 Lv.${bigFish.level} 吃掉了小鱼 Lv.${smallFish.level}，获得 ${energyGain} 点体力`)
          }
        }
      }
    }

    console.log(`大鱼吃小鱼完成，共吃掉 ${eatenCount} 条小鱼`)
    return eatenFish
  } catch (error) {
    console.error('Big fish eat small fish error:', error)
    throw error
  }
}

module.exports = {
  updateFishEnergy,
  checkAndUpgradeFish,
  performBigFishEatSmallFish
}
