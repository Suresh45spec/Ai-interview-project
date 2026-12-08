import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../auth.context";
import { login, register, logout, getMe } from "../services/auth.api";



export const useAuth = () => {

    const context = useContext(AuthContext)
    const { user, setUser, loading, setLoading } = context

    const [ error, setError ] = useState(null)


    const getErrorMessage = (err, fallback) => {
        return err?.response?.data?.message || err?.message || fallback
    }


    const handleLogin = async ({ email, password }) => {
        setLoading(true)
        setError(null)
        try {
            const data = await login({ email, password })
            setUser(data.user)
            return true
        } catch (err) {
            setError(getErrorMessage(err, "Unable to login. Please try again."))
            return false
        } finally {
            setLoading(false)
        }
    }

    const handleRegister = async ({ username, email, password }) => {
        setLoading(true)
        setError(null)
        try {
            const data = await register({ username, email, password })
            setUser(data.user)
            return true
        } catch (err) {
            setError(getErrorMessage(err, "Unable to register. Please try again."))
            return false
        } finally {
            setLoading(false)
        }
    }

    const handleLogout = async () => {
        setLoading(true)
        setError(null)
        try {
            await logout()
            setUser(null)
            return true
        } catch (err) {
            setError(getErrorMessage(err, "Unable to logout. Please try again."))
            return false
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {

        let cancelled = false

        const getAndSetUser = async () => {
            try {

                const data = await getMe()
                if (!cancelled) setUser(data.user)
            } catch (err) {
                if (!cancelled) setUser(null)
            } finally {
                if (!cancelled) setLoading(false)
            }
        }

        getAndSetUser()

        return () => { cancelled = true }

    }, [])

    return { user, loading, error, handleRegister, handleLogin, handleLogout }
}
