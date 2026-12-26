import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const sourcePath = process.argv[2]
if (!sourcePath) {
  console.error('用法: node scripts/build-course-data.mjs <课表.md 路径>')
  process.exit(1)
}

const markdown = readFileSync(resolve(sourcePath), 'utf8')
const termMatch = markdown.match(/^#\s+(.+)$/m)
const termName = termMatch
  ? termMatch[1].replace(/\s*·\s*课表$/, '').trim()
  : '2026-2027 学年第一学期'
const startMatch = markdown.match(/上课时间跨度\s*(\d{4}-\d{2}-\d{2})/)
const termStart = startMatch ? startMatch[1] : '2026-09-07'

const section = markdown.split('## 逐月明细')[1]?.split('## 与库内课程笔记的对应')[0]
if (!section) {
  console.error('没有找到「逐月明细」章节')
  process.exit(1)
}

const rowPattern = /^\|\s*(\d{4}-\d{2}-\d{2})\s*\|([^|]*)\|([^|]*)\|([^|]*)\|([^|]*)\|([^|]*)\|\s*$/
const byDate = {}
let courseCount = 0
let examCount = 0

for (const line of section.split(/\r?\n/)) {
  const match = line.match(rowPattern)
  if (!match) continue
  const [, date, , time, period, title, room] = match
  const cleanTitle = title.trim()
  if (!cleanTitle || cleanTitle === '课程') continue
  const type = /期末|考试/.test(cleanTitle) ? 'exam' : 'course'
  const item = {
    period: period.trim(),
    time: time.trim(),
    title: cleanTitle,
    room: room.trim(),
    type,
  }
  if (!byDate[date]) byDate[date] = []
  byDate[date].push(item)
  if (type === 'exam') examCount += 1
  else courseCount += 1
}

for (const list of Object.values(byDate)) {
  list.sort((a, b) => {
    if (!a.time && b.time) return 1
    if (a.time && !b.time) return -1
    return a.time.localeCompare(b.time)
  })
}

const data = {
  termName,
  termStart,
  generatedFrom: '05-学期/2026秋-课表.md',
  byDate,
}

const output = `window.COURSE_DATA = ${JSON.stringify(data, null, 2)};\n`
writeFileSync(resolve('js/course-data.js'), output, 'utf8')
console.error(
  `生成 js/course-data.js: ${Object.keys(byDate).length} 天, ${courseCount} 次课, ${examCount} 场考试, 共 ${courseCount + examCount} 条`
)
