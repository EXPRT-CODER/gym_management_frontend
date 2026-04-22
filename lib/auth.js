import { useEffect, useState } from "react"

const TOKEN_KEY = "auth_token"
const USER_KEY = "user"
const SESSION_EVENT = "auth-session-change"

const isBrowser = typeof window !== "undefined"

function dispatchSessionChange() {
  if (!isBrowser) {
    return
  }

  window.dispatchEvent(new Event(SESSION_EVENT))
}

export function getStoredToken() {
  if (!isBrowser) {
    return null
  }

  return localStorage.getItem(TOKEN_KEY)
}

export function getStoredUser() {
  if (!isBrowser) {
    return null
  }

  const rawUser = localStorage.getItem(USER_KEY)

  if (!rawUser) {
    return null
  }

  try {
    return JSON.parse(rawUser)
  } catch {
    clearSession()
    return null
  }
}

export function saveSession(user, token) {
  if (!isBrowser) {
    return
  }

  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(USER_KEY, JSON.stringify(user))
  dispatchSessionChange()
}

export function updateStoredUser(user) {
  if (!isBrowser) {
    return
  }

  localStorage.setItem(USER_KEY, JSON.stringify(user))
  dispatchSessionChange()
}

export function clearSession() {
  if (!isBrowser) {
    return
  }

  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
  dispatchSessionChange()
}

export function getHomeRoute(role) {
  return ["admin", "owner", "superadmin"].includes(role)
    ? "/admin/home"
    : "/user/home"
}

export function getDisplayRole(role = "") {
  return role === "superadmin" ? "owner" : role
}

export function getUserInitials(name = "") {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase()
}

export function isAuthenticated() {
  return Boolean(getStoredToken() && getStoredUser())
}

export function useSessionUser() {
  const [user, setUser] = useState(getStoredUser)

  useEffect(() => {
    const syncUser = () => setUser(getStoredUser())

    window.addEventListener(SESSION_EVENT, syncUser)
    window.addEventListener("storage", syncUser)

    return () => {
      window.removeEventListener(SESSION_EVENT, syncUser)
      window.removeEventListener("storage", syncUser)
    }
  }, [])

  return user
}
