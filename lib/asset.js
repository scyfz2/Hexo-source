'use strict'

const fs = require('node:fs')
const path = require('node:path')
const { createHash } = require('node:crypto')

// Stable across builds and refreshed as soon as the source file changes.
module.exports = function asset(name) {
  const data = fs.readFileSync(path.join(__dirname, '../source', name))
  return '/' + name + '?v=' + createHash('sha256').update(data).digest('hex').slice(0, 12)
}
