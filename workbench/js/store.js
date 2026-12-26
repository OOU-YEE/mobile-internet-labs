(function (global) {
  'use strict'

  function isPlainObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value)
  }

  function saveList(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data))
      return true
    } catch (err) {
      console.warn('保存数据失败', key, err)
      return false
    }
  }

  function loadList(key, fallback) {
    let raw = null
    try {
      raw = localStorage.getItem(key)
    } catch (err) {
      console.warn('读取数据失败，改用默认值', key, err)
      return fallback
    }
    if (raw === null) return fallback
    try {
      const value = JSON.parse(raw)
      if (value === null) return fallback
      if (Array.isArray(fallback) && !Array.isArray(value)) {
        console.warn('数据结构不符合预期，改用默认值', key)
        return fallback
      }
      if (isPlainObject(fallback) && !isPlainObject(value)) {
        console.warn('数据结构不符合预期，改用默认值', key)
        return fallback
      }
      return value
    } catch (err) {
      console.warn('数据损坏，改用默认值', key)
      return fallback
    }
  }

  function removeItem(key) {
    try {
      localStorage.removeItem(key)
      return true
    } catch (err) {
      console.warn('删除数据失败', key, err)
      return false
    }
  }

  function saveSession(key, value) {
    try {
      sessionStorage.setItem(key, JSON.stringify(value))
      return true
    } catch (err) {
      console.warn('保存会话数据失败', key, err)
      return false
    }
  }

  function loadSession(key, fallback) {
    let raw = null
    try {
      raw = sessionStorage.getItem(key)
    } catch (err) {
      console.warn('读取会话数据失败，改用默认值', key, err)
      return fallback
    }
    if (raw === null) return fallback
    try {
      const value = JSON.parse(raw)
      if (value === null) return fallback
      if (typeof value !== typeof fallback) return fallback
      return value
    } catch (err) {
      console.warn('会话数据损坏，改用默认值', key)
      return fallback
    }
  }

  global.WorkbenchStore = {
    saveList,
    loadList,
    removeItem,
    saveSession,
    loadSession,
  }
})(window)
