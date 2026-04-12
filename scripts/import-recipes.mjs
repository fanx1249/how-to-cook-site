import fs from 'fs'
import path from 'path'

const sourceDir = 'E:/how to cook/HowToCook/dishes'
const outputDir = 'E:/how to cook/how-to-cook-site/src/data'
const outputFile = path.join(outputDir, 'recipes.json')

function walkDir(dir) {
  const results = []
  const items = fs.readdirSync(dir, { withFileTypes: true })

  for (const item of items) {
    const fullPath = path.join(dir, item.name)
    if (item.isDirectory()) {
      results.push(...walkDir(fullPath))
    } else if (item.isFile() && item.name.endsWith('.md')) {
      results.push(fullPath)
    }
  }

  return results
}

function stripMd(md) {
  return md
    .replace(/^---[\s\S]*?---/m, '')
    .replace(/```[\s\S]*?```/g, '')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[.*?\]\(.*?\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/^>\s?/gm, '')
    .replace(/^#+\s?/gm, '')
    .replace(/[*_~\-]{1,3}/g, '')
    .replace(/\r/g, '')
    .trim()
}

function firstParagraph(text) {
  const parts = text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)

  return parts.slice(0, 3).join(' ').slice(0, 120)
}

function inferCategory(filePath) {
  const normalized = filePath.replace(/\\/g, '/')
  const parts = normalized.split('/')

  const dishesIndex = parts.findIndex((part) => part === 'dishes')
  const rawCategory =
    dishesIndex !== -1 && parts[dishesIndex + 1]
      ? parts[dishesIndex + 1]
      : 'other'

  const categoryMap = {
    aquatic: '水产',
    breakfast: '早餐',
    condiment: '调料',
    dessert: '甜品',
    drink: '饮品',
    meat_dish: '肉类',
    'semi-finished': '半成品',
    soup: '汤羹',
    staple: '主食',
    template: '模板',
    vegetable_dish: '素菜',
  }

  return categoryMap[rawCategory] || rawCategory || '其他'
}

function parseRecipe(filePath, index) {
  const raw = fs.readFileSync(filePath, 'utf-8')
  const lines = raw.split('\n')

  let title = path.basename(filePath, '.md')
  for (const line of lines) {
    const trimmed = line.trim()
    if (trimmed.startsWith('# ')) {
      title = trimmed.replace(/^#\s+/, '').trim()
      break
    }
  }

  const cleanText = stripMd(raw)

  return {
    id: index + 1,
    title,
    category: inferCategory(filePath),
    desc: firstParagraph(cleanText),
    content: raw,
    sourcePath: filePath.replace(/\\/g, '/'),
  }
}

function main() {
  if (!fs.existsSync(sourceDir)) {
    console.error(`找不到源目录: ${sourceDir}`)
    process.exit(1)
  }

  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true })
  }

  const files = walkDir(sourceDir)
  const recipes = files.map((file, index) => parseRecipe(file, index))

  fs.writeFileSync(outputFile, JSON.stringify(recipes, null, 2), 'utf-8')
  console.log(`已生成 ${recipes.length} 条菜谱到: ${outputFile}`)
}

main()